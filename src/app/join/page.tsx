import { currentUser } from "@/features/auth/current-user";
import { JoinForm } from "@/features/sessions/join-form";
import { makeTicket } from "@/lib/ticket";

export const metadata = { title: "Join a game" };
export default async function Join() {
  const user = await currentUser();
  return (
    <div className="page-shell flex min-h-[68vh] items-center justify-center">
      <section className="grid w-full max-w-4xl overflow-hidden rounded-[2rem] border border-[var(--caboot-border)] bg-white shadow-[0_24px_70px_rgba(25,33,58,.09)] md:grid-cols-[.9fr_1.1fr]">
        <div className="relative hidden overflow-hidden bg-ink p-8 text-white md:flex md:flex-col md:justify-between">
          <div className="absolute -right-16 -top-10 size-64 rounded-full bg-grape/40 blur-3xl" />
          <div className="relative"><p className="text-xs font-bold uppercase tracking-[.18em] text-[#b9afff]">Ready, set, play</p><h1 className="mt-4 text-4xl leading-tight text-white">Your next game is one PIN away.</h1><p className="mt-4 text-sm leading-7 text-white/65">Ask your teacher for the six-digit code. Enter it here and you'll be in the room with everyone else.</p></div>
          <div className="relative flex gap-2" aria-hidden="true">{["4","8","2","9","1","5"].map((n,i)=><span key={i} className={"grid size-10 place-items-center rounded-xl font-display text-lg font-extrabold " + (i%3===0?"bg-grape":i%3===1?"bg-sun text-ink":"bg-leaf text-ink")}>{n}</span>)}</div>
        </div>
        <div className="p-5 sm:p-8 md:p-10"><p className="eyebrow">Join a live game</p><h1 className="mt-2 text-3xl sm:text-4xl">Let's play!</h1><p className="mb-6 mt-3 text-sm leading-6 text-muted">Enter your game details below to join your class.</p><JoinForm name={user?.displayName.slice(0, 20) ?? ""} ticket={user ? makeTicket("player", user.id) : undefined} /></div>
      </section>
    </div>
  );
}
