import { PlayerScreen } from "@/features/sessions/player-screen";

export const metadata = { title: "Game" };
export default async function Play({ params }: { params: Promise<{ participantId: string }> }) {
  return <PlayerScreen participantId={(await params).participantId} />;
}
