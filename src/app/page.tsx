import Link from "next/link";

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": "https://cabex-quiz.vercel.app/#organization",
      name: "CABEX Quiz",
      url: "https://cabex-quiz.vercel.app/",
    },
    {
      "@type": "WebSite",
      "@id": "https://cabex-quiz.vercel.app/#website",
      name: "CABEX Quiz",
      url: "https://cabex-quiz.vercel.app/",
      publisher: { "@id": "https://cabex-quiz.vercel.app/#organization" },
      inLanguage: "en-GH",
    },
    {
      "@type": "SoftwareApplication",
      "@id": "https://cabex-quiz.vercel.app/#software",
      name: "CABEX Quiz",
      applicationCategory: "EducationalApplication",
      operatingSystem: "Web browser",
      description:
        "Create interactive quizzes, host live games and compete in real time with CABEX Quiz. Make learning more engaging for classrooms, teachers and students.",
      url: "https://cabex-quiz.vercel.app/",
      publisher: { "@id": "https://cabex-quiz.vercel.app/#organization" },
      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "GHS",
        url: "https://cabex-quiz.vercel.app/",
        description: "Free to use",
      },
    },
  ],
};

const steps = [
  { number: "01", title: "Make it yours", body: "Create a quiz in minutes. Add questions, set the pace and publish when you're ready.", tone: "bg-[#eeeaff] text-grape" },
  { number: "02", title: "Bring everyone in", body: "Put the six-digit game PIN on screen. Players join from a phone, tablet or laptop.", tone: "bg-[#fff4d8] text-[#8a5a00]" },
  { number: "03", title: "See learning happen", body: "Follow answers live, celebrate the leaderboard and review results after the game.", tone: "bg-[#ddf8ef] text-[#14775d]" },
];

