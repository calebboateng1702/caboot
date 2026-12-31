export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="page-shell flex min-h-[68vh] items-center justify-center">
      <section className="grid w-full max-w-4xl overflow-hidden rounded-[2rem] border border-[var(--caboot-border)] bg-white shadow-[0_24px_70px_rgba(25,33,58,.10)] md:grid-cols-[.9fr_1.1fr]">
        <div className="relative hidden overflow-hidden bg-ink p-9 text-white md:flex md:flex-col md:justify-between">
          <div className="absolute -right-20 -top-14 size-64 rounded-full bg-grape/45 blur-3xl" />
          <div className="absolute -bottom-24 -left-16 size-64 rounded-full bg-leaf/20 blur-3xl" />
          <div className="relative"><span className="grid size-11 place-items-center rounded-2xl bg-grape font-display text-lg font-extrabold">C!</span><p className="mt-8 text-xs font-bold uppercase tracking-[.18em] text-[#b9afff]">Learn. Play. Compete.</p><h2 className="mt-3 text-4xl leading-tight text-white">Bring your classroom to life.</h2><p className="mt-4 text-sm leading-7 text-white/65">Build a quiz, invite your learners and turn the next lesson into a shared experience.</p></div>
          <div className="relative rounded-2xl border border-white/15 bg-white/8 p-4"><p className="text-xs text-white/60">A better way to participate</p><p className="mt-1 font-semibold">Every learner gets a chance to join in.</p></div>
        </div>
        <div className="min-w-0 p-5 sm:p-8 md:p-10">{children}</div>
      </section>
    </div>
  );
}
