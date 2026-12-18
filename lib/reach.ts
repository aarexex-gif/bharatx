import type { EarningPlanId } from "@/lib/earning";

/**
 * BharatX distribution / reach system.
 *
 * Owner protection rule: Free must not reach the 5M-view earning unlock
 * easily. Free distribution is therefore capped by design — posts go
 * mainly to followers, with only a limited Explore / For You test pool,
 * no trending eligibility, no priority replies, a daily non-follower
 * distribution budget, and progressive slowdown as a post/account gains
 * velocity. Premium and Premium+ buy distribution (2x / 4x ranking
 * weight against the standard baseline of 1), so paid creators can
 * realistically reach their lower unlock bars while Free stays slow.
 *
 * This module is the single source of truth used by feed ranking
 * (components/Timeline.tsx) and documented on Pricing / Studio / Help.
 * Server-side enforcement at scale should mirror these numbers when
 * impression logging lands (see supabase/reach-payout-protection.sql).
 */
export type DistributionPolicy = {
 plan: EarningPlanId;
 /** Ranking weight vs the standard baseline of 1. Free is capped below it. */
 rankingWeight: number;
 /** Share of non-follower (For You / Explore) test distribution. */
 exploreShare: "limited" | "boosted" | "maximum";
 trendingEligible: boolean;
 priorityReplies: boolean;
 /** Soft daily budget of non-follower impressions per account.
 * Followers always see posts; beyond the budget non-follower
 * distribution slows progressively instead of stopping abruptly. */
 dailyNonFollowerBudget: number;
 label: string;
 detail: string;
};

export const DISTRIBUTION: Record<EarningPlanId, DistributionPolicy> = {
 free: {
 plan: "free",
 rankingWeight: 0.35,
 exploreShare: "limited",
 trendingEligible: false,
 priorityReplies: false,
 dailyNonFollowerBudget: 25_000,
 label: "Starter reach",
 detail:
 "Organic follower and Explore discovery."
 },
 plus: {
 plan: "plus",
 rankingWeight: 0.35,
 exploreShare: "limited",
 trendingEligible: false,
 priorityReplies: false,
 dailyNonFollowerBudget: 25_000,
 label: "Starter reach",
 detail:
 "Organic follower and Explore discovery."
 },
 premium: {
 plan: "premium",
 rankingWeight: 2,
 exploreShare: "boosted",
 trendingEligible: true,
 priorityReplies: true,
 dailyNonFollowerBudget: 250_000,
 label: "2x reach boost",
 detail:
 "Stronger For You and Explore distribution with priority replies and trending eligibility."
 },
 premium_plus: {
 plan: "premium_plus",
 rankingWeight: 4,
 exploreShare: "maximum",
 trendingEligible: true,
 priorityReplies: true,
 dailyNonFollowerBudget: 1_000_000,
 label: "4x reach boost",
 detail:
 "4x ranking weight, maximum Explore distribution, trending-eligibility priority, profile spotlight and the largest daily non-follower distribution budget.",
 },
 ultra: {
 plan: "ultra",
 rankingWeight: 4,
 exploreShare: "maximum",
 trendingEligible: true,
 priorityReplies: true,
 dailyNonFollowerBudget: 1_000_000,
 label: "4x reach + priority",
 detail:
 "4x ranking weight, maximum Explore distribution, top trending priority, profile spotlight and the largest daily non-follower distribution budget.",
 },
};

export function normalizePlan(plan: string | null | undefined): EarningPlanId {
 return plan === "plus" || plan === "premium" || plan === "premium_plus" || plan === "ultra" ? plan : "free";
}

export function distributionPolicy(plan: string | null | undefined): DistributionPolicy {
 return DISTRIBUTION[normalizePlan(plan)];
}

/**
 * Progressive slowdown: as an account uses up its daily non-follower
 * budget, extra distribution gets harder. Free slows earliest and
 * hardest; paid plans keep headroom. Returns a 0.1–1 multiplier.
 */
export function reachSlowdownFactor(
 plan: string | null | undefined,
 nonFollowerImpressionsToday: number,
): number {
 const policy = distributionPolicy(plan);
 const used = Math.max(0, nonFollowerImpressionsToday) / policy.dailyNonFollowerBudget;
 if (used <= 0.4) return 1;
 if (used <= 1) return policy.plan === "free" ? 0.55 : 0.8;
 if (used <= 2) return policy.plan === "free" || policy.plan === "plus" ? 0.25 : 0.5;
 return policy.plan === "free" || policy.plan === "plus" ? 0.1 : 0.3;
}

export type RankablePost = {
 authorPlan?: string | null;
 likes?: number;
 pinned?: boolean;
 /** True when the viewer already follows the author. */
 fromFollowedAuthor?: boolean;
 /** Author's non-follower impressions already served today. */
 authorImpressionsToday?: number;
};

/**
 * For You ranking score. Followers' posts are not reach-capped;
 * non-follower discovery is where the Free cap applies.
 */
export function feedScore(post: RankablePost, index = 0): number {
 const policy = distributionPolicy(post.authorPlan);
 const engagement = Math.log1p(Math.max(0, post.likes || 0));
 const recency = Math.max(0, 3 - index * 0.08);
 const discoveryWeight = post.fromFollowedAuthor
 ? Math.max(1, policy.rankingWeight)
 : policy.rankingWeight *
 reachSlowdownFactor(post.authorPlan, post.authorImpressionsToday || 0);
 return (post.pinned ? 100 : 0) + recency + engagement * discoveryWeight;
}

export function rankFeed<T extends RankablePost>(posts: T[]): T[] {
 return posts
 .map((post, index) => ({ post, score: feedScore(post, index) }))
 .sort((a, b) => b.score - a.score)
 .map(({ post }) => post);
}

/** Only paid plans can enter trending surfaces. */
export function isTrendingEligible(plan: string | null | undefined): boolean {
 return distributionPolicy(plan).trendingEligible;
}
