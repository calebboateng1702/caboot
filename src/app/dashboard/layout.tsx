import Link from "next/link";
import { logoutAction } from "@/features/auth/actions";
import { requireUser } from "@/features/auth/current-user";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  return (
    <div className="flex flex-col gap-8 sm:flex-row">
      <nav aria-label="Dashboard" className="flex flex-wrap gap-4 font-medium sm:w-36 sm:flex-col">
        <Link href="/dashboard">Home</Link>
        <Link href="/dashboard/quizzes">Quizzes</Link>
        <Link href="/dashboard/reports">Reports</Link>
        <Link href="/dashboard/settings">Settings</Link>
        {user.isPlatformAdmin && <Link href="/admin">Admin</Link>}
        <form action={logoutAction}><button className="cursor-pointer underline">Sign out</button></form>
      </nav>
      <div className="flex-1">{children}</div>
    </div>
  );
}
