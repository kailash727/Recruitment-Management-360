"use client";

import React, { useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import {
  ArrowUpRight,
  BarChart2,
  Eye,
  Image as ImageIcon,
  MessageSquare,
  Plus,
  Search,
  ThumbsUp,
  TrendingUp,
  Users,
  Video,
  X,
} from "lucide-react";
import { CandidateShell } from "@/components/candidate/CandidateShell";
import { CandidateAnalyticsCard } from "@/components/candidate/insights/CandidateAnalyticsCard";
import { PostImpressionBar } from "@/components/candidate/insights/PostImpressionBar";

const PostAnalyticsModal = dynamic(
  () =>
    import("@/components/candidate/insights/PostAnalyticsModal").then(
      (m) => m.PostAnalyticsModal
    ),
  { ssr: false }
);
import {
  useCandidatePosts,
  useCandidateProfile,
  useCandidateProfileAnalytics,
  useCreateCandidatePost,
} from "@/hooks/useRecruitmentQueries";
import { buildDefaultPostAnalytics, normalizePostAnalytics } from "@/lib/postAnalytics";
import type { CandidatePost } from "@/types/recruitment";

type PeriodKey = "7d" | "30d" | "90d";

const PERIOD_MULTIPLIER: Record<PeriodKey, { label: string; factor: number }> = {
  "7d": { label: "Past 7 days", factor: 1 },
  "30d": { label: "Past 30 days", factor: 2.8 },
  "90d": { label: "Past 90 days", factor: 6.4 },
};

export default function CandidateInsightsPage() {
  const { data: profile } = useCandidateProfile();
  const { data: posts = [] } = useCandidatePosts();
  const { data: profileAnalytics } = useCandidateProfileAnalytics();
  const createPost = useCreateCandidatePost();

  const [period, setPeriod] = useState<PeriodKey>("7d");
  const [showDetailedBreakdown, setShowDetailedBreakdown] = useState(true);
  const [selectedPostId, setSelectedPostId] = useState<string | null>(null);
  const [composerOpen, setComposerOpen] = useState(false);

  // Quick Post Composer state (synced with Overview feed)
  const [postText, setPostText] = useState("");
  const [postImage, setPostImage] = useState<string | undefined>(undefined);
  const [postVideo, setPostVideo] = useState<string | undefined>(undefined);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);

  const profileSectionRef = useRef<HTMLDivElement>(null);
  const postsSectionRef = useRef<HTMLDivElement>(null);
  const searchSectionRef = useRef<HTMLDivElement>(null);

  const authorName = profile?.name ?? "Sophia Chen";

  const myPosts = useMemo(() => {
    return posts
      .filter((p) => p.authorName === authorName)
      .map(normalizePostAnalytics);
  }, [posts, authorName]);

  const selectedPost = useMemo(
    () => myPosts.find((p) => p.id === selectedPostId) ?? null,
    [myPosts, selectedPostId]
  );

  const totalPostImpressions = useMemo(
    () => myPosts.reduce((sum, p) => sum + p.impressions, 0),
    [myPosts]
  );

  const totalUniquePostViewers = useMemo(
    () => myPosts.reduce((sum, p) => sum + p.analytics.uniqueViewers, 0),
    [myPosts]
  );

  const factor = PERIOD_MULTIPLIER[period].factor;
  const profileViewsCount = Math.round(
    (profileAnalytics?.profileViews ?? 81) * factor
  );
  const searchAppearancesCount = Math.round(
    (profileAnalytics?.searchAppearances ?? 64) * factor
  );

  const trendSeries = useMemo(() => {
    const base = profileAnalytics?.weeklyTrend ?? [];
    return base.map((point) => ({
      label: point.label,
      profileViews: Math.round(point.profileViews * factor),
      searchAppearances: Math.round(point.searchAppearances * factor),
    }));
  }, [profileAnalytics, factor]);

  const maxTrendValue = Math.max(
    1,
    ...trendSeries.flatMap((d) => [d.profileViews, d.searchAppearances])
  );

  const svgWidth = 560;
  const svgHeight = 160;
  const buildPolyline = (values: number[]) => {
    if (values.length === 0) return "";
    return values
      .map((val, idx) => {
        const x =
          values.length === 1
            ? svgWidth / 2
            : Math.round((idx / (values.length - 1)) * (svgWidth - 32) + 16);
        const y = Math.round(
          svgHeight - 20 - (val / maxTrendValue) * (svgHeight - 36)
        );
        return `${x},${y}`;
      })
      .join(" ");
  };

  const profileViewsPoints = buildPolyline(trendSeries.map((d) => d.profileViews));
  const searchPoints = buildPolyline(trendSeries.map((d) => d.searchAppearances));

  const maxPostImpression = Math.max(1, ...myPosts.map((p) => p.impressions));

  const handleSelectMetric = (metric: "profile" | "posts" | "search") => {
    setShowDetailedBreakdown(true);
    const targetRef =
      metric === "profile"
        ? profileSectionRef
        : metric === "posts"
        ? postsSectionRef
        : searchSectionRef;
    setTimeout(() => {
      targetRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 40);
  };

  const handleFileChange = (
    e: React.ChangeEvent<HTMLInputElement>,
    type: "image" | "video"
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        if (type === "image") setPostImage(reader.result);
        else setPostVideo(reader.result);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const handlePublishPost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!postText.trim() && !postImage && !postVideo) return;

    const initialImpressions = 24;
    const newPost: CandidatePost = {
      id: `post-${Date.now()}`,
      authorName,
      authorRole: `${profile?.title ?? "Senior Product Designer"} · ${
        profile?.location ?? "San Francisco, CA"
      }`,
      authorInitials: authorName
        .split(" ")
        .map((part) => part[0])
        .join("")
        .slice(0, 2)
        .toUpperCase(),
      createdAt: "Just now",
      content: postText.trim(),
      imageUrl: postImage,
      videoUrl: postVideo,
      likes: 0,
      liked: false,
      comments: [],
      impressions: initialImpressions,
      analytics: buildDefaultPostAnalytics(initialImpressions, 0, 0),
    };

    createPost.mutate(newPost);
    setPostText("");
    setPostImage(undefined);
    setPostVideo(undefined);
    setComposerOpen(false);
    setSelectedPostId(newPost.id);
  };

  return (
    <CandidateShell>
      {/* Page Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="text-[11px] font-semibold tracking-wider text-[#0D7A6F] uppercase dark:text-teal-400">
            CANDIDATE / INSIGHTS
          </div>
          <h1 className="mt-1 text-[28px] font-bold tracking-tight text-[#0F2942] dark:text-white">
            Profile &amp; post insights
          </h1>
          <p className="mt-0.5 text-sm text-[#64748B] dark:text-slate-400">
            Track how many viewers are seeing your profile, search appearances,
            and post analytics.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={period}
            onChange={(e) => setPeriod(e.target.value as PeriodKey)}
            aria-label="Select analytics period"
            className="rounded-lg border border-[#E2E8F0] bg-white px-3.5 py-2 text-xs font-semibold text-[#0F2942] focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
          >
            <option value="7d">Past 7 days</option>
            <option value="30d">Past 30 days</option>
            <option value="90d">Past 90 days</option>
          </select>

          <button
            type="button"
            onClick={() => setComposerOpen((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#0D7A6F] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#0A635A]"
          >
            <Plus className="h-4 w-4" />
            Create post
          </button>
        </div>
      </div>

      {/* Optional Quick Post Composer directly from Insights */}
      {composerOpen && (
        <form
          onSubmit={handlePublishPost}
          className="mt-5 rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-[#0F2942] dark:text-white">
              Share a post &amp; track its viewers
            </h2>
            <button
              type="button"
              onClick={() => setComposerOpen(false)}
              className="rounded-lg p-1 text-[#64748B] hover:bg-[#F1F5F9] dark:hover:bg-slate-800"
              aria-label="Close post composer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <textarea
            rows={3}
            value={postText}
            onChange={(e) => setPostText(e.target.value)}
            placeholder="Share a project update, achievement, or career insight..."
            className="mt-3 w-full resize-none rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3 text-sm text-[#0F2942] placeholder:text-[#94A3B8] focus:border-[#0D7A6F] focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          />

          {postImage && (
            <div className="relative mt-3 overflow-hidden rounded-xl border border-[#E2E8F0]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={postImage}
                alt="Post preview"
                className="max-h-60 w-full object-cover"
              />
              <button
                type="button"
                onClick={() => setPostImage(undefined)}
                className="absolute right-2 top-2 rounded-full bg-white/90 p-1.5 text-[#0F2942] shadow"
                aria-label="Remove photo"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          )}

          {postVideo && (
            <div className="relative mt-3 overflow-hidden rounded-xl border border-[#E2E8F0] bg-black">
              <video src={postVideo} controls className="max-h-60 w-full" />
              <button
                type="button"
                onClick={() => setPostVideo(undefined)}
                className="absolute right-2 top-2 rounded-full bg-white/90 p-1.5 text-[#0F2942] shadow"
                aria-label="Remove video"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          )}

          <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <input
                ref={imageInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => handleFileChange(e, "image")}
              />
              <input
                ref={videoInputRef}
                type="file"
                accept="video/*"
                className="hidden"
                onChange={(e) => handleFileChange(e, "video")}
              />
              <button
                type="button"
                onClick={() => imageInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] px-3 py-1.5 text-xs font-semibold text-[#475569] hover:bg-[#F8FAFC] dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                <ImageIcon className="h-4 w-4 text-[#0D7A6F]" />
                Photo
              </button>
              <button
                type="button"
                onClick={() => videoInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] px-3 py-1.5 text-xs font-semibold text-[#475569] hover:bg-[#F8FAFC] dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                <Video className="h-4 w-4 text-[#2563EB]" />
                Video
              </button>
            </div>

            <button
              type="submit"
              className="rounded-lg bg-[#0D7A6F] px-5 py-2 text-xs font-semibold text-white hover:bg-[#0A635A]"
            >
              Publish &amp; view analytics
            </button>
          </div>
        </form>
      )}

      {/* Image 1: LinkedIn-style Analytics Card */}
      <div className="mt-6">
        <CandidateAnalyticsCard
          profileViews={profileViewsCount}
          postImpressions={totalPostImpressions}
          searchAppearances={searchAppearancesCount}
          onSelectMetric={handleSelectMetric}
          onShowAll={() => setShowDetailedBreakdown((v) => !v)}
          showAllExpanded={showDetailedBreakdown}
        />
      </div>

      {showDetailedBreakdown && (
        <>
          {/* Profile Viewers + Search Appearances Analytics */}
          <div
            ref={profileSectionRef}
            className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12"
          >
            {/* Left: Profile Views & Search Appearances Trend Chart */}
            <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 lg:col-span-7 dark:border-slate-800 dark:bg-slate-900">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="text-base font-bold text-[#0F2942] dark:text-white">
                    Profile viewers &amp; discovery trend
                  </h2>
                  <p className="mt-0.5 text-xs text-[#64748B] dark:text-slate-400">
                    How many recruiters and members viewed your profile ({PERIOD_MULTIPLIER[period].label})
                  </p>
                </div>
                <span className="inline-flex items-center gap-1 rounded-full bg-[#E6F4F1] px-2.5 py-1 text-[11px] font-semibold text-[#0D7A6F] dark:bg-teal-950/60 dark:text-teal-300">
                  <TrendingUp className="h-3.5 w-3.5" />
                  {profileAnalytics?.profileViewsDelta ?? "+22%"}
                </span>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-5 text-xs">
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#0D7A6F]" />
                  <span className="font-semibold text-[#0F2942] dark:text-white">
                    Profile views ({profileViewsCount})
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#2563EB]" />
                  <span className="font-semibold text-[#0F2942] dark:text-white">
                    Search appearances ({searchAppearancesCount})
                  </span>
                </div>
              </div>

              <div className="mt-4">
                <svg
                  viewBox={`0 0 ${svgWidth} ${svgHeight}`}
                  className="w-full overflow-visible"
                >
                  {[20, 60, 100, 140].map((y) => (
                    <line
                      key={y}
                      x1="12"
                      y1={y}
                      x2={svgWidth - 12}
                      y2={y}
                      stroke="currentColor"
                      className="text-[#E2E8F0] dark:text-slate-800"
                      strokeDasharray="4 4"
                    />
                  ))}
                  {profileViewsPoints && (
                    <polyline
                      fill="none"
                      stroke="#0D7A6F"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      points={profileViewsPoints}
                    />
                  )}
                  {searchPoints && (
                    <polyline
                      fill="none"
                      stroke="#2563EB"
                      strokeWidth="2.5"
                      strokeDasharray="5 4"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      points={searchPoints}
                    />
                  )}
                  {trendSeries.map((pt, idx) => {
                    const x =
                      trendSeries.length === 1
                        ? svgWidth / 2
                        : Math.round(
                            (idx / (trendSeries.length - 1)) * (svgWidth - 32) + 16
                          );
                    const yPv = Math.round(
                      svgHeight -
                        20 -
                        (pt.profileViews / maxTrendValue) * (svgHeight - 36)
                    );
                    const ySa = Math.round(
                      svgHeight -
                        20 -
                        (pt.searchAppearances / maxTrendValue) * (svgHeight - 36)
                    );
                    return (
                      <g key={pt.label}>
                        <circle cx={x} cy={yPv} r="4" fill="#0D7A6F" />
                        <circle cx={x} cy={ySa} r="3.5" fill="#2563EB" />
                        <text
                          x={x}
                          y={svgHeight - 2}
                          textAnchor="middle"
                          className="fill-[#64748B] text-[11px] font-medium dark:fill-slate-400"
                        >
                          {pt.label}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>

              {/* Search Keywords Breakdown */}
              <div
                ref={searchSectionRef}
                className="mt-5 border-t border-[#F1F5F9] pt-4 dark:border-slate-800"
              >
                <div className="flex items-center gap-2 text-xs font-bold text-[#0F2942] dark:text-white">
                  <Search className="h-3.5 w-3.5 text-[#2563EB]" />
                  Where searchers found you
                </div>
                <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {(profileAnalytics?.topSearchKeywords ?? []).map((kw) => (
                    <div
                      key={kw.keyword}
                      className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3 dark:border-slate-800 dark:bg-slate-800/60"
                    >
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-[#0F2942] dark:text-white">
                          {kw.keyword}
                        </span>
                        <span className="font-bold text-[#2563EB] dark:text-blue-400">
                          {kw.percent}%
                        </span>
                      </div>
                      <div className="mt-1.5 h-1.5 w-full rounded-full bg-[#E2E8F0] dark:bg-slate-700">
                        <div
                          style={{ width: `${kw.percent}%` }}
                          className="h-1.5 rounded-full bg-[#2563EB]"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Right: Who's viewed your profile */}
            <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 lg:col-span-5 dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-base font-bold text-[#0F2942] dark:text-white">
                    Who&apos;s viewed your profile
                  </h2>
                  <p className="mt-0.5 text-xs text-[#64748B] dark:text-slate-400">
                    {profileViewsCount} total viewers saw your profile
                  </p>
                </div>
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#E6F4F1] text-[#0D7A6F] dark:bg-teal-950/60 dark:text-teal-300">
                  <Users className="h-4 w-4" />
                </span>
              </div>

              <div className="mt-4 space-y-3">
                {(profileAnalytics?.recentViewers ?? []).map((viewer) => (
                  <div
                    key={viewer.id}
                    className="flex items-start justify-between gap-3 rounded-xl border border-[#E2E8F0] p-3 transition-colors hover:bg-[#F8FAFC] dark:border-slate-800 dark:hover:bg-slate-800/60"
                  >
                    <div className="flex min-w-0 items-start gap-3">
                      <span
                        style={{ backgroundColor: viewer.companyColor }}
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-xs font-bold text-white"
                      >
                        {viewer.companyInitials}
                      </span>
                      <div className="min-w-0">
                        <div className="truncate text-xs font-bold text-[#0F2942] dark:text-white">
                          {viewer.viewerName}
                        </div>
                        <div className="truncate text-[11px] text-[#475569] dark:text-slate-300">
                          {viewer.viewerRole} · {viewer.company}
                        </div>
                        <div className="mt-1 flex flex-wrap items-center gap-2 text-[10px] text-[#64748B] dark:text-slate-400">
                          <span>{viewer.location}</span>
                          <span>·</span>
                          <span>{viewer.viewedAt}</span>
                        </div>
                      </div>
                    </div>
                    <span className="shrink-0 rounded-full bg-[#EFF6FF] px-2 py-0.5 text-[10px] font-semibold text-[#1D4ED8] dark:bg-blue-950/60 dark:text-blue-300">
                      {viewer.source}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Image 2 + Post Viewers & Analytics Section */}
          <div ref={postsSectionRef} className="mt-6 space-y-5">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
              <div>
                <h2 className="text-lg font-bold text-[#0F2942] dark:text-white">
                  Your posts &amp; viewer analytics
                </h2>
                <p className="text-xs text-[#64748B] dark:text-slate-400">
                  Every post you publish appears here with live impressions,
                  unique viewers, and detailed analytics.
                </p>
              </div>
              <div className="flex items-center gap-3 text-xs">
                <span className="rounded-lg border border-[#E2E8F0] bg-white px-3 py-1.5 font-semibold text-[#0F2942] dark:border-slate-800 dark:bg-slate-900 dark:text-white">
                  {totalPostImpressions.toLocaleString()} impressions
                </span>
                <span className="rounded-lg border border-[#E2E8F0] bg-white px-3 py-1.5 font-semibold text-[#0D7A6F] dark:border-slate-800 dark:bg-slate-900 dark:text-teal-400">
                  {totalUniquePostViewers.toLocaleString()} unique viewers
                </span>
                <Link
                  href="/candidate"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#0A66C2] hover:underline dark:text-blue-400"
                >
                  Open feed
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>

            {/* Post Reach Comparison Bar Chart */}
            {myPosts.length > 0 && (
              <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <BarChart2 className="h-4 w-4 text-[#0A66C2]" />
                    <h3 className="text-sm font-bold text-[#0F2942] dark:text-white">
                      Impressions &amp; viewers by post
                    </h3>
                  </div>
                  <span className="text-[11px] text-[#64748B] dark:text-slate-400">
                    Click any post bar or View analytics for full breakdown
                  </span>
                </div>

                <div className="mt-4 space-y-3">
                  {myPosts.map((post) => {
                    const impWidth = Math.max(
                      6,
                      Math.round((post.impressions / maxPostImpression) * 100)
                    );
                    const viewerWidth = Math.max(
                      4,
                      Math.round(
                        (post.analytics.uniqueViewers / maxPostImpression) * 100
                      )
                    );
                    return (
                      <button
                        key={post.id}
                        type="button"
                        onClick={() => setSelectedPostId(post.id)}
                        className="block w-full rounded-xl border border-[#F1F5F9] p-3 text-left transition-colors hover:border-[#CBD5E1] hover:bg-[#F8FAFC] dark:border-slate-800 dark:hover:bg-slate-800/60"
                      >
                        <div className="flex items-center justify-between gap-4 text-xs">
                          <span className="truncate font-semibold text-[#0F2942] dark:text-white">
                            {post.content || "Media post"}{" "}
                            <span className="font-normal text-[#64748B] dark:text-slate-400">
                              · {post.createdAt}
                            </span>
                          </span>
                          <span className="shrink-0 font-bold text-[#0A66C2] dark:text-blue-400">
                            {post.impressions.toLocaleString()} impressions ·{" "}
                            {post.analytics.uniqueViewers.toLocaleString()} viewers
                          </span>
                        </div>
                        <div className="mt-2 space-y-1">
                          <div className="h-2 w-full rounded-full bg-[#F1F5F9] dark:bg-slate-800">
                            <div
                              style={{ width: `${impWidth}%` }}
                              className="h-2 rounded-full bg-[#2563EB]"
                            />
                          </div>
                          <div className="h-1.5 w-full rounded-full bg-[#F1F5F9] dark:bg-slate-800">
                            <div
                              style={{ width: `${viewerWidth}%` }}
                              className="h-1.5 rounded-full bg-[#0D7A6F]"
                            />
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Posts Grid with Image 2 Impression Footer */}
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {myPosts.map((post) => (
                <article
                  key={post.id}
                  className="flex flex-col justify-between rounded-2xl border border-[#E2E8F0] bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
                >
                  <div>
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#0F2942] text-xs font-bold text-white dark:bg-[#0D7A6F]">
                          {post.authorInitials}
                        </div>
                        <div>
                          <div className="text-sm font-bold text-[#0F2942] dark:text-white">
                            {post.authorName}
                          </div>
                          <div className="text-xs text-[#64748B] dark:text-slate-400">
                            {post.createdAt}
                          </div>
                        </div>
                      </div>

                      <span className="inline-flex items-center gap-1 rounded-full bg-[#F1F5F9] px-2.5 py-1 text-[11px] font-semibold text-[#475569] dark:bg-slate-800 dark:text-slate-300">
                        <Eye className="h-3 w-3 text-[#0D7A6F]" />
                        {post.analytics.uniqueViewers.toLocaleString()} viewers
                      </span>
                    </div>

                    {post.content && (
                      <p className="mt-3 line-clamp-3 whitespace-pre-line text-sm leading-relaxed text-[#334155] dark:text-slate-200">
                        {post.content}
                      </p>
                    )}

                    {post.imageUrl && (
                      <div className="mt-3 overflow-hidden rounded-xl border border-[#E2E8F0] dark:border-slate-800">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={post.imageUrl}
                          alt="Post media"
                          className="max-h-44 w-full object-cover"
                        />
                      </div>
                    )}

                    {post.videoUrl && (
                      <div className="mt-3 overflow-hidden rounded-xl border border-[#E2E8F0] bg-black dark:border-slate-800">
                        <video
                          src={post.videoUrl}
                          controls
                          className="max-h-44 w-full"
                        />
                      </div>
                    )}
                  </div>

                  <div className="mt-4">
                    <div className="flex items-center gap-4 text-xs font-medium text-[#64748B] dark:text-slate-400">
                      <span className="inline-flex items-center gap-1">
                        <ThumbsUp className="h-3.5 w-3.5 text-[#0D7A6F]" />
                        {post.likes} reactions
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <MessageSquare className="h-3.5 w-3.5 text-[#2563EB]" />
                        {post.comments.length} comments
                      </span>
                    </div>

                    {/* Exact Image 2 Impression Footer */}
                    <PostImpressionBar
                      impressions={post.impressions}
                      onViewAnalytics={() => setSelectedPostId(post.id)}
                    />
                  </div>
                </article>
              ))}
            </div>
          </div>
        </>
      )}

      {/* Detailed Per-Post Viewer & Engagement Analytics Modal */}
      {selectedPost && (
        <PostAnalyticsModal
          post={selectedPost}
          onClose={() => setSelectedPostId(null)}
        />
      )}
    </CandidateShell>
  );
}
