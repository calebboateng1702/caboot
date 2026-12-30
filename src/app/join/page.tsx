import { currentUser } from "@/features/auth/current-user";
import { JoinForm } from "@/features/sessions/join-form";
import { makeTicket } from "@/lib/ticket";

export const metadata = { title: "Join a game" };
export default async function Join() {
  const user = await currentUser();
  return (
    <div className="stack mx-auto max-w-sm">
      <h1>Join a game</h1>
      <JoinForm name={user?.displayName.slice(0, 20) ?? ""} ticket={user ? makeTicket("player", user.id) : undefined} />
    </div>
  );
}
