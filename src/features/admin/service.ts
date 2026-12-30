import { db } from "@/lib/db";
import { end } from "@/features/sessions/service";

export async function overview(search: string) {
  const [users, quizzes, games, live, matches, log] = await Promise.all([
    db.user.count(),
    db.quiz.count(),
    db.gameSession.count({ where: { status: "COMPLETED" } }),
    db.gameSession.count({ where: { activePin: { not: null } } }),
    db.user.findMany({
      where: search ? { OR: [{ email: { contains: search, mode: "insensitive" } }, { displayName: { contains: search, mode: "insensitive" } }] } : {},
      orderBy: { createdAt: "desc" }, take: 25,
      select: { id: true, email: true, displayName: true, role: true, status: true, isPlatformAdmin: true },
    }),
    db.auditLog.findMany({ orderBy: { createdAt: "desc" }, take: 20 }),
  ]);
  return { stats: { Accounts: users, Quizzes: quizzes, "Games played": games, "Games open now": live }, matches, log };
}

export async function setSuspended(actorId: string, userId: string, suspended: boolean) {
  const actor = await db.user.findFirst({ where: { id: actorId, isPlatformAdmin: true, status: "ACTIVE" } });
  // Administrators cannot be suspended here, which also stops self-lockout.
  const target = await db.user.findFirst({ where: { id: userId, isPlatformAdmin: false } });
  if (!actor || !target) return false;
  await db.$transaction([
    db.user.update({ where: { id: userId }, data: { status: suspended ? "SUSPENDED" : "ACTIVE" } }),
    db.authSession.deleteMany({ where: { userId } }),
    db.auditLog.create({ data: { actorId, action: suspended ? "user.suspend" : "user.reinstate", resourceType: "User", resourceId: userId } }),
  ]);
  if (suspended) {
    const open = await db.gameSession.findMany({ where: { hostId: userId, activePin: { not: null } } });
    for (const s of open) await end(s.id);
  }
  return true;
}
