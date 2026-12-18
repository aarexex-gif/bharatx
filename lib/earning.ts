export type EarningPlanId = "free" | "plus" | "premium" | "premium_plus" | "ultra";

export const GST_RATE = 0.18;
export const gstFor = (base: number) => Math.round(base * GST_RATE * 100) / 100;
export const totalWithGst = (base: number) => Math.round((base + gstFor(base)) * 100) / 100;
export const inrExact = (n: number) =>
 "₹" + n.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export type EarningPlan = {
 id: EarningPlanId;
 name: string;
 /** Monthly base price before GST. GST (18%) is added on top at checkout. */
 spend: number;
 /** Yearly base price before GST (0 for Free). */
 yearlySpend: number;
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
 /** Hard monthly cap on view-earning payout (null = no plan cap). */
 monthlyPayoutCap: number | null;
 features: string[];
};

export const EARNING_PLANS: EarningPlan[] = [
 {
 id: "free",
 name: "Free",
 spend: 0,
 yearlySpend: 0,
 rate: 1000,
 badge: "Start free",
 tagline: "Build your audience first. Earning unlocks when your page reaches real scale.",
 unlockLabel: "Unlock at creator scale",
 requirements: { views: 5_000_000, followers: 5_000, subscribers: 150 },
 reachBoost: "Starter reach",
 reachDetail: "Grow organically with your followers and Explore discovery while you build towards creator scale. Premium plans add stronger distribution when you are ready to grow faster.",
 monthlyPayoutCap: 10_000,
 features: [
 "25,000-character long posts & Articles",
 "Edit posts, bookmarks & basic analytics",
 "Creator page + subscriptions",
 "Starter reach · ads-supported experience",
 ],
 },
 {
 id: "plus",
 name: "Plus",
 spend: 149,
 yearlySpend: 1490,
 rate: 1500,
 badge: "Verified start",
 tagline: "Get the checkmark and creator tools, with a higher earning rate at creator scale.",
 unlockLabel: "Unlock at creator scale",
 requirements: { views: 5_000_000, followers: 5_000, subscribers: 150 },
 reachBoost: "Starter reach",
 reachDetail: "Grow organically with your followers and Explore discovery while you build towards creator scale. Premium plans add stronger distribution when you are ready to grow faster.",
 monthlyPayoutCap: null,
 features: [
 "Everything in Free",
 "Premium checkmark",
 "Edit posts, longer videos",
 "Bookmark folders & analytics",
 ],
 },
 {
 id: "premium",
 name: "Premium",
 spend: 299,
 yearlySpend: 2999,
 rate: 2000,
 badge: "Most popular",
 tagline: "Unlock earning much faster, grow with pro tools, and keep the experience ad-free.",
 unlockLabel: "Unlock earning faster",
 requirements: { views: 2_000_000, followers: 2_500, subscribers: 75 },
 reachBoost: "2× reach boost",
 reachDetail: "Stronger For You and Explore distribution, priority replies and trending eligibility to help good posts grow faster.",
 monthlyPayoutCap: null,
 features: [
 "Everything in Free, with no ads",
 "2× reach boost in For You & Explore",
 "Gold verified badge & priority replies",
 "Advanced analytics",
 "UPI tips & creator subscriptions",
 "₹2,999/year + 18% GST = ₹3,538.82/year · still cheaper than X Premium",
 ],
 },
 {
 id: "premium_plus",
 name: "Premium+",
 spend: 899,
 yearlySpend: 8999,
 rate: 3000,
 badge: "Fastest unlock",
 tagline: "A higher earning rate and the lowest unlock bar for serious creators and teams.",
 unlockLabel: "Unlock earning fastest",
 requirements: { views: 1_000_000, followers: 1_000, subscribers: 25 },
 reachBoost: "4× reach boost",
 reachDetail: "Maximum For You and Explore distribution, trending-eligibility priority and profile spotlight for serious creators.",
 monthlyPayoutCap: null,
 features: [
 "Everything in Premium",
 "4× reach boost in For You & Explore",
 "Trending-eligibility priority + profile spotlight",
 "Higher view-earning rate",
 "Trending alerts & early features",
 "Team accounts",
 "Priority creator support",
 "₹8,999/year + 18% GST = ₹10,618.82/year · far below X Premium+",
 ],
 },
 {
 id: "ultra",
 name: "Ultra",
 spend: 2499,
 yearlySpend: 24990,
 rate: 4000,
 badge: "Top tier",
 tagline: "The highest earning rate, top priority and dedicated creator support.",
 unlockLabel: "Unlock earning fastest",
 requirements: { views: 1_000_000, followers: 1_000, subscribers: 25 },
 reachBoost: "4× reach + priority",
 reachDetail: "Maximum For You and Explore distribution with top reply and trending priority, profile spotlight and dedicated creator support.",
 monthlyPayoutCap: null,
 features: [
 "Everything in Premium+",
 "Highest view-earning rate",
 "Top reply & trending priority",
 "Dedicated creator support",
 "Team early access",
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

/**
 * Payout protection (owner loss guard). Free view-earning is capped at
 * Rs 10,000/month even if views go far beyond 5M, so a viral Free
 * account can never create an unbounded payout liability.
 */
export function viewEarningFor(plan: EarningPlan, validViews: number, eligible: boolean): number {
 if (!eligible) return 0;
 const raw = (Math.max(0, validViews) / 1_000_000) * plan.rate;
 return plan.monthlyPayoutCap == null ? raw : Math.min(raw, plan.monthlyPayoutCap);
}

/** Fair, user-visible payout-protection rules (Pricing / Studio / Help / Terms). */
export const PAYOUT_PROTECTION_RULES: string[] = [
 "Only ad-validated views count: logged-in, real, unique viewers on original content, counted on a rolling 30-day window.",
 "Views from logged-out visitors, bots, repeat/self viewing, bought traffic and copied content are excluded before payout.",
 "Your first payout is manually reviewed (content originality, audience quality and payment details) before release.",
 "Total creator view payouts for a month are capped at 40% of the previous month's real platform revenue. If total calculated claims exceed that payout pool, the pool is shared pro-rata across eligible creators. Your payout statement shows your calculation and any pro-rata adjustment. Estimates are not guarantees.",
];
