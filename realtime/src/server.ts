import "dotenv/config";
import { createServer } from "node:http";
import { Server, type Socket } from "socket.io";
import { z } from "zod";
import { db } from "@/lib/db";
import { allow } from "@/lib/rate-limit";
import { readTicket } from "@/lib/ticket";
import * as game from "@/features/sessions/service";

const port = Number(process.env.REALTIME_PORT ?? 3001);
const http = createServer((req, res) => res.writeHead(req.url === "/health" ? 200 : 404).end());
const io = new Server(http, { cors: { origin: process.env.APP_URL }, maxHttpBufferSize: 4096 });
const timers = new Map<string, NodeJS.Timeout>();
const blocked = new Map<string, number>(); // IPs with too many failed joins
const reactionAt = new Map<string, number>();

async function broadcast(sessionId: string) {
  const connected = new Set<string>();
  const sockets = await io.in(sessionId).fetchSockets();
  for (const s of sockets) if (s.data.participantId) connected.add(s.data.participantId);
  const { host, players } = await game.views(sessionId, connected);
  for (const s of sockets) {
    if (s.data.hostOf === sessionId) s.emit("session:state", host);
    else {
      const state = players.get(s.data.participantId);
      if (state) s.emit("session:state", state);
    }
  }
}

const RESULTS_MS = 8000;

// Sets the one timer a game needs next, worked out from the database so it survives restarts.
async function plan(sessionId: string) {
  clearTimeout(timers.get(sessionId));
  const session = await db.gameSession.findUniqueOrThrow({ where: { id: sessionId } });
  if (session.status !== "RUNNING") return;
  const q = await db.sessionQuestion.findUnique({ where: { sessionId_orderIndex: { sessionId, orderIndex: session.currentIndex } } });
  if (!q?.deadlineAt || (q.closedAt && !session.autoAdvance)) return;
  const due = q.closedAt ? q.closedAt.getTime() + RESULTS_MS : q.deadlineAt.getTime();
  clearTimeout(timers.get(sessionId));
  timers.set(sessionId, setTimeout(async () => {
    try {
      if (q.closedAt) await game.advance(sessionId);
      else await game.closeQuestion(sessionId, q.id);
      await plan(sessionId);
      await broadcast(sessionId);
    } catch (e) {
      if (!(e instanceof game.GameError)) console.error(e);
    }
  }, Math.max(0, due - Date.now())));
}

// Validates the payload, runs the handler and always answers, without leaking internal errors.
function on<T extends z.ZodType>(socket: Socket, event: string, schema: T, run: (data: z.output<T>) => Promise<object | void>) {
  socket.on(event, async (payload: unknown, ack: unknown) => {
    const reply = typeof ack === "function" ? ack : () => {};
    const parsed = schema.safeParse(payload);
    if (!parsed.success) return reply({ ok: false, error: "Invalid request." });
    try {
      reply({ ok: true, ...(await run(parsed.data)) });
    } catch (e) {
      if (!(e instanceof game.GameError)) console.error(e);
      reply({ ok: false, error: e instanceof game.GameError ? e.message : "Something went wrong. Try again." });
    }
  });
}

