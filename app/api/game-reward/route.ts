import { NextRequest, NextResponse } from "next/server";
import { ApiError, fail, handleApiError, requireUser } from "@/lib/api";
import { getCollection, newId, withTransaction } from "@/lib/mongodb";
import { getQuizGameById, getQuizLevelById } from "@/lib/quiz-content";
import { getQuizGameEnabled } from "@/lib/app-settings";

// Points scale with level difficulty; stars are a small completion bonus.
const DIFFICULTY_POINTS: Record<1 | 2 | 3, number> = { 1: 8, 2: 16, 3: 28 };

export async function POST(req: NextRequest) {
  try {
    const user = await requireUser();
    const body = (await req.json()) as { gameId?: unknown; levelId?: unknown; stars?: unknown };
    const gameId = typeof body.gameId === "string" ? body.gameId : "";
    const levelId = typeof body.levelId === "string" ? body.levelId : "";
    const stars = Number(body.stars);
    const game = getQuizGameById(gameId);
    const level = game ? getQuizLevelById(gameId, levelId) : null;

    if (!game || !level || !Number.isInteger(stars) || stars < 0 || stars > 3) {
      return fail("Invalid game result.", 400);
    }
    if (!(await getQuizGameEnabled(game.id))) return fail("Game disabled.", 403);

    const key = `${user.id}:${gameId}:${levelId}`;
    const points = DIFFICULTY_POINTS[level.difficulty] + stars * 4;
    const now = new Date().toISOString();

    return await withTransaction(async (session) => {
      const rewards = await getCollection("game_rewards");
      // Upsert makes the reward idempotent: a replay or double submit pays once.
      const claim = await rewards.updateOne(
        { _id: key },
        {
          $setOnInsert: {
            user_id: user.id,
            game_id: gameId,
            level_id: levelId,
            difficulty: level.difficulty,
            stars,
            points,
            created_at: now,
          },
        },
        { upsert: true, session },
      );

      if (!claim.upsertedCount) {
        const existing = await rewards.findOne({ _id: key }, { session });
        return NextResponse.json({ awarded: false, points: existing?.points ?? 0 });
      }

      const profiles = await getCollection("profiles");
      const profile = await profiles.findOneAndUpdate(
        { _id: user.id },
        { $inc: { points }, $set: { updated_at: now } },
        { returnDocument: "after", session },
      );
      if (!profile) throw new ApiError("Member profile not found.", 404);

      await (await getCollection("transactions")).insertOne(
        {
          _id: newId(),
          id: newId(),
          is_demo: !!profile.is_demo,
          user_id: user.id,
          type: "game_reward",
          amount: points,
          status: "completed",
          reason: `${game.title.en} · ${level.title.en} · +${points} points`,
          created_at: now,
        },
        { session },
      );

      await (await getCollection("notifications")).insertOne(
        {
          _id: newId(),
          id: newId(),
          is_demo: !!profile.is_demo,
          user_id: user.id,
          title: "Game reward 🏆",
          message: `You cleared ${level.title.en} and earned ${points} points.`,
          read: false,
          created_at: now,
        },
        { session },
      );

      return NextResponse.json({ awarded: true, points });
    });
  } catch (error) {
    return handleApiError(error);
  }
}
