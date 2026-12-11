import type { Metadata } from "next";
import QuizHub from "@/components/games/QuizHub";
import { quizGames } from "@/lib/quiz-content";
import { getQuizGameEnabled } from "@/lib/app-settings";

// Admin game visibility is stored in MongoDB; never serve a build-time copy.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Games | Waste to Wealth",
  description: "Bilingual eco quiz games: recycle knowledge, sorting challenges, and matching games.",
};

export default async function GamesPage() {
  const entries = await Promise.all(quizGames.map(async (game) => ({ game, enabled: await getQuizGameEnabled(game.id) })));
  const games = entries.filter((entry) => entry.enabled).map((entry) => entry.game);
  return <QuizHub games={games} />;
}
