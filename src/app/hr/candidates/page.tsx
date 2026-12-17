"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { HrShell } from "@/components/hr/HrShell";
import { HrSearchBar } from "@/components/hr/HrSearchBar";
import { AiMatchPill, StatusPill } from "@/components/Badges";
import {
  CandidateReviewModal,
  InvitationReadyModal,
  ScheduleInterviewModal,
} from "@/components/hr/HrModals";
import { useHrCandidates, useHrJobs } from "@/hooks/useRecruitmentQueries";
import type { HrCandidate } from "@/types/recruitment";

export default function HrCandidatesPage() {
  const { data: candidates = [] } = useHrCandidates();
  const { data: jobs = [] } = useHrJobs();
  const [search, setSearch] = useState("");
  const [locationFilter, setLocationFilter] = useState("");
  const [workModeFilter, setWorkModeFilter] = useState("All modes");
  const [jobFilter, setJobFilter] = useState("All jobs");
  const [stageFilter, setStageFilter] = useState("All stages");
  const [tab, setTab] = useState<"top" | "recent" | "review">("top");

  const [reviewCandidate, setReviewCandidate] = useState<HrCandidate | null>(null);
  const [scheduleCandidate, setScheduleCandidate] = useState<HrCandidate | null>(null);
  const [invitedCandidate, setInvitedCandidate] = useState<HrCandidate | null>(null);

  const query = search.trim().toLowerCase();
  const locQuery = locationFilter.trim().toLowerCase();
  const filtered = candidates.filter((c) => {
    const matchesText =
      !query ||
      `${c.name} ${c.role} ${c.skills.join(" ")} ${c.currentCompany ?? ""}`
        .toLowerCase()
        .includes(query);
    const matchesLoc =
      !locQuery ||
      `${c.location} ${c.workMode ?? ""} ${c.eligibilityNote}`
        .toLowerCase()
        .includes(locQuery);
    const matchesWorkMode =
      workModeFilter === "All modes" ||
      (c.workMode ?? "").toLowerCase() === workModeFilter.toLowerCase();
    const matchesJob = jobFilter === "All jobs" || c.role === jobFilter;
    const matchesStage = stageFilter === "All stages" || c.stage === stageFilter;
    return (
      matchesText &&
      matchesLoc &&
      matchesWorkMode &&
      matchesJob &&
      matchesStage
    );
  });

  const ordered =
    tab === "recent"
      ? [...filtered].reverse()
      : tab === "review"
      ? [...filtered].sort((a, b) => a.aiMatch - b.aiMatch)
      : filtered;

  const headingTitle =
    tab === "top"
      ? "Top AI matches"
      : tab === "recent"
      ? "Recent applicants"
      : "Candidates needing review";

  return (
    <HrShell searchValue={search} onSearchChange={setSearch}>
      <div>
        <h1 className="text-[28px] font-bold tracking-tight text-[#0F2942]">
          Candidates
        </h1>
        <p className="mt-0.5 text-[14px] text-[#64748B]">
          Find the right people for your next great team.
        </p>
      </div>

      {/* Indeed-style Search Bar + Filters */}
      <div className="mt-6 space-y-3">
        <HrSearchBar
          query={search}
          onQueryChange={setSearch}
          location={locationFilter}
          onLocationChange={setLocationFilter}
          queryPlaceholder="Candidate name, skills, role, or company"
          buttonLabel="Find candidates"
          candidates={candidates}
          jobs={jobs}
        />

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={workModeFilter}
            onChange={(e) => setWorkModeFilter(e.target.value)}
            className="rounded-xl border border-[#E2E8F0] bg-white px-3.5 py-2 text-xs font-medium text-[#0F2942] focus:outline-none"
          >
            <option value="All modes">All work modes</option>
            <option value="Remote">Remote</option>
            <option value="Hybrid">Hybrid</option>
            <option value="On-site">On-site</option>
          </select>
          <select
            value={jobFilter}
            onChange={(e) => setJobFilter(e.target.value)}
            className="rounded-xl border border-[#E2E8F0] bg-white px-3.5 py-2 text-xs font-medium text-[#0F2942] focus:outline-none"
          >
            <option value="All jobs">All jobs</option>
            <option value="Senior Product Designer">Senior Product Designer</option>
            <option value="Senior Frontend Engineer">Senior Frontend Engineer</option>
            <option value="Product Manager">Product Manager</option>
            <option value="Data Analyst">Data Analyst</option>
            <option value="Senior Backend Engineer">Senior Backend Engineer</option>
            <option value="Customer Success Manager">Customer Success Manager</option>
          </select>
          <select
            value={stageFilter}
            onChange={(e) => setStageFilter(e.target.value)}
            className="rounded-xl border border-[#E2E8F0] bg-white px-3.5 py-2 text-xs font-medium text-[#0F2942] focus:outline-none"
          >
            <option value="All stages">All stages</option>
            <option value="Applied">Applied</option>
            <option value="Screening">Screening</option>
            <option value="Shortlisted">Shortlisted</option>
            <option value="Interview">Interview</option>
          </select>
        </div>
      </div>

      {/* Table Card */}
      <div className="mt-6 rounded-xl border border-[#E2E8F0] bg-white">
        <div className="px-5 pt-5">
          <h2 className="text-base font-bold text-[#0F2942]">{headingTitle}</h2>
        </div>

        <div className="mt-3 flex gap-6 border-b border-[#E2E8F0] px-5">
          {[
            { key: "top", label: "Top AI Matches", count: 5 },
            { key: "recent", label: "Recent", count: 28 },
            { key: "review", label: "Needs Review", count: 12 },
          ].map((t) => {
            const active = tab === t.key;
            return (
              <button
                key={t.key}
                type="button"
                onClick={() => setTab(t.key as "top" | "recent" | "review")}
                className={`flex items-center gap-2 border-b-2 pb-3 text-[13px] font-semibold transition-colors ${
                  active
                    ? "border-[#0D7A6F] text-[#0D7A6F]"
                    : "border-transparent text-[#64748B] hover:text-[#0F2942]"
                }`}
              >
                {t.label}
                <span className="rounded bg-[#F1F5F9] px-1.5 py-0.5 text-[11px] text-[#475569]">
                  {t.count}
                </span>
              </button>
            );
          })}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-[11px] font-semibold tracking-wider text-[#64748B] uppercase">
                <th className="px-5 py-3">Candidate</th>
                <th className="px-4 py-3">AI match</th>
                <th className="px-4 py-3">Stage</th>
                <th className="px-5 py-3 text-right" />
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {ordered.map((c) => (
                <tr key={c.id} className="hover:bg-[#F8FAFC]/70">
                  <td className="px-5 py-4">
                    <Link
                      href={`/hr/candidates/${c.id}`}
                      className="text-sm font-bold text-[#0F2942] hover:text-[#0D7A6F] hover:underline"
                    >
                      {c.name}
                    </Link>
                    <div className="text-xs text-[#64748B]">
                      {c.role} · {c.location}
                      {c.workMode ? ` (${c.workMode})` : ""} · {c.experience}
                    </div>
                    <div className="mt-1.5 flex flex-wrap gap-1">
                      {c.skills.slice(0, 3).map((s) => (
                        <span
                          key={s}
                          className="rounded bg-[#F1F5F9] px-2 py-0.5 text-[11px] font-medium text-[#475569]"
                        >
                          {s}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="px-4 py-4">
                    <AiMatchPill score={c.aiMatch} />
                  </td>
                  <td className="px-4 py-4">
                    <StatusPill label={c.stage} />
                  </td>
                  <td className="px-5 py-4 text-right">
                    <div className="inline-flex items-center gap-3">
                      <Link
                        href={`/hr/candidates/${c.id}`}
                        className="text-xs font-medium text-[#64748B] hover:text-[#0F2942] hover:underline"
                      >
                        View profile
                      </Link>
                      <button
                        type="button"
                        onClick={() => setReviewCandidate(c)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#0D7A6F] hover:underline"
                      >
                        Review <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex items-center justify-between border-t border-[#E2E8F0] px-5 py-3 text-xs text-[#64748B]">
          <span>
            Showing {ordered.length} of 5 top AI matches · 1,284 total
            candidates
          </span>
          <span>Page 1 of 1</span>
        </div>
      </div>

      <p className="mt-4 text-xs text-[#64748B]">
        ✧ AI matches are based on the requirements of your active roles.
      </p>

      <CandidateReviewModal
        candidate={reviewCandidate}
        open={Boolean(reviewCandidate)}
        onClose={() => setReviewCandidate(null)}
        onScheduleInterview={(c) => {
          setReviewCandidate(null);
          setScheduleCandidate(c);
        }}
      />
      <ScheduleInterviewModal
        candidate={scheduleCandidate}
        open={Boolean(scheduleCandidate)}
        onClose={() => setScheduleCandidate(null)}
        onPreviewInvitation={(c) => {
          setScheduleCandidate(null);
          setInvitedCandidate(c);
        }}
      />
      <InvitationReadyModal
        candidate={invitedCandidate}
        open={Boolean(invitedCandidate)}
        onClose={() => setInvitedCandidate(null)}
      />
    </HrShell>
  );
}
