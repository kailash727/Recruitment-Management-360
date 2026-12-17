"use client";

import React from "react";
import Link from "next/link";
import { ArrowUpRight, Eye, FileDown, Search, Sparkles } from "lucide-react";
import { CandidateAnalyticsCard } from "@/components/candidate/insights/CandidateAnalyticsCard";
import {
  useCandidatePosts,
  useCandidateProfileAnalytics,
} from "@/hooks/useRecruitmentQueries";
import { normalizePostAnalytics } from "@/lib/postAnalytics";
import { computeProfileCompletion } from "@/lib/resumeAnalyzer";
import type { CandidateProfile } from "@/types/recruitment";

export function ProfileActivityInsights({
  profile,
  onSwitchToEdit,
}: {
  profile: CandidateProfile;
  onSwitchToEdit: () => void;
}) {
  const { percent } = computeProfileCompletion(profile);
  const atsScore = profile.resume?.analyzed.atsScore ?? 0;
  const { data: posts = [] } = useCandidatePosts();
  const { data: profileAnalytics } = useCandidateProfileAnalytics();

  const totalPostImpressions = posts
    .filter((p) => p.authorName === profile.name)
    .reduce((sum, p) => sum + normalizePostAnalytics(p).impressions, 0);

  return (
    <div className="mt-6 space-y-5">
      <CandidateAnalyticsCard
        profileViews={profileAnalytics?.profileViews ?? 81}
        postImpressions={totalPostImpressions}
        searchAppearances={profileAnalytics?.searchAppearances ?? 64}
        showAllHref="/candidate/insights"
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between text-xs text-[#64748B] dark:text-slate-400">
            <span>Profile views (7d)</span>
            <Eye className="h-4 w-4 text-[#0D7A6F]" />
          </div>
          <div className="mt-2 text-2xl font-bold text-[#0F2942] dark:text-white">
            {profileAnalytics?.profileViews ?? 81}
          </div>
          <div className="mt-1 text-xs font-semibold text-[#0D7A6F] dark:text-teal-400">
            {profileAnalytics?.profileViewsDelta ?? "+22% vs last 7 days"}
          </div>
        </div>

        <div className="rounded-xl border border-[#E2E8F0] bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between text-xs text-[#64748B] dark:text-slate-400">
            <span>Search appearances</span>
            <Search className="h-4 w-4 text-[#2563EB]" />
          </div>
          <div className="mt-2 text-2xl font-bold text-[#0F2942] dark:text-white">
            {profileAnalytics?.searchAppearances ?? 64}
          </div>
          <div className="mt-1 text-xs text-[#64748B] dark:text-slate-400">
            Across {profile.skills.length} key skills
          </div>
        </div>

        <div className="rounded-xl border border-[#E2E8F0] bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between text-xs text-[#64748B] dark:text-slate-400">
            <span>Recruiter actions</span>
            <FileDown className="h-4 w-4 text-[#0D7A6F]" />
          </div>
          <div className="mt-2 text-2xl font-bold text-[#0F2942] dark:text-white">
            12
          </div>
          <div className="mt-1 text-xs text-[#64748B] dark:text-slate-400">
            Resume downloads &amp; shortlists
          </div>
        </div>

        <div className="rounded-xl border border-[#E2E8F0] bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between text-xs text-[#64748B] dark:text-slate-400">
            <span>Resume ATS score</span>
            <Sparkles className="h-4 w-4 text-amber-500" />
          </div>
          <div className="mt-2 text-2xl font-bold text-[#0F2942] dark:text-white">
            {profile.resume ? `${atsScore}%` : "Not uploaded"}
          </div>
          <div className="mt-1 text-xs text-[#64748B] dark:text-slate-400">
            Profile completeness: {percent}%
          </div>
        </div>
      </div>

      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-[#E2E8F0] bg-white p-5 sm:flex-row sm:items-center dark:border-slate-800 dark:bg-slate-900">
        <div>
          <h3 className="text-base font-bold text-[#0F2942] dark:text-white">
            {profile.resume
              ? "Resume analysis active for job matching"
              : "Upload your resume to unlock % job matching"}
          </h3>
          <p className="mt-1 text-xs text-[#64748B] dark:text-slate-400">
            {profile.resume
              ? `Using "${profile.resume.fileName}" (${profile.resume.analyzed.detectedSkills.length} detected skills) to rank and filter jobs.`
              : "Upload your resume in View & Edit → Resume to automatically filter open roles by match percentage."}
          </p>
        </div>
        {profile.resume ? (
          <Link
            href="/candidate/jobs?minMatch=70"
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1D4ED8]"
          >
            Browse 70%+ matched jobs
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        ) : (
          <button
            type="button"
            onClick={onSwitchToEdit}
            className="rounded-lg bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1D4ED8]"
          >
            Go to Resume upload
          </button>
        )}
      </div>
    </div>
  );
}
