import { notFound } from "next/navigation";
import QuizGame from "@/components/games/QuizGame";
import { getQuizGameById } from "@/lib/quiz-content";
import { getQuizGameEnabled } from "@/lib/app-settings";

// Admin game visibility is stored in MongoDB; never serve a cached render.
export const dynamic = "force-dynamic";

export default async function GamePage({ params, searchParams }: { params: Promise<{ gameId: string }>; searchParams: Promise<{ level?: string }> }) {
  const { gameId } = await params;
  const { level } = await searchParams;
  const game = getQuizGameById(gameId);
  if (!game || !(await getQuizGameEnabled(game.id))) notFound();
  const levelId = level && game.levels.some((item) => item.id === level) ? level : null;
  return <QuizGame game={game} levelId={levelId} />;
}
