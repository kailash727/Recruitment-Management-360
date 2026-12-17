"use client";

import React, { useState } from "react";
import { HrShell } from "@/components/hr/HrShell";
import { HrAnalyticsOperations } from "@/components/hr/HrAnalyticsOperations";

const SOURCES = [
  { name: "Careers site", count: 474, pct: 37 },
  { name: "LinkedIn", count: 310, pct: 24 },
  { name: "Employee referrals", count: 218, pct: 17 },
  { name: "Job boards", count: 167, pct: 13 },
  { name: "Other", count: 115, pct: 9 },
];

const STAGE_DIST = [
  { label: "Applied", count: 742, pct: 58 },
  { label: "Under review", count: 298, pct: 23 },
  { label: "Shortlisted", count: 142, pct: 11 },
  { label: "Interview", count: 64, pct: 5 },
  { label: "Selected", count: 12, pct: 2 },
  { label: "Offer sent", count: 8, pct: 1 },
  { label: "Hired", count: 18, pct: 2 },
];

export default function HrAnalyticsPage() {
  const [period, setPeriod] = useState("Jun 1–30, 2026");

  return (
    <HrShell>
      <div className="text-[11px] font-semibold tracking-wider text-[#0D7A6F] uppercase">
        RECRUITMENT / ANALYTICS
      </div>
      <div className="mt-1 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-[28px] font-bold tracking-tight text-[#0F2942]">
            Recruitment analytics
          </h1>
          <p className="mt-0.5 text-[14px] text-[#64748B]">
            Measure application volume, hiring efficiency, and where candidates
            find your roles.
          </p>
        </div>

        <select
          value={period}
          onChange={(e) => setPeriod(e.target.value)}
          className="self-start rounded-lg border border-[#E2E8F0] bg-white px-4 py-2 text-xs font-semibold text-[#0F2942] focus:outline-none sm:self-auto"
        >
          <option value="Jun 1–30, 2026">Jun 1–30, 2026</option>
          <option value="May 1–31, 2026">May 1–31, 2026</option>
        </select>
      </div>

      {/* KPI Row */}
      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-5">
          <div className="text-[13px] text-[#64748B]">Total applications</div>
          <div className="mt-2 text-[28px] font-bold text-[#0F2942]">1,284</div>
          <div className="mt-2 text-xs text-[#64748B]">
            Across all active roles
          </div>
        </div>
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-5">
          <div className="text-[13px] text-[#64748B]">
            Application conversion rate
          </div>
          <div className="mt-2 text-[28px] font-bold text-[#0F2942]">1.4%</div>
          <div className="mt-2 text-xs text-[#64748B]">
            18 hires ÷ 1,284 applications
          </div>
        </div>
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-5">
          <div className="text-[13px] text-[#64748B]">Time to hire</div>
          <div className="mt-2 text-[28px] font-bold text-[#0F2942]">
            25 days
          </div>
          <div className="mt-2 text-xs text-[#64748B]">
            Average from application to acceptance
          </div>
        </div>
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-5">
          <div className="text-[13px] text-[#64748B]">Cost per hire</div>
          <div className="mt-2 text-[28px] font-bold text-[#0F2942]">
            $4,280
          </div>
          <div className="mt-2 text-xs text-[#64748B]">
            Average recruiting spend per hire
          </div>
        </div>
      </div>

      {/* Middle Charts */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-5 lg:col-span-2">
          <div className="flex items-start justify-between">
            <div>
              <h2 className="text-base font-bold text-[#0F2942]">
                Applications over time
              </h2>
              <p className="mt-0.5 text-xs text-[#64748B]">
                Applications by week of submission
              </p>
            </div>
            <span className="rounded-md bg-[#E6F4F1] px-2.5 py-1 text-[11px] font-semibold text-[#0D7A6F] uppercase">
              JUNE 2026
            </span>
          </div>

          <div className="mt-5">
            <svg viewBox="0 0 560 180" className="w-full overflow-visible">
              <defs>
                <linearGradient id="appsArea" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#0D7A6F" stopOpacity="0.16" />
                  <stop offset="100%" stopColor="#0D7A6F" stopOpacity="0" />
                </linearGradient>
              </defs>
              {[0, 40, 80, 120, 160].map((y) => (
                <line
                  key={y}
                  x1="0"
                  y1={y}
                  x2="560"
                  y2={y}
                  stroke="#F1F5F9"
                  strokeWidth="1"
                />
              ))}
              <path
                d="M20 96 L150 56 L280 28 L410 46 L540 96 L540 160 L20 160 Z"
                fill="url(#appsArea)"
              />
              <path
                d="M20 96 L150 56 L280 28 L410 46 L540 96"
                fill="none"
                stroke="#0D7A6F"
                strokeWidth="2.5"
              />
              {[
                [20, 96],
                [150, 56],
                [280, 28],
                [410, 46],
                [540, 96],
              ].map(([cx, cy]) => (
                <circle
                  key={cx}
                  cx={cx}
                  cy={cy}
                  r="4"
                  fill="#FFFFFF"
                  stroke="#0D7A6F"
                  strokeWidth="2.5"
                />
              ))}
            </svg>
            <div className="mt-2 flex justify-between text-xs text-[#64748B]">
              <span>Jun 1–7</span>
              <span>Jun 8–14</span>
              <span>Jun 15–21</span>
              <span>Jun 22–28</span>
              <span>Jun 29–30</span>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-[#E2E8F0] bg-white p-5">
          <h2 className="text-base font-bold text-[#0F2942]">
            Sources of applications
          </h2>
          <p className="mt-0.5 text-xs text-[#64748B]">
            Share of total applications
          </p>

          <div className="mt-5 space-y-4">
            {SOURCES.map((src) => (
              <div key={src.name}>
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-[#0F2942]">
                    {src.name}
                  </span>
                  <span className="text-[#64748B]">
                    {src.count} · {src.pct}%
                  </span>
                </div>
                <div className="mt-1.5 h-2 w-full rounded-full bg-[#F1F5F9]">
                  <div
                    style={{ width: `${src.pct * 2}%` }}
                    className="h-2 rounded-full bg-[#0D7A6F]"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Stage Distribution */}
      <div className="mt-6 rounded-xl border border-[#E2E8F0] bg-white p-5">
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-base font-bold text-[#0F2942]">
              Recruitment stage distribution
            </h2>
            <p className="mt-0.5 text-xs text-[#64748B]">
              Current stage for each application in the selected period
            </p>
          </div>
          <span className="rounded-md bg-[#E6F4F1] px-2.5 py-1 text-[11px] font-semibold text-[#0D7A6F] uppercase">
            1,284 APPLICATIONS
          </span>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-7">
          {STAGE_DIST.map((st) => (
            <div key={st.label}>
              <div className="text-xs text-[#64748B]">{st.label}</div>
              <div className="mt-1 text-lg font-bold text-[#0F2942]">
                {st.count}
              </div>
              <div className="mt-2 h-1.5 w-full rounded-full bg-[#F1F5F9]">
                <div
                  style={{ width: `${Math.max(st.pct, 8)}%` }}
                  className="h-1.5 rounded-full bg-[#0D7A6F]"
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      <HrAnalyticsOperations />

      <p className="mt-4 text-xs text-[#64748B]">
        Sample reporting data · Application conversion is measured from
        application to hire.
      </p>
    </HrShell>
  );
}
