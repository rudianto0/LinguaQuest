import type { Metadata } from "next";
import { requireUser } from "@/lib/auth";
import { recentMatches } from "@/lib/minigame-service";
import { GameHub } from "@/components/games/GameHub";

export const metadata: Metadata = { title: "Arena" };

export default async function GamesPage() {
  const user = await requireUser();
  const matches = await recentMatches(user);
  return <GameHub matches={matches} />;
}
