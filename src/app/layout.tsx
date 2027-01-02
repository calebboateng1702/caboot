import type { Metadata } from "next";
import Link from "next/link";
import "@fontsource-variable/lexend";
import "@fontsource-variable/bricolage-grotesque";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://cabex-quiz.vercel.app"),
  title: {
    default: "CABEX Quiz | Create. Play. Compete.",
    template: "%s | CABEX Quiz",
  },
  description:
    "Create interactive quizzes, host live games and compete in real time with CABEX Quiz. Make learning more engaging for classrooms, teachers and students.",
  applicationName: "CABEX Quiz",
  keywords: [
    "CABEX Quiz",
    "online quiz platform",
    "live classroom quizzes",
    "interactive learning",
    "real-time quiz games",
    "classroom competition",
    "quiz maker",
    "student engagement",
  ],
  authors: [{ name: "CABEX Quiz" }],
  creator: "CABEX Quiz",
  publisher: "CABEX Quiz",
  openGraph: {
    type: "website",
    locale: "en_GH",
    siteName: "CABEX Quiz",
    title: "CABEX Quiz | Create. Play. Compete.",
    description:
      "Create interactive quizzes, host live games and compete in real time. Make learning more engaging with CABEX Quiz.",
    images: [
      {
        url: "/brand/cabex-og-image.jpg",
        width: 1200,
        height: 630,
        alt: "CABEX QUIZ! — Create. Play. Compete.",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "CABEX Quiz | Create. Play. Compete.",
    description:
      "Create interactive quizzes, host live games and compete in real time with CABEX Quiz.",
    images: ["/brand/cabex-og-image.jpg"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <a href="#main-content" className="sr-only z-50 rounded-lg bg-white p-3 focus:not-sr-only focus:fixed focus:left-4 focus:top-4">Skip to content</a>
        <header className="sticky top-0 z-40 border-b border-[#e7eaf2]/80 bg-white/85 backdrop-blur-xl">
          <div className="site-shell flex h-[4.5rem] items-center justify-between gap-4">
            <Link href="/" className="flex shrink-0 items-center" aria-label="CABEX Quiz home">
              <img src="/brand/cabex-logo-white.svg" alt="CABEX" className="h-12 w-auto max-w-[180px] object-contain" />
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