export default function Home() {
  return (
    <div className="site-shell">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }}
      />
      <section className="relative isolate overflow-hidden py-14 sm:py-20 lg:py-24">
        <div className="pointer-events-none absolute -right-28 top-10 -z-10 size-[28rem] rounded-full bg-grape/10 blur-3xl" />
        <div className="grid items-center gap-12 lg:grid-cols-[1.05fr_.95fr]">
          <div className="max-w-2xl">
            <span className="pill pill-purple mb-6">A smarter way to play, learn and compete.</span>
            <h1 className="max-w-xl text-5xl leading-[1.02] sm:text-6xl lg:text-7xl">Make every question a <span className="text-grape">challenge worth taking.</span></h1>
            <p className="mt-6 max-w-xl text-base leading-8 text-muted sm:text-lg">CABEX Quiz turns classroom quizzes into lively, real-time games. Create a quiz, share a PIN and watch your learners get involved.</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href="/register" className="btn min-h-13 px-6">Create your first quiz <span aria-hidden="true">↗</span></Link>
              <Link href="/join" className="btn btn-quiet min-h-13 px-6">I have a game PIN</Link>
            </div>
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-semibold text-muted">
              <span className="inline-flex items-center gap-2"><span className="size-2 rounded-full bg-leaf" /> Live games</span>
              <span className="inline-flex items-center gap-2"><span className="size-2 rounded-full bg-grape" /> Phone-friendly</span>
              <span className="inline-flex items-center gap-2"><span className="size-2 rounded-full bg-sun" /> Instant feedback</span>
            </div>
          </div>
          <div className="relative mx-auto w-full max-w-xl">
            <div className="absolute -left-5 top-10 size-20 rounded-3xl bg-sun/70 blur-xl" />
            <div className="absolute -right-4 bottom-8 size-24 rounded-full bg-leaf/30 blur-2xl" />
            <div className="surface relative rotate-[1deg] p-5 sm:p-7">
              <div className="flex items-center justify-between">
                <div><p className="eyebrow">Live classroom</p><p className="mt-1 font-display text-lg font-bold">Quick-fire knowledge check</p></div>
                <span className="pill pill-green"><span className="mr-1.5 size-1.5 rounded-full bg-leaf" /> LIVE DEMO</span>
              </div>
              <div className="mt-7 rounded-2xl bg-ink p-5 text-white sm:p-7">
                <div className="flex items-center justify-between text-xs text-white/60"><span>QUESTION 03 / 10</span><span>18 seconds left</span></div>
                <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/15"><div className="h-full w-[62%] rounded-full bg-sun" /></div>
                <h2 className="mt-7 text-2xl leading-tight text-white sm:text-3xl">Which planet is known as the Red Planet?</h2>
                <div className="mt-6 grid grid-cols-2 gap-3">
                  <div className="rounded-xl bg-grape p-4 text-sm font-bold text-white">A · Venus</div>
                  <div className="rounded-xl bg-[#ffc857] p-4 text-sm font-bold text-ink">B · Mars</div>
                  <div className="rounded-xl bg-[#21b88f] p-4 text-sm font-bold text-ink">C · Jupiter</div>
                  <div className="rounded-xl bg-[#ff7185] p-4 text-sm font-bold text-ink">D · Mercury</div>
                </div>
              </div>
              <div className="mt-5 flex items-center justify-between gap-4">
                <div><p className="text-xs text-muted">Players joined</p><p className="font-display text-2xl font-extrabold">28 <span className="text-sm font-semibold text-muted">learners</span></p></div>
                <div className="flex -space-x-2" aria-label="Learner avatars"><span className="grid size-9 place-items-center rounded-full border-2 border-white bg-[#eeeaff] text-xs font-bold text-grape">A</span><span className="grid size-9 place-items-center rounded-full border-2 border-white bg-[#ddf8ef] text-xs font-bold text-[#14775d]">K</span><span className="grid size-9 place-items-center rounded-full border-2 border-white bg-[#fff4d8] text-xs font-bold text-[#8a5a00]">M</span><span className="grid size-9 place-items-center rounded-full border-2 border-white bg-[#ffe7ec] text-xs font-bold text-[#ad3048]">+25</span></div>
              </div>
            </div>
            <div className="surface absolute -bottom-7 -left-4 hidden items-center gap-3 px-4 py-3 sm:flex">
              <span className="grid size-10 place-items-center rounded-xl bg-[#ddf8ef] text-lg">✦</span><div><p className="text-xs text-muted">Learning, made lively</p><p className="text-sm font-bold">Every answer counts.</p></div>
            </div>
          </div>
        </div>
      </section>

      <section className="pb-16 pt-8 sm:pb-24">
        <div className="section-heading"><div><p className="eyebrow">How CABEX Quiz works</p><h2 className="mt-2">From question to game in three steps.</h2></div><p className="max-w-md text-sm leading-7 text-muted">No complicated setup. Just a simple way to turn the room into an active learning space.</p></div>
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {steps.map((step) => <article key={step.number} className="surface-soft p-6 sm:p-7"><span className={"grid size-12 place-items-center rounded-2xl text-sm font-extrabold " + step.tone}>{step.number}</span><h3 className="mt-6">{step.title}</h3><p className="mt-3 text-sm leading-7 text-muted">{step.body}</p></article>)}
        </div>
      </section>

      <section className="mb-12 overflow-hidden rounded-[2rem] bg-ink px-6 py-10 text-white sm:px-10 sm:py-14">
        <div className="flex flex-col gap-7 md:flex-row md:items-center md:justify-between">
          <div className="max-w-2xl"><p className="eyebrow text-[#b9afff]">Ready when you are</p><h2 className="mt-2 text-3xl text-white sm:text-4xl">Your next great classroom moment starts here.</h2><p className="mt-4 max-w-xl text-sm leading-7 text-white/65">Build a quiz for your next lesson or jump into a game that is already underway.</p></div>
          <div className="flex flex-col gap-3 sm:flex-row"><Link href="/register" className="btn bg-sun text-ink shadow-none hover:bg-[#ffda83]">Create a quiz</Link><Link href="/join" className="btn border border-white/20 bg-white/10 text-white shadow-none hover:bg-white/15">Join with PIN</Link></div>
        </div>
      </section>
    </div>
  );
}
