"use client";

import React from "react";
import {
  BarChart2,
  Bookmark,
  Building2,
  Eye,
  MapPin,
  MessageSquare,
  Repeat2,
  ThumbsUp,
  UserCheck,
  Users,
  X,
} from "lucide-react";
import { Modal } from "@/components/Modal";
import { normalizePostAnalytics } from "@/lib/postAnalytics";
import type { CandidatePost } from "@/types/recruitment";

export function PostAnalyticsModal({
  post,
  onClose,
}: {
  post: CandidatePost | null;
  onClose: () => void;
}) {
  if (!post) return null;

  const normalized = normalizePostAnalytics(post);
  const { impressions, analytics } = normalized;
  const totalEngagements =
    normalized.likes + normalized.comments.length + analytics.reposts + analytics.saves;
  const engagementRate =
    impressions > 0 ? ((totalEngagements / impressions) * 100).toFixed(1) : "0.0";

  const trend = analytics.impressionsTrend;
  const maxImp = Math.max(1, ...trend.map((t) => t.impressions));

  return (
    <Modal open={Boolean(post)} onClose={onClose} maxWidth="max-w-[700px]">
      <div className="max-h-[82vh] overflow-y-auto pr-1">
        <div className="flex items-start justify-between gap-4 border-b border-[#E2E8F0] pb-4 dark:border-slate-800">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold tracking-wide text-[#0D7A6F] uppercase dark:text-teal-400">
              <BarChart2 className="h-3.5 w-3.5" />
              Post analytics
            </div>
            <h2 className="mt-1 text-xl font-bold text-[#0F2942] dark:text-white">
              Viewer &amp; engagement performance
            </h2>
            <p className="mt-0.5 text-xs text-[#64748B] dark:text-slate-400">
              Posted {normalized.createdAt} by {normalized.authorName}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-[#64748B] hover:bg-[#F1F5F9] dark:text-slate-400 dark:hover:bg-slate-800"
            aria-label="Close analytics"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Post snippet */}
        <div className="mt-4 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 dark:border-slate-800 dark:bg-slate-800/70">
          <p className="line-clamp-2 text-xs leading-relaxed text-[#334155] dark:text-slate-200">
            {normalized.content || "Media post"}
          </p>
        </div>

        {/* Discovery & Reach KPIs */}
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-xl border border-[#E2E8F0] bg-white p-3.5 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between text-[11px] font-medium text-[#64748B] dark:text-slate-400">
              <span>Impressions</span>
              <Eye className="h-3.5 w-3.5 text-[#2563EB]" />
            </div>
            <div className="mt-1.5 text-xl font-bold text-[#0F2942] dark:text-white">
              {impressions.toLocaleString()}
            </div>
          </div>

          <div className="rounded-xl border border-[#E2E8F0] bg-white p-3.5 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between text-[11px] font-medium text-[#64748B] dark:text-slate-400">
              <span>Unique viewers</span>
              <Users className="h-3.5 w-3.5 text-[#0D7A6F]" />
            </div>
            <div className="mt-1.5 text-xl font-bold text-[#0F2942] dark:text-white">
              {analytics.uniqueViewers.toLocaleString()}
            </div>
          </div>

          <div className="rounded-xl border border-[#E2E8F0] bg-white p-3.5 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between text-[11px] font-medium text-[#64748B] dark:text-slate-400">
              <span>Profile visits</span>
              <UserCheck className="h-3.5 w-3.5 text-[#0A66C2]" />
            </div>
            <div className="mt-1.5 text-xl font-bold text-[#0F2942] dark:text-white">
              {analytics.profileVisitsFromPost}
            </div>
          </div>

          <div className="rounded-xl border border-[#E2E8F0] bg-white p-3.5 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between text-[11px] font-medium text-[#64748B] dark:text-slate-400">
              <span>Engagement rate</span>
              <BarChart2 className="h-3.5 w-3.5 text-amber-500" />
            </div>
            <div className="mt-1.5 text-xl font-bold text-[#0F2942] dark:text-white">
              {engagementRate}%
            </div>
          </div>
        </div>

        {/* Impressions & Viewers Trend Chart */}
        <div className="mt-5 rounded-xl border border-[#E2E8F0] bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-[#0F2942] dark:text-white">
                Impressions &amp; viewers over time
              </h3>
              <p className="text-[11px] text-[#64748B] dark:text-slate-400">
                Daily reach and unique viewers seeing this post
              </p>
            </div>
            <div className="flex items-center gap-3 text-[11px] font-medium">
              <span className="flex items-center gap-1.5 text-[#0A66C2] dark:text-blue-400">
                <span className="h-2.5 w-2.5 rounded-xs bg-[#2563EB]" />
                Impressions
              </span>
              <span className="flex items-center gap-1.5 text-[#0D7A6F] dark:text-teal-400">
                <span className="h-2.5 w-2.5 rounded-xs bg-[#0D7A6F]" />
                Viewers
              </span>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-7 items-end gap-2 pt-2">
            {trend.map((pt) => {
              const impH = Math.max(12, Math.round((pt.impressions / maxImp) * 96));
              const viewH = Math.max(8, Math.round((pt.viewers / maxImp) * 96));
              return (
                <div key={pt.label} className="flex flex-col items-center gap-1.5">
                  <div className="text-[10px] font-semibold text-[#64748B] dark:text-slate-400">
                    {pt.impressions}
                  </div>
                  <div className="flex h-24 items-end gap-1">
                    <div
                      style={{ height: `${impH}px` }}
                      title={`${pt.impressions} impressions`}
                      className="w-3 rounded-t bg-[#2563EB] transition-all"
                    />
                    <div
                      style={{ height: `${viewH}px` }}
                      title={`${pt.viewers} unique viewers`}
                      className="w-3 rounded-t bg-[#0D7A6F] transition-all"
                    />
                  </div>
                  <div className="text-[10px] font-medium text-[#64748B] dark:text-slate-400">
                    {pt.label}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Social Engagement Breakdown */}
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="flex items-center gap-2.5 rounded-xl border border-[#E2E8F0] px-3.5 py-2.5 dark:border-slate-800">
            <ThumbsUp className="h-4 w-4 text-[#0D7A6F]" />
            <div>
              <div className="text-sm font-bold text-[#0F2942] dark:text-white">
                {normalized.likes}
              </div>
              <div className="text-[11px] text-[#64748B] dark:text-slate-400">
                Reactions
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2.5 rounded-xl border border-[#E2E8F0] px-3.5 py-2.5 dark:border-slate-800">
            <MessageSquare className="h-4 w-4 text-[#2563EB]" />
            <div>
              <div className="text-sm font-bold text-[#0F2942] dark:text-white">
                {normalized.comments.length}
              </div>
              <div className="text-[11px] text-[#64748B] dark:text-slate-400">
                Comments
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2.5 rounded-xl border border-[#E2E8F0] px-3.5 py-2.5 dark:border-slate-800">
            <Repeat2 className="h-4 w-4 text-purple-600" />
            <div>
              <div className="text-sm font-bold text-[#0F2942] dark:text-white">
                {analytics.reposts}
              </div>
              <div className="text-[11px] text-[#64748B] dark:text-slate-400">
                Reposts
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2.5 rounded-xl border border-[#E2E8F0] px-3.5 py-2.5 dark:border-slate-800">
            <Bookmark className="h-4 w-4 text-amber-500" />
            <div>
              <div className="text-sm font-bold text-[#0F2942] dark:text-white">
                {analytics.saves}
              </div>
              <div className="text-[11px] text-[#64748B] dark:text-slate-400">
                Saves
              </div>
            </div>
          </div>
        </div>

        {/* Viewer Demographics */}
        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="rounded-xl border border-[#E2E8F0] p-3.5 dark:border-slate-800">
            <div className="flex items-center gap-1.5 text-xs font-bold text-[#0F2942] dark:text-white">
              <Users className="h-3.5 w-3.5 text-[#0D7A6F]" />
              Top viewer roles
            </div>
            <div className="mt-3 space-y-2.5">
              {analytics.topRoles.map((item) => (
                <div key={item.role}>
                  <div className="flex justify-between text-[11px]">
                    <span className="truncate font-medium text-[#334155] dark:text-slate-200">
                      {item.role}
                    </span>
                    <span className="font-semibold text-[#0F2942] dark:text-white">
                      {item.percent}%
                    </span>
                  </div>
                  <div className="mt-1 h-1.5 rounded-full bg-[#F1F5F9] dark:bg-slate-800">
                    <div
                      style={{ width: `${item.percent}%` }}
                      className="h-1.5 rounded-full bg-[#0D7A6F]"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-[#E2E8F0] p-3.5 dark:border-slate-800">
            <div className="flex items-center gap-1.5 text-xs font-bold text-[#0F2942] dark:text-white">
              <Building2 className="h-3.5 w-3.5 text-[#2563EB]" />
              Top companies
            </div>
            <div className="mt-3 space-y-2.5">
              {analytics.topCompanies.map((item) => (
                <div
                  key={item.company}
                  className="flex items-center justify-between text-[11px]"
                >
                  <span className="truncate font-medium text-[#334155] dark:text-slate-200">
                    {item.company}
                  </span>
                  <span className="rounded-full bg-[#EFF6FF] px-2 py-0.5 font-semibold text-[#1D4ED8] dark:bg-blue-950/60 dark:text-blue-300">
                    {item.count} viewers
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-[#E2E8F0] p-3.5 dark:border-slate-800">
            <div className="flex items-center gap-1.5 text-xs font-bold text-[#0F2942] dark:text-white">
              <MapPin className="h-3.5 w-3.5 text-[#0A66C2]" />
              Top locations
            </div>
            <div className="mt-3 space-y-2.5">
              {analytics.topLocations.map((item) => (
                <div key={item.location}>
                  <div className="flex justify-between text-[11px]">
                    <span className="truncate font-medium text-[#334155] dark:text-slate-200">
                      {item.location}
                    </span>
                    <span className="font-semibold text-[#0F2942] dark:text-white">
                      {item.percent}%
                    </span>
                  </div>
                  <div className="mt-1 h-1.5 rounded-full bg-[#F1F5F9] dark:bg-slate-800">
                    <div
                      style={{ width: `${item.percent}%` }}
                      className="h-1.5 rounded-full bg-[#2563EB]"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-5 flex justify-end border-t border-[#E2E8F0] pt-4 dark:border-slate-800">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-[#0D7A6F] px-5 py-2 text-xs font-semibold text-white hover:bg-[#0A635A]"
          >
            Done
          </button>
        </div>
      </div>
    </Modal>
  );
}
