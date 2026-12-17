"use client";

import React, { useState } from "react";
import { Check, HelpCircle } from "lucide-react";
import type { CandidateApplication } from "@/types/recruitment";

export function CompetitiveIntelligencePanel({
  application,
}: {
  application: CandidateApplication;
}) {
  const [showInfoTooltip, setShowInfoTooltip] = useState(false);
  const intel = application.competitiveIntelligence;

  const maxSeniority = Math.max(
    ...intel.seniorityLevels.map((s) => s.count),
    1
  );

  // SVG Circular ring math
  const radius = 26;
  const circumference = 2 * Math.PI * radius;
  const dashOffset =
    circumference - (intel.topPercentile / 100) * circumference;

  const renderSegmentedBar = (filled: number) => (
    <div className="mt-1.5 grid grid-cols-5 gap-1.5">
      {[1, 2, 3, 4, 5].map((segment) => (
        <span
          key={segment}
          className={`h-2 rounded-sm transition-colors ${
            segment <= filled
              ? "bg-[#0A66C2] dark:bg-blue-500"
              : "bg-[#E2E8F0] dark:bg-slate-700"
          }`}
        />
      ))}
    </div>
  );

  return (
    <section
      aria-label="Competitive intelligence about other applicants"
      className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-2xs sm:p-6 dark:border-slate-800 dark:bg-slate-900"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#F1F5F9] pb-4 dark:border-slate-800">
        <div>
          <h2 className="text-lg font-bold text-[#0F2942] sm:text-xl dark:text-white">
            Competitive intelligence about other applicants
          </h2>
          <p className="mt-0.5 text-xs text-[#64748B] dark:text-slate-400">
            Benchmark for{" "}
            <span className="font-semibold text-[#0F2942] dark:text-slate-200">
              {application.jobTitle}
            </span>{" "}
            at {application.company}
          </p>
        </div>
        <span className="rounded-full bg-[#EFF6FF] px-3 py-1 text-xs font-semibold text-[#0A66C2] dark:bg-blue-950/60 dark:text-blue-300">
          {intel.totalApplicants} applicants
        </span>
      </div>

      {/* 2x2 Grid matching Image 1 */}
      <div className="mt-6 grid grid-cols-1 gap-8 md:grid-cols-2">
        {/* 1. Top applicants */}
        <div>
          <h3 className="text-sm font-bold text-[#0F2942] dark:text-white">
            Top applicants
          </h3>

          <div className="mt-4 flex items-center gap-4">
            <div className="relative flex h-16 w-16 shrink-0 items-center justify-center">
              <svg className="h-16 w-16 -rotate-90" viewBox="0 0 64 64">
                <circle
                  cx="32"
                  cy="32"
                  r={radius}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="3.5"
                  className="text-[#E2E8F0] dark:text-slate-700"
                />
                <circle
                  cx="32"
                  cy="32"
                  r={radius}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="3.5"
                  strokeDasharray={circumference}
                  strokeDashoffset={dashOffset}
                  strokeLinecap="round"
                  className="text-[#8B8667] dark:text-amber-400"
                />
              </svg>
              <span className="absolute text-base font-medium text-[#334155] dark:text-slate-100">
                {intel.topPercentile}%
              </span>
            </div>

            <div className="relative text-sm leading-snug text-[#334155] dark:text-slate-300">
              <span>
                You&apos;re in the{" "}
                <strong className="font-bold text-[#0F2942] dark:text-white">
                  top {intel.topPercentile}% of {intel.totalApplicants}{" "}
                  applicants
                </strong>{" "}
                based on your profile
              </span>
              <button
                type="button"
                onClick={() => setShowInfoTooltip((v) => !v)}
                aria-label="How applicant ranking is calculated"
                className="ml-1.5 inline-flex align-middle text-[#64748B] hover:text-[#0F2942] dark:text-slate-400 dark:hover:text-white"
              >
                <HelpCircle className="h-4 w-4" />
              </button>
              {showInfoTooltip && (
                <div className="mt-2 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-2.5 text-xs text-[#475569] shadow-xs dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                  Calculated by comparing your experience, current role title,
                  and matched skills against all candidates who applied to this
                  posting.
                </div>
              )}
            </div>
          </div>

          <div className="mt-5">
            <div className="text-xs font-bold text-[#0F2942] dark:text-slate-200">
              Match based on your profile:
            </div>

            <div className="mt-3 space-y-3">
              <div>
                <div className="flex items-center justify-between text-xs text-[#475569] dark:text-slate-300">
                  <span>Past Experience</span>
                  <span className="font-medium text-[#64748B] dark:text-slate-400">
                    {intel.matchSegments.pastExperience}/5
                  </span>
                </div>
                {renderSegmentedBar(intel.matchSegments.pastExperience)}
              </div>

              <div>
                <div className="flex items-center justify-between text-xs text-[#475569] dark:text-slate-300">
                  <span>Current Role</span>
                  <span className="font-medium text-[#64748B] dark:text-slate-400">
                    {intel.matchSegments.currentRole}/5
                  </span>
                </div>
                {renderSegmentedBar(intel.matchSegments.currentRole)}
              </div>

              <div>
                <div className="flex items-center justify-between text-xs text-[#475569] dark:text-slate-300">
                  <span>Skills</span>
                  <span className="font-medium text-[#64748B] dark:text-slate-400">
                    {intel.matchSegments.skills}/5
                  </span>
                </div>
                {renderSegmentedBar(intel.matchSegments.skills)}
              </div>
            </div>
          </div>
        </div>

        {/* 2. Top skills */}
        <div>
          <h3 className="text-sm font-bold text-[#0F2942] dark:text-white">
            Top skills
          </h3>
          <p className="mt-3 text-sm text-[#475569] dark:text-slate-300">
            You have{" "}
            <strong className="font-bold text-[#0F2942] dark:text-white">
              {intel.matchedSkillsCount} out of {intel.totalTopSkillsCount} top
              skills
            </strong>{" "}
            among all other applicants
          </p>

          <div className="mt-4 flex flex-wrap gap-2">
            {intel.topSkills.map((skill) => (
              <span
                key={skill.name}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  skill.matched
                    ? "bg-[#EEF2F6] text-[#1E293B] dark:bg-slate-800 dark:text-slate-100"
                    : "border border-[#94A3B8] bg-white text-[#334155] dark:border-slate-600 dark:bg-slate-900 dark:text-slate-300"
                }`}
              >
                {skill.matched && (
                  <Check className="h-3 w-3 text-[#0A66C2] dark:text-blue-400" />
                )}
                {skill.name}
              </span>
            ))}
          </div>
          <p className="mt-3 text-[11px] text-[#64748B] dark:text-slate-400">
            Filled pills match your profile · Outlined pills are skills to
            highlight or add
          </p>
        </div>

        {/* 3. Seniority level */}
        <div className="border-t border-[#F1F5F9] pt-5 dark:border-slate-800">
          <h3 className="text-sm font-bold text-[#0F2942] dark:text-white">
            Seniority level
          </h3>
          <div className="mt-4 space-y-3.5">
            {intel.seniorityLevels.map((item) => {
              const widthPercent = Math.max(
                14,
                Math.round((item.count / maxSeniority) * 100)
              );
              return (
                <div key={item.label}>
                  <div className="text-xs font-medium text-[#475569] dark:text-slate-300">
                    {item.label}
                  </div>
                  <div className="mt-1.5 h-2 w-full rounded-full bg-[#F1F5F9] dark:bg-slate-800">
                    <div
                      className="h-2 rounded-full bg-[#0A66C2] transition-all dark:bg-blue-500"
                      style={{ width: `${widthPercent}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* 4. Education */}
        <div className="border-t border-[#F1F5F9] pt-5 dark:border-slate-800">
          <h3 className="text-sm font-bold text-[#0F2942] dark:text-white">
            Education
          </h3>
          <div className="mt-4 space-y-3">
            {intel.educationBreakdown.map((edu) => (
              <div
                key={edu.label}
                className="flex items-baseline gap-3 text-sm"
              >
                <span className="w-14 shrink-0 text-2xl font-light tracking-tight text-[#0A66C2] dark:text-blue-400">
                  {edu.percent}%
                </span>
                <span
                  className={`text-xs leading-relaxed sm:text-sm ${
                    edu.highlight
                      ? "font-medium text-[#0F2942] dark:text-slate-100"
                      : "text-[#475569] dark:text-slate-300"
                  }`}
                >
                  {edu.label}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
