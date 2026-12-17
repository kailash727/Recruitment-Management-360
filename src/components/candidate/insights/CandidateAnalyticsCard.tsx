"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, BarChart2, Eye, Search, Users } from "lucide-react";

export function CandidateAnalyticsCard({
  profileViews,
  postImpressions,
  searchAppearances,
  onSelectMetric,
  showAllHref,
  onShowAll,
  showAllExpanded = false,
}: {
  profileViews: number;
  postImpressions: number;
  searchAppearances: number;
  onSelectMetric?: (metric: "profile" | "posts" | "search") => void;
  showAllHref?: string;
  onShowAll?: () => void;
  showAllExpanded?: boolean;
}) {
  const metrics = [
    {
      key: "profile" as const,
      icon: Users,
      title: `${profileViews.toLocaleString()} profile views`,
      description: "Discover who's viewed your profile.",
      sublabel: null,
    },
    {
      key: "posts" as const,
      icon: BarChart2,
      title: `${postImpressions.toLocaleString()} post impressions`,
      description: "Check out who's engaging with your posts.",
      sublabel: "Past 7 days",
    },
    {
      key: "search" as const,
      icon: Search,
      title: `${searchAppearances.toLocaleString()} search appearances`,
      description: "See how often you appear in search results.",
      sublabel: null,
    },
  ];

  return (
    <section className="overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white shadow-2xs dark:border-slate-800 dark:bg-slate-900">
      <div className="p-5 sm:p-6">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold tracking-tight text-[#0F2942] dark:text-white">
              Analytics
            </h2>
            <div className="mt-1 flex items-center gap-1.5 text-xs font-medium text-[#64748B] dark:text-slate-400">
              <Eye className="h-3.5 w-3.5" />
              <span>Private to you</span>
            </div>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-3">
          {metrics.map((item) => {
            const Icon = item.icon;
            const content = (
              <div className="flex items-start gap-3">
                <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-[#E2E8F0] bg-[#F8FAFC] text-[#475569] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                  <Icon className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <div className="text-[15px] font-bold text-[#0F2942] dark:text-white">
                    {item.title}
                  </div>
                  <p className="mt-0.5 text-xs leading-relaxed text-[#475569] dark:text-slate-300">
                    {item.description}
                  </p>
                  {item.sublabel && (
                    <div className="mt-1 text-[11px] font-medium text-[#64748B] dark:text-slate-400">
                      {item.sublabel}
                    </div>
                  )}
                </div>
              </div>
            );

            if (onSelectMetric) {
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => onSelectMetric(item.key)}
                  className="rounded-xl p-2 text-left transition-colors hover:bg-[#F8FAFC] dark:hover:bg-slate-800/70"
                >
                  {content}
                </button>
              );
            }

            return (
              <div key={item.key} className="p-1">
                {content}
              </div>
            );
          })}
        </div>
      </div>

      {showAllHref ? (
        <Link
          href={showAllHref}
          className="flex w-full items-center justify-center gap-1.5 border-t border-[#E2E8F0] px-4 py-3 text-sm font-semibold text-[#334155] transition-colors hover:bg-[#F8FAFC] hover:text-[#0F2942] dark:border-slate-800 dark:text-slate-200 dark:hover:bg-slate-800 dark:hover:text-white"
        >
          <span>Show all</span>
          <ArrowRight className="h-4 w-4" />
        </Link>
      ) : (
        <button
          type="button"
          onClick={onShowAll}
          className="flex w-full items-center justify-center gap-1.5 border-t border-[#E2E8F0] px-4 py-3 text-sm font-semibold text-[#334155] transition-colors hover:bg-[#F8FAFC] hover:text-[#0F2942] dark:border-slate-800 dark:text-slate-200 dark:hover:bg-slate-800 dark:hover:text-white"
        >
          <span>{showAllExpanded ? "Show summary" : "Show all"}</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      )}
    </section>
  );
}
