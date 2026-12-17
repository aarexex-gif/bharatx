export type EarningPlanId = "free" | "premium" | "premium_plus";

export type EarningPlan = {
  id: EarningPlanId;
  name: string;
  spend: number;
  rate: number;
  badge: string;
  tagline: string;
  unlockLabel: string;
  requirements: {
    views: number;
    followers: number;
    subscribers: number;
  };
  reachBoost: string;
  reachDetail: string;
  features: string[];
};

export const EARNING_PLANS: EarningPlan[] = [
  {
    id: "free",
    name: "Free",
    spend: 0,
    rate: 2000,
    badge: "Start free",
    tagline: "Build your audience first. Earning unlocks when your page reaches real scale.",
    unlockLabel: "Unlock at creator scale",
    requirements: { views: 5_000_000, followers: 5_000, subscribers: 150 },
    reachBoost: "Standard reach",
    reachDetail: "Normal For You and Explore distribution. Free creators grow organically and unlock earning at creator scale.",
    features: [
      "25,000-character long posts & Articles",
      "Edit posts, bookmarks & basic analytics",
      "BharatAI starter access",
      "Creator page + subscriptions",
      "Standard reach · ads-supported experience",
    ],
  },
  {
    id: "premium",
    name: "Bharat Premium",
    spend: 299,
    rate: 4000,
    badge: "Most popular",
    tagline: "Unlock earning much faster, grow with pro tools, and keep the experience ad-free.",
    unlockLabel: "Unlock earning faster",
    requirements: { views: 2_000_000, followers: 2_500, subscribers: 75 },
    reachBoost: "2× reach boost",
    reachDetail: "Stronger For You and Explore distribution plus priority replies, helping good posts reach eligibility faster.",
    features: [
      "Everything in Free, with no ads",
      "2× reach boost in For You & Explore",
      "Gold verified badge & priority replies",
      "BharatAI Pro + advanced analytics",
      "UPI tips & creator subscriptions",
      "₹2,999/year option · still cheaper than X Premium",
    ],
  },
  {
    id: "premium_plus",
    name: "Bharat Premium+",
    spend: 899,
    rate: 6000,
    badge: "Fastest unlock",
    tagline: "The highest earning rate and the lowest unlock bar for serious creators and teams.",
    unlockLabel: "Unlock earning fastest",
    requirements: { views: 1_000_000, followers: 1_000, subscribers: 25 },
    reachBoost: "4× reach boost",
    reachDetail: "Maximum For You and Explore distribution, trending-eligibility priority and profile spotlight for serious creators.",
    features: [
      "Everything in Premium",
      "4× reach boost in For You & Explore",
      "Trending-eligibility priority + profile spotlight",
      "Highest view-earning rate",
      "Trending alerts & early features",
      "Team accounts & API access",
      "Priority creator support",
      "₹8,999/year option · far below X Premium+",
    ],
  },
];

export const inr = (n: number) => "₹" + Math.round(n).toLocaleString("en-IN");
export const compact = (n: number) =>
  n >= 1_000_000
    ? `${(n / 1_000_000).toLocaleString("en-IN", { maximumFractionDigits: 2 })}M`
    : n.toLocaleString("en-IN");

export function requirementRows(
  plan: EarningPlan,
  stats: { views: number; followers: number; subscribers: number },
) {
  return [
    {
      key: "views",
      label: "Valid views / 30 days",
      current: stats.views,
      target: plan.requirements.views,
      missing: Math.max(0, plan.requirements.views - stats.views),
    },
    {
      key: "followers",
      label: "Verified followers",
      current: stats.followers,
      target: plan.requirements.followers,
      missing: Math.max(0, plan.requirements.followers - stats.followers),
    },
    {
      key: "subscribers",
      label: "Page subscribers",
      current: stats.subscribers,
      target: plan.requirements.subscribers,
      missing: Math.max(0, plan.requirements.subscribers - stats.subscribers),
    },
  ].filter((row) => row.target > 0);
}

export function isEligible(
  plan: EarningPlan,
  stats: { views: number; followers: number; subscribers: number },
) {
  return requirementRows(plan, stats).every((row) => row.missing === 0);
}
