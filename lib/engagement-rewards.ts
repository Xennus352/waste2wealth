import { getCollection, newId } from "./mongodb";

export type EngagementRewardType = "likes" | "comments" | "shares";
export type EngagementAction = "like" | "comment" | "share";

export interface EngagementMilestone {
  threshold: number;
  points: number;
}

/**
 * Reward table shown to members (see the "How to earn" guide):
 *   10 likes  =  5 points      25 likes  = 10 points
 *   50 likes  = 20 points     100 likes  = 40 points
 * The same tiers apply to comments and shares, so every milestone the post
 * passes is paid once. A post with 100 likes earns 5 + 10 + 20 + 40 = 75.
 */
export const REWARD_TIERS: Record<EngagementRewardType, EngagementMilestone[]> = {
  likes: [
    { threshold: 10, points: 5 },
    { threshold: 25, points: 10 },
    { threshold: 50, points: 20 },
    { threshold: 100, points: 40 },
    { threshold: 200, points: 75 },
  ],
  comments: [
    { threshold: 10, points: 5 },
    { threshold: 25, points: 10 },
    { threshold: 50, points: 20 },
    { threshold: 100, points: 40 },
    { threshold: 200, points: 75 },
  ],
  shares: [
    { threshold: 10, points: 5 },
    { threshold: 25, points: 10 },
    { threshold: 50, points: 20 },
    { threshold: 100, points: 40 },
    { threshold: 200, points: 75 },
  ],
};

const ACTION_TO_TYPE: Record<EngagementAction, EngagementRewardType> = {
  like: "likes",
  comment: "comments",
  share: "shares",
};

const SOURCE_COLLECTION: Record<EngagementAction, string> = {
  like: "likes",
  comment: "comments",
  share: "shares",
};

/** Total points a post has earned from one engagement type at a given count. */
export function calculateRewardPoints(type: EngagementRewardType, count: number): number {
  return REWARD_TIERS[type].reduce(
    (total, milestone) => (count >= milestone.threshold ? total + milestone.points : total),
    0,
  );
}

async function countEngagement(postId: string, action: EngagementAction): Promise<number> {
  const collection = await getCollection(SOURCE_COLLECTION[action]);
  const filter: Record<string, unknown> = { post_id: postId };
  // Soft-deleted comments should not count toward the milestone.
  if (action === "comment") filter.deleted_at = { $exists: false };
  return collection.countDocuments(filter);
}

/**
 * Award every newly reached milestone for a post, once per post/type/threshold.
 * Counts are read from the likes / comments / shares collections because the
 * posts documents themselves do not store engagement counters.
 */
export async function checkAndAwardEngagementRewards(
  postId: string,
  actorId: string,
  actionType: EngagementAction,
): Promise<{ awarded: boolean; points: number; type: EngagementRewardType } | null> {
  try {
    const posts = await getCollection("posts");
    const post = await posts.findOne({ _id: postId });
    if (!post) return null;

    const postOwnerId = post.user_id;
    if (!postOwnerId || postOwnerId === actorId) return null; // Never reward self-engagement.

    const rewardType = ACTION_TO_TYPE[actionType];
    const currentCount = await countEngagement(postId, actionType);
    const reached = REWARD_TIERS[rewardType].filter((m) => currentCount >= m.threshold);
    if (!reached.length) return null;

    const rewards = await getCollection("engagement_rewards");
    const earned: EngagementMilestone[] = [];

    for (const milestone of reached) {
      const key = `${postId}_${rewardType}_${milestone.threshold}`;
      const result = await rewards.updateOne(
        { _id: key },
        {
          $setOnInsert: {
            post_id: postId,
            user_id: postOwnerId,
            type: rewardType,
            threshold: milestone.threshold,
            points: milestone.points,
            count: currentCount,
            created_at: new Date().toISOString(),
          },
        },
        { upsert: true },
      );
      if (result.upsertedCount === 1) earned.push(milestone);
    }

    if (!earned.length) return null;

    const points = earned.reduce((sum, m) => sum + m.points, 0);
    const topThreshold = Math.max(...earned.map((m) => m.threshold));
    const label = rewardType === "likes" ? "likes" : rewardType;
    const now = new Date().toISOString();

    const profiles = await getCollection("profiles");
    const profile = await profiles.findOneAndUpdate(
      { _id: postOwnerId },
      { $inc: { points }, $set: { updated_at: now } },
      { returnDocument: "after" },
    );
    if (!profile) return null;

    const transactions = await getCollection("transactions");
    await transactions.insertOne({
      _id: newId(),
      id: newId(),
      is_demo: !!profile.is_demo,
      user_id: postOwnerId,
      type: "engagement_reward",
      amount: points,
      status: "completed",
      reason: `${topThreshold}+ ${label} on your post · +${points} points`,
      created_at: now,
    });

    await (await getCollection("notifications")).insertOne({
      _id: newId(),
      id: newId(),
      is_demo: !!profile.is_demo,
      user_id: postOwnerId,
      title: "Engagement reward 🌿",
      message: `Your post reached ${topThreshold} ${label} and earned you ${points} points.`,
      read: false,
      created_at: now,
    });

    return { awarded: true, points, type: rewardType };
  } catch (error) {
    console.error("Error checking engagement rewards:", error);
    return null;
  }
}
