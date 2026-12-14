import type { Metadata } from "next";
import { requireUser } from "@/lib/auth";
import { GameRoom } from "@/components/games/GameRoom";

export const metadata: Metadata = { title: "Room Arena" };

export default async function GameRoomPage({ params }: { params: Promise<{ code: string }> }) {
  const user = await requireUser();
  const { code } = await params;
  return <GameRoom code={code.toUpperCase()} sfxEnabled={user.sfxEnabled} />;
}
