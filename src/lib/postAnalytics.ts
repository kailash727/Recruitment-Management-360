import type {
  CandidatePost,
  PostAnalyticsBreakdown,
} from "@/types/recruitment";

/**
 * Builds structured viewer & reach analytics for a candidate post.
 * Used both as a fallback for existing posts and when publishing a new post.
 */
export function buildDefaultPostAnalytics(
  impressions = 28,
  likes = 0,
  commentsCount = 0
): PostAnalyticsBreakdown {
  const uniqueViewers = Math.max(1, Math.round(impressions * 0.74));
  const profileVisitsFromPost = Math.max(
    1,
    Math.round(impressions * 0.045) + likes + commentsCount
  );
  const reposts = Math.max(0, Math.round(likes * 0.18));
  const saves = Math.max(0, Math.round(likes * 0.25));

  const weights = [0.08, 0.14, 0.22, 0.26, 0.16, 0.09, 0.05];
  const dayLabels = ["Day 1", "Day 2", "Day 3", "Day 4", "Day 5", "Day 6", "Today"];
  const impressionsTrend = dayLabels.map((label, idx) => {
    const imp = Math.max(1, Math.round(impressions * weights[idx]));
    return {
      label,
      impressions: imp,
      viewers: Math.max(1, Math.round(imp * 0.74)),
    };
  });

  return {
    uniqueViewers,
    profileVisitsFromPost,
    reposts,
    saves,
    impressionsTrend,
    topRoles: [
      { role: "Technical Recruiter", percent: 36 },
      { role: "Product Designer", percent: 28 },
      { role: "Design Director", percent: 19 },
      { role: "Product Manager", percent: 17 },
    ],
    topCompanies: [
      { company: "Harbor Health", count: Math.max(2, Math.round(uniqueViewers * 0.12)) },
      { company: "Acme Talent", count: Math.max(2, Math.round(uniqueViewers * 0.09)) },
      { company: "Google", count: Math.max(1, Math.round(uniqueViewers * 0.07)) },
      { company: "Stripe", count: Math.max(1, Math.round(uniqueViewers * 0.05)) },
    ],
    topLocations: [
      { location: "San Francisco Bay Area", percent: 42 },
      { location: "New York City Metropolitan", percent: 24 },
      { location: "Seattle, WA", percent: 18 },
      { location: "Austin, TX", percent: 16 },
    ],
  };
}

/**
 * Ensures any CandidatePost always has populated impressions and analytics data.
 */
export function normalizePostAnalytics(post: CandidatePost): CandidatePost & {
  impressions: number;
  analytics: PostAnalyticsBreakdown;
} {
  const impressions = post.impressions ?? 24 + post.likes * 18 + post.comments.length * 14;
  const analytics =
    post.analytics ??
    buildDefaultPostAnalytics(impressions, post.likes, post.comments.length);

  return {
    ...post,
    impressions,
    analytics,
  };
}
