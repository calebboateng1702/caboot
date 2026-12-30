import { createHmac, timingSafeEqual } from "node:crypto";

// Short-lived proof from the web app to the realtime server, so no cookies cross between them.
function sign(body: string) {
  const secret = process.env.REALTIME_SECRET;
  if (!secret || secret.length < 32) throw new Error("REALTIME_SECRET must be at least 32 characters");
  return createHmac("sha256", secret).update(body).digest("base64url");
}

export function makeTicket(purpose: "host" | "player", userId: string, ttlMs = 4 * 60 * 60 * 1000) {
  const body = `${purpose}.${userId}.${Date.now() + ttlMs}`;
  return `${body}.${sign(body)}`;
}

export function readTicket(purpose: "host" | "player", ticket: string) {
  const [kind, userId, expires, signature = ""] = ticket.split(".");
  const expected = Buffer.from(sign(`${kind}.${userId}.${expires}`));
  const given = Buffer.from(signature);
  if (given.length !== expected.length || !timingSafeEqual(given, expected)) return null;
  return kind === purpose && Number(expires) > Date.now() ? userId : null;
}
