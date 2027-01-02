import { PlayerScreen } from "@/features/sessions/player-screen";

export const metadata = { title: "Game", robots: { index: false, follow: false } };
export default async function Play({ params }: { params: Promise<{ participantId: string }> }) {
  return <PlayerScreen participantId={(await params).participantId} />;
}
