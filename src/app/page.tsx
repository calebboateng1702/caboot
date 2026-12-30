import Link from "next/link";

export default function Home() {
  return (
    <>
      <section className="rounded-3xl bg-grape px-6 py-12 text-white sm:px-12">
        <h1>Learn. Play. Compete.</h1>
        <p className="mt-4 max-w-lg text-lg">Turn a quiz into a live game. Your class joins from any phone with a game PIN.</p>
        <div aria-hidden className="my-8 flex gap-2 font-display text-4xl font-extrabold text-ink sm:text-6xl">
          {["4", "8", "2", "9", "1", "5"].map((d, i) => (
            <span key={i} className={`flex-1 max-w-20 rounded-xl py-3 text-center ${["bg-sun", "bg-leaf", "bg-coral"][i % 3]}`}>{d}</span>
          ))}
        </div>
        <Link href="/register" className="btn btn-quiet">Create a teacher account</Link>
      </section>
      <p className="mt-8 max-w-xl">Write the questions, share the PIN, and see who understood what when the game ends.</p>
    </>
  );
}
