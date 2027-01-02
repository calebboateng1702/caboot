import { createHash, randomBytes } from "node:crypto";
import bcrypt from "bcryptjs";
import { db } from "@/lib/db";

export const SESSION_MS = 7 * 24 * 60 * 60 * 1000;
const RESET_MS = 30 * 60 * 1000;
const COST = 12;
// Compared against when no user exists, so response time does not reveal registered emails.
const DUMMY_HASH = bcrypt.hashSync("not-a-real-password", COST);

export const newToken = () => randomBytes(32).toString("base64url");
export const hashToken = (token: string) => createHash("sha256").update(token).digest("hex");

export async function register(input: { email: string; password: string; displayName: string; role: "TEACHER" | "STUDENT" }) {
  const passwordHash = await bcrypt.hash(input.password, COST);
  try {
    return await db.user.create({
      data: { email: input.email, displayName: input.displayName, role: input.role, passwordHash },
    });
  } catch (e) {
    if ((e as { code?: string }).code === "P2002") return null; // email already used
    throw e;
  }
}

export async function verifyLogin(email: string, password: string) {
  const user = await db.user.findUnique({ where: { email } });
  const ok = await bcrypt.compare(password, user?.passwordHash ?? DUMMY_HASH);
  return ok && user?.status === "ACTIVE" ? user : null;
}

export async function createSession(userId: string) {
  const token = newToken();
  await db.authSession.create({
    data: { userId, tokenHash: hashToken(token), expiresAt: new Date(Date.now() + SESSION_MS) },
  });
  return token;
}

export async function userForToken(token: string) {
  const session = await db.authSession.findUnique({
    where: { tokenHash: hashToken(token) },
    include: { user: { select: { id: true, email: true, displayName: true, avatarUrl: true, role: true, status: true, isPlatformAdmin: true } } },
  });
  if (!session || session.expiresAt <= new Date() || session.user.status !== "ACTIVE") return null;
  return session.user;
}

export async function endSession(token: string) {
  await db.authSession.deleteMany({ where: { tokenHash: hashToken(token) } });
}

export async function createResetToken(email: string) {
  const user = await db.user.findUnique({ where: { email } });
  if (!user) return null;
  const token = newToken();
  await db.$transaction([
    db.passwordResetToken.deleteMany({ where: { userId: user.id } }),
    db.passwordResetToken.create({
      data: { userId: user.id, tokenHash: hashToken(token), expiresAt: new Date(Date.now() + RESET_MS) },
    }),
  ]);
  return token;
}

export async function resetPassword(token: string, password: string) {
  const passwordHash = await bcrypt.hash(password, COST);
  return db.$transaction(async (tx) => {
    const row = await tx.passwordResetToken.findUnique({ where: { tokenHash: hashToken(token) } });
    if (!row || row.expiresAt <= new Date()) return false;
    // deleteMany makes the token single-use even if two requests arrive together
    const used = await tx.passwordResetToken.deleteMany({ where: { id: row.id } });
    if (used.count !== 1) return false;
    await tx.user.update({ where: { id: row.userId }, data: { passwordHash } });
    await tx.authSession.deleteMany({ where: { userId: row.userId } });
    return true;
  });
}
