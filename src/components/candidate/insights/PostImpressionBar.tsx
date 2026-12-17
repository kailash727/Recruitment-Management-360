"use client";

import React from "react";
import { BarChart2 } from "lucide-react";

export function PostImpressionBar({
  impressions,
  onViewAnalytics,
}: {
  impressions: number;
  onViewAnalytics: () => void;
}) {
  return (
    <div className="mt-3 flex items-center justify-between gap-3 rounded-xl border border-[#E2E8F0] bg-[#FAFBFD] px-3.5 py-2.5 dark:border-slate-800 dark:bg-slate-800/60">
      <div className="flex items-center gap-2 text-[13px] font-medium text-[#0F2942] dark:text-slate-100">
        <span className="flex h-5 w-5 items-center justify-center rounded border border-[#CBD5E1] bg-white text-[#475569] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300">
          <BarChart2 className="h-3.5 w-3.5" />
        </span>
        <span>{impressions.toLocaleString()} impressions</span>
      </div>

      <button
        type="button"
        onClick={onViewAnalytics}
        className="text-[13px] font-semibold text-[#0A66C2] transition-colors hover:underline dark:text-blue-400"
      >
        View analytics
      </button>
    </div>
  );
}
