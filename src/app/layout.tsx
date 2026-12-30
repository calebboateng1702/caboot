import type { Metadata } from "next";
import Link from "next/link";
import "@fontsource-variable/lexend";
import "@fontsource-variable/bricolage-grotesque";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "CABOOT! Learn. Play. Compete.", template: "%s | CABOOT!" },
  description: "Live quiz games for classrooms and training.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <header className="flex items-center justify-between px-5 py-4">
          <Link href="/" className="font-display text-2xl font-extrabold text-grape">CABOOT!</Link>
          <nav className="flex gap-5 font-medium">
            <Link href="/join">Join</Link>
            <Link href="/dashboard">Dashboard</Link>
          </nav>
        </header>
        <main className="mx-auto w-full max-w-4xl px-5 py-8">{children}</main>
      </body>
    </html>
  );
}
