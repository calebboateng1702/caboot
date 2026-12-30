import { currentUser } from "@/features/auth/current-user";
import { toCsv } from "@/features/reports/csv";
import { report } from "@/features/reports/service";

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await currentUser();
  if (user?.role !== "TEACHER") return new Response("Not found", { status: 404 });
  const data = await report(user.id, (await params).id);
  if (!data) return new Response("Not found", { status: 404 });
  return new Response(toCsv(data), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="caboot-report-${data.endedAt.toISOString().slice(0, 10)}.csv"`,
      "Cache-Control": "private, no-store",
    },
  });
}