io.on("connection", (socket) => {
  const ip = socket.handshake.address;
  const failedJoins = `join:${ip}`;

  async function enter(sessionId: string, participantId: string) {
    socket.data.participantId = participantId;
    socket.data.sessionId = sessionId;
    await socket.join(sessionId);
    await broadcast(sessionId);
  }

  on(socket, "participant:join", z.object({ pin: z.string().regex(/^\d{6}$/), nickname: z.string().max(40), avatar: z.enum(["🦊","🐼","🐸","🦁","🐵","🐱","🐯","🐨","🐧","🦄","🐙","🐻"]).optional(), ticket: z.string().max(300).optional() }),
    async ({ pin, nickname, avatar, ticket }) => {
      // A whole class can share one IP address, so only failures count against it.
      if (blocked.get(failedJoins)! > Date.now()) throw new game.GameError("Too many attempts. Wait a few minutes.");
      try {
        const joined = await game.join(pin, nickname, ticket ? readTicket("player", ticket) : null, avatar);
        await broadcast(joined.sessionId);
        return { token: joined.token, participantId: joined.participantId };
      } catch (e) {
        if (!allow(failedJoins, 100, 5 * 60_000)) blocked.set(failedJoins, Date.now() + 5 * 60_000);
        throw e;
      }
    });

  on(socket, "participant:reconnect", z.object({ token: z.string().max(100) }), async ({ token }) => {
    const player = await game.playerForToken(token);
    socket.data.token = token;
    await enter(player.sessionId, player.id);
  });

  on(socket, "player:reaction", z.object({ reaction: z.enum(["👏","🔥","😂","😮","💪","❤️"]) }), async ({ reaction }) => {
    const participantId: string | undefined = socket.data.participantId;
    const sessionId: string | undefined = socket.data.sessionId;
    if (!participantId || !sessionId) throw new game.GameError("Join the game before reacting.");
    const now = Date.now();
    if (now - (reactionAt.get(participantId) ?? 0) < 1200) return;
    reactionAt.set(participantId, now);
    const participant = await db.gameParticipant.findFirst({ where: { id: participantId, sessionId, status: "ACTIVE" }, select: { nickname: true, avatar: true } });
    if (!participant) throw new game.GameError("You are no longer in this game.");
    io.to(sessionId).emit("session:reaction", { participantId, nickname: participant.nickname, avatar: participant.avatar, reaction, at: now });
  });

  on(socket, "answer:submit", z.object({ questionId: z.string(), selected: z.number().int().min(0).max(5) }),
    async ({ questionId, selected }) => {
      if (!socket.data.token) throw new game.GameError("Reconnect to the game first.");
      await broadcast(await game.submitAnswer(socket.data.token, questionId, selected));
    });

  on(socket, "host:join", z.object({ sessionId: z.string(), ticket: z.string().max(300) }), async ({ sessionId, ticket }) => {
    const userId = readTicket("host", ticket);
    if (!userId) throw new game.GameError("Reload the page to continue hosting.");
    await game.assertHost(sessionId, userId);
    socket.data.hostOf = sessionId;
    await socket.join(sessionId);
    await broadcast(sessionId);
  });

  // Host commands act on the game this socket proved it owns, never on an id in the payload.
  function host<T extends z.ZodType>(event: string, schema: T, run: (sessionId: string, data: z.output<T>) => Promise<void>) {
    on(socket, event, schema, async (data) => {
      const sessionId: string | undefined = socket.data.hostOf;
      if (!sessionId) throw new game.GameError("Only the host can do that.");
      await run(sessionId, data);
      await plan(sessionId);
      await broadcast(sessionId);
    });
  }
  const none = z.object({});
  const next = async (id: string) => { await game.advance(id); };
  host("host:start", none, next);
  host("host:next-question", none, next);
  host("host:close-question", none, async (id) => {
    if (await db.gameSession.count({ where: { id, status: "RUNNING" } })) await game.closeQuestion(id);
  });
  host("host:pause", none, game.pause);
  host("host:resume", none, game.resume);
  host("host:end", none, game.end);
  host("host:settings", z.object({ autoAdvance: z.boolean().optional(), showLeaderboard: z.boolean().optional() }), async (id, data) => {
    await db.gameSession.update({ where: { id }, data });
  });
  host("host:late-join", z.object({ allow: z.boolean() }), async (id, { allow }) => {
    await db.gameSession.update({ where: { id }, data: { allowLateJoin: allow } });
  });
  host("host:remove", z.object({ participantId: z.string() }), async (id, { participantId }) => {
    await db.gameParticipant.updateMany({ where: { id: participantId, sessionId: id }, data: { status: "REMOVED" } });
    for (const s of await io.in(id).fetchSockets()) {
      if (s.data.participantId !== participantId) continue;
      s.emit("removed");
      s.disconnect(true);
    }
  });

  socket.on("disconnect", () => {
    if (socket.data.sessionId) broadcast(socket.data.sessionId).catch(console.error);
  });
});

// After a restart, pick up running games.
await game.expireOld();
for (const { id } of await db.gameSession.findMany({ where: { status: "RUNNING" } })) await plan(id);
http.listen(port, () => console.log(`Realtime server on port ${port}`));
