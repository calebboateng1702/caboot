import { notFound } from "next/navigation";
import { requireTeacher } from "@/features/auth/current-user";
import { HostScreen } from "@/features/sessions/host-screen";
import { db } from "@/lib/db";
import { makeTicket } from "@/lib/ticket";

export const metadata = { title: "Host game", robots: { index: false, follow: false } };
export default async function Host({ params }: { params: Promise<{ sessionId: string }> }) {
  const user = await requireTeacher();
  const { sessionId } = await params;
  if (!(await db.gameSession.count({ where: { id: sessionId, hostId: user.id } }))) notFound();
  return <HostScreen sessionId={sessionId} ticket={makeTicket("host", user.id)} />;
}
