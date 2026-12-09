import { notFound } from "next/navigation";
import QuizGame from "@/components/games/QuizGame";
import { getQuizGameById } from "@/lib/quiz-content";

export default async function GamePage({ params, searchParams }: { params: Promise<{ gameId: string }>; searchParams: Promise<{ level?: string }> }) {
  const { gameId } = await params;
  const { level } = await searchParams;
  const game = getQuizGameById(gameId);
  if (!game) notFound();
  const levelId = level && game.levels.some((item) => item.id === level) ? level : null;
  return <QuizGame game={game} levelId={levelId} />;
}
