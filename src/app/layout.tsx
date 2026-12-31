import type { Metadata } from "next";
import Link from "next/link";
import "@fontsource-variable/lexend";
import "@fontsource-variable/bricolage-grotesque";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "CABEX Quiz | Create. Play. Compete.", template: "%s | CABEX Quiz" },
  description: "CABEX Quiz makes learning interactive with live quizzes, real-time competition, and meaningful results.",
};

function Mark() {
  return (
    <span className="grid size-9 place-items-center rounded-xl bg-grape text-sm font-black text-white shadow-lg shadow-grape/20" aria-hidden="true">CX</span>
  );
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <a href="#main-content" className="sr-only z-50 rounded-lg bg-white p-3 focus:not-sr-only focus:fixed focus:left-4 focus:top-4">Skip to content</a>
        <header className="sticky top-0 z-40 border-b border-[#e7eaf2]/80 bg-white/85 backdrop-blur-xl">
          <div className="site-shell flex h-[4.5rem] items-center justify-between gap-4">
            <Link href="/" className="flex shrink-0 items-center gap-2.5" aria-label="CABEX Quiz home">
              <Mark />
              <span className="font-display text-2xl font-extrabold tracking-tight text-ink">CABEX <span className="text-grape">Quiz</span></span>
            </Link>
            <nav aria-label="Main navigation" className="flex items-center gap-1 sm:gap-2">
              <Link href="/join" className="hidden rounded-xl px-3 py-2 text-sm font-semibold text-muted hover:bg-paper hover:text-ink sm:inline-flex">Join a game</Link>
              <Link href="/login" className="hidden rounded-xl px-3 py-2 text-sm font-semibold text-muted hover:bg-paper hover:text-ink sm:inline-flex">Sign in</Link>
              <Link href="/dashboard" className="btn btn-quiet min-h-10 px-3 py-2 text-xs sm:px-4 sm:text-sm">Dashboard</Link>
              <Link href="/register" className="btn min-h-10 px-3 py-2 text-xs sm:px-4 sm:text-sm">Get started</Link>
            </nav>
          </div>
        </header>
        <main id="main-content" className="min-h-[calc(100vh-12rem)]">{children}</main>
        <footer className="mt-16 border-t border-[var(--caboot-border)] bg-white/70">
          <div className="site-shell flex flex-col gap-3 py-7 text-sm text-muted sm:flex-row sm:items-center sm:justify-between">
            <p className="font-semibold text-ink">CABEX Quiz <span className="font-normal text-muted">Create. Play. Compete.</span></p>
            <div className="flex flex-wrap gap-5"><Link href="/join" className="hover:text-grape">Join a game</Link><Link href="/login" className="hover:text-grape">Sign in</Link><Link href="/register" className="hover:text-grape">Create account</Link></div>
            <p>A CABEX product.</p>
          </div>
        </footer>
      </body>
    </html>
  );
}
