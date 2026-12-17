"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Briefcase,
  Calendar,
  ChevronRight,
  FileText,
  Sparkles,
  Users,
} from "lucide-react";
import { HrShell } from "@/components/hr/HrShell";
import { HrTalentDiscovery } from "@/components/hr/HrTalentDiscovery";
import { AiMatchPill, StatusPill } from "@/components/Badges";
import {
  CandidateReviewModal,
  HiringCopilotModal,
  InvitationReadyModal,
  ReportingPeriodModal,
  RescheduleInterviewModal,
  ReviewOfferModal,
  OfferReadyApprovalModal,
  ScheduleInterviewModal,
  VideoMeetingModal,
  NewTimePreviewModal,
} from "@/components/hr/HrModals";
import {
  useHrCandidates,
  useHrInterviews,
  useHrJobs,
  useHrOffers,
  useHrOverview,
} from "@/hooks/useRecruitmentQueries";
import type { HrCandidate, HrInterview, HrOffer } from "@/types/recruitment";

export default function HrOverviewPage() {
  const { data: overview } = useHrOverview();
  const { data: candidates = [] } = useHrCandidates();
  const { data: jobs = [] } = useHrJobs();
  const { data: interviews = [] } = useHrInterviews();
  const { data: offers = [] } = useHrOffers();

  const [search, setSearch] = useState("");
  const [candidateTab, setCandidateTab] = useState<"top" | "recent" | "review">("top");
  const [periodOpen, setPeriodOpen] = useState(false);
  const [selectedPeriod, setSelectedPeriod] = useState("Jun 1 – 30, 2026");

  const [reviewCandidate, setReviewCandidate] = useState<HrCandidate | null>(null);
  const [scheduleCandidate, setScheduleCandidate] = useState<HrCandidate | null>(null);
  const [invitedCandidate, setInvitedCandidate] = useState<HrCandidate | null>(null);

  const [copilotOpen, setCopilotOpen] = useState(false);

  const [meetingInterview, setMeetingInterview] = useState<HrInterview | null>(null);
  const [rescheduleInterview, setRescheduleInterview] = useState<HrInterview | null>(null);
  const [newTimeInterview, setNewTimeInterview] = useState<HrInterview | null>(null);

  const [reviewOffer, setReviewOffer] = useState<HrOffer | null>(null);
  const [approvedOffer, setApprovedOffer] = useState<HrOffer | null>(null);

  const filteredCandidates = candidates
    .filter((c) => {
      const matchesSearch = `${c.name} ${c.role} ${c.skills.join(" ")} ${c.location}`
        .toLowerCase()
        .includes(search.toLowerCase());
      if (!matchesSearch) return false;
      if (search.trim()) return true;
      if (candidateTab === "top") return c.bucket === "top";
      return true;
    })
    .sort((a, b) => {
      if (candidateTab === "review") return a.aiMatch - b.aiMatch;
      return 0;
    });

  const upcomingThree = interviews.filter((i) =>
    ["10:30 AM", "1:00 PM", "3:30 PM"].includes(i.time)
  );
  const attentionOffers = offers.slice(0, 2);

  return (
    <HrShell searchValue={search} onSearchChange={setSearch}>
      {/* Page Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-[28px] font-bold tracking-tight text-[#0F2942]">
            Hiring overview
          </h1>
          <p className="mt-0.5 text-[14px] text-[#64748B]">
            Your hiring priorities, all in one place.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setPeriodOpen(true)}
            className="inline-flex items-center gap-2 rounded-lg border border-[#E2E8F0] bg-white px-4 py-2 text-[13.5px] font-medium text-[#0F2942] hover:bg-[#F8FAFC]"
          >
            <Calendar className="h-4 w-4 text-[#64748B]" />
            {selectedPeriod}
          </button>
        </div>
      </div>

      {/* Indeed / Naukri / LinkedIn style HR Talent & Job Search */}
      <HrTalentDiscovery
        candidates={candidates}
        jobs={jobs}
        searchQuery={search}
        onSearchQueryChange={setSearch}
        onReviewCandidate={(c) => setReviewCandidate(c)}
        onScheduleCandidate={(c) => setScheduleCandidate(c)}
      />

      {/* KPI Row */}
      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Link
          href="/hr/jobs"
          className="group rounded-xl border border-[#E2E8F0] bg-white p-5 transition-colors hover:border-[#CBD5E1]"
        >
          <div className="flex items-center justify-between text-[13px] text-[#64748B]">
            <span>Active jobs</span>
            <Briefcase className="h-4 w-4 text-[#94A3B8]" />
          </div>
          <div className="mt-2 flex items-center justify-between">
            <span className="text-[28px] font-bold text-[#0F2942]">
              {jobs.filter(
                (j) =>
                  !["Draft", "Closed", "Cancelled"].includes(j.hiringStatus)
              ).length || (overview?.kpis.activeJobs ?? 24)}
            </span>
            <ChevronRight className="h-4 w-4 text-[#94A3B8] group-hover:text-[#0F2942]" />
          </div>
          <div className="mt-2 text-xs text-[#64748B]">
            <span className="font-semibold text-[#0D7A6F]">+4</span> vs. last
            month
          </div>
        </Link>

        <Link
          href="/hr/candidates"
          className="group rounded-xl border border-[#E2E8F0] bg-white p-5 transition-colors hover:border-[#CBD5E1]"
        >
          <div className="flex items-center justify-between text-[13px] text-[#64748B]">
            <span>Total applicants</span>
            <Users className="h-4 w-4 text-[#94A3B8]" />
          </div>
          <div className="mt-2 flex items-center justify-between">
            <span className="text-[28px] font-bold text-[#0F2942]">1,284</span>
            <ChevronRight className="h-4 w-4 text-[#94A3B8] group-hover:text-[#0F2942]" />
          </div>
          <div className="mt-2 text-xs text-[#64748B]">
            <span className="font-semibold text-[#0D7A6F]">+18.6%</span> vs.
            last month
          </div>
        </Link>

        <Link
          href="/hr/interviews"
          className="group rounded-xl border border-[#E2E8F0] bg-white p-5 transition-colors hover:border-[#CBD5E1]"
        >
          <div className="flex items-center justify-between text-[13px] text-[#64748B]">
            <span>Interviews scheduled</span>
            <Calendar className="h-4 w-4 text-[#94A3B8]" />
          </div>
          <div className="mt-2 flex items-center justify-between">
            <span className="text-[28px] font-bold text-[#0F2942]">18</span>
            <ChevronRight className="h-4 w-4 text-[#94A3B8] group-hover:text-[#0F2942]" />
          </div>
          <div className="mt-2 text-xs text-[#64748B]">
            <span className="font-semibold text-[#0D7A6F]">6 today</span>{" "}
            &nbsp;12 upcoming
          </div>
        </Link>

        <Link
          href="/hr/offers"
          className="group rounded-xl border border-[#E2E8F0] bg-white p-5 transition-colors hover:border-[#CBD5E1]"
        >
          <div className="flex items-center justify-between text-[13px] text-[#64748B]">
            <span>Offers in progress</span>
            <FileText className="h-4 w-4 text-[#94A3B8]" />
          </div>
          <div className="mt-2 flex items-center justify-between">
            <span className="text-[28px] font-bold text-[#0F2942]">8</span>
            <ChevronRight className="h-4 w-4 text-[#94A3B8] group-hover:text-[#0F2942]" />
          </div>
          <div className="mt-2 text-xs text-[#64748B]">
            <span className="font-semibold text-[#0D7A6F]">3</span> approvals
            needed
          </div>
        </Link>
      </div>

      {/* Amber Priority Banner */}
      <div className="mt-4 flex flex-col justify-between gap-3 rounded-xl border border-[#FDE68A] bg-[#FEF9E7] px-5 py-3.5 sm:flex-row sm:items-center">
        <div className="flex flex-wrap items-center gap-2 text-[13.5px] text-[#92400E]">
          <Sparkles className="h-4 w-4 shrink-0" />
          <span className="font-semibold">Keep hiring moving</span>
          <span>12 candidates need a review · Review pending offers</span>
        </div>
        <button
          type="button"
          onClick={() => setCopilotOpen(true)}
          className="self-start rounded-lg border border-[#E2E8F0] bg-white px-4 py-1.5 text-xs font-semibold text-[#0F2942] hover:bg-[#F8FAFC] sm:self-auto"
        >
          Review now
        </button>
      </div>

      {/* Middle Row: Applicant Pipeline + Hiring Velocity */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-5 lg:col-span-2">
          <div className="flex items-start justify-between">
            <div>
              <h2 className="text-base font-bold text-[#0F2942]">
                Applicant pipeline
              </h2>
              <p className="mt-0.5 text-xs text-[#64748B]">
                1,284 applicants across your active jobs
              </p>
            </div>
            <Link
              href="/hr/candidates"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#0D7A6F] hover:underline"
            >
              View pipeline <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {/* Stacked Bar */}
          <div className="mt-5 flex h-2.5 w-full overflow-hidden rounded-full bg-[#F1F5F9]">
            {(overview?.pipeline ?? []).map((st) => (
              <div
                key={st.label}
                style={{ width: `${st.widthPct}%`, backgroundColor: st.bar }}
                className="h-full border-r-2 border-white last:border-r-0"
              />
            ))}
          </div>

          {/* Stage Cards */}
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-5">
            {(overview?.pipeline ?? []).map((st) => (
              <div
                key={st.label}
                style={{ backgroundColor: st.bg }}
                className="rounded-xl p-3.5"
              >
                <div
                  style={{ color: st.text }}
                  className="text-xs font-medium"
                >
                  {st.label}
                </div>
                <div className="mt-1.5 text-[22px] font-bold text-[#0F2942]">
                  {st.count}
                </div>
              </div>
            ))}
          </div>

          <div className="mt-4 flex items-center justify-between border-t border-[#F1F5F9] pt-3 text-xs text-[#64748B]">
            <span>↗ 24 candidates moved forward this week</span>
            <span className="rounded-md bg-[#E6F4F1] px-2 py-0.5 font-semibold text-[#0D7A6F]">
              +12.8%
            </span>
          </div>
        </div>

        {/* Hiring velocity */}
        <div className="flex flex-col justify-between rounded-xl border border-[#E2E8F0] bg-white p-5">
          <div>
            <h2 className="text-base font-bold text-[#0F2942]">
              Hiring velocity
            </h2>
            <p className="mt-0.5 text-xs text-[#64748B]">
              Average time from application to hire
            </p>
            <div className="mt-4 flex items-baseline gap-2.5">
              <span className="text-[30px] font-bold text-[#0F2942]">21</span>
              <span className="text-sm text-[#64748B]">days</span>
              <span className="rounded-md bg-[#E6F4F1] px-2 py-0.5 text-xs font-semibold text-[#0D7A6F]">
                ↓ 4 days
              </span>
            </div>
          </div>

          <div className="mt-4">
            <svg
              viewBox="0 0 320 96"
              className="h-24 w-full overflow-visible"
              aria-label="Hiring velocity trend"
            >
              <defs>
                <linearGradient id="velocityGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#0D7A6F" stopOpacity="0.18" />
                  <stop offset="100%" stopColor="#0D7A6F" stopOpacity="0" />
                </linearGradient>
              </defs>
              <path
                d="M0 16 L64 26 L128 24 L192 52 L256 46 L320 72 L320 96 L0 96 Z"
                fill="url(#velocityGrad)"
              />
              <path
                d="M0 16 L64 26 L128 24 L192 52 L256 46 L320 72"
                fill="none"
                stroke="#0D7A6F"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <div className="mt-1 flex justify-between text-[11px] text-[#94A3B8]">
              <span>May 26</span>
              <span>Jun 2</span>
              <span>Jun 9</span>
              <span>Jun 16</span>
              <span>Jun 23</span>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Row: Candidates + Right Rail */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Left 2 cols */}
        <div className="space-y-4 lg:col-span-2">
          <div className="rounded-xl border border-[#E2E8F0] bg-white">
            <div className="flex items-center justify-between px-5 pt-5">
              <h2 className="text-base font-bold text-[#0F2942]">Candidates</h2>
              <Link
                href="/hr/candidates"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#0D7A6F] hover:underline"
              >
                View all <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            {/* Tabs */}
            <div className="mt-3 flex gap-6 border-b border-[#E2E8F0] px-5">
              {[
                { key: "top", label: "Top AI Matches", count: 5 },
                { key: "recent", label: "Recent", count: 28 },
                { key: "review", label: "Needs Review", count: 12 },
              ].map((t) => {
                const active = candidateTab === t.key;
                return (
                  <button
                    key={t.key}
                    type="button"
                    onClick={() =>
                      setCandidateTab(t.key as "top" | "recent" | "review")
                    }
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

            {/* Table */}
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
                  {filteredCandidates.map((c) => (
                    <tr key={c.id} className="hover:bg-[#F8FAFC]/70">
                      <td className="px-5 py-3.5">
                        <Link
                          href={`/hr/candidates/${c.id}`}
                          className="text-[13.5px] font-semibold text-[#0F2942] hover:text-[#0D7A6F] hover:underline"
                        >
                          {c.name}
                        </Link>
                        <div className="text-xs text-[#64748B]">
                          {c.role} · {c.location}
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <AiMatchPill score={c.aiMatch} />
                      </td>
                      <td className="px-4 py-3.5">
                        <StatusPill label={c.stage} />
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <div className="inline-flex items-center gap-3">
                          <Link
                            href={`/hr/candidates/${c.id}`}
                            className="text-xs font-medium text-[#64748B] hover:text-[#0F2942] hover:underline"
                          >
                            Profile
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
              <span>Ranked by fit for your active roles</span>
              <span>Updated just now</span>
            </div>
          </div>

          {/* AI Insight Card */}
          <div className="rounded-xl border border-[#D1FAE5] bg-[#ECFDF5]/60 p-5">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-sm font-bold text-[#0F2942]">
                <Sparkles className="h-4 w-4 text-[#0D7A6F]" />
                Your next great hire is closer
              </div>
              <span className="rounded-md bg-white px-2.5 py-1 text-[11px] font-semibold tracking-wider text-[#0D7A6F] uppercase">
                AI INSIGHT
              </span>
            </div>
            <p className="mt-2 text-[13.5px] text-[#475569]">
              5 high-fit candidates are ready for review. Prioritize Olivia and
              Ethan to keep your design and engineering roles moving.
            </p>
          </div>
        </div>

        {/* Right Rail */}
        <div className="space-y-6">
          {/* Upcoming interviews */}
          <div className="rounded-xl border border-[#E2E8F0] bg-white p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-[#0F2942]">
                Upcoming interviews
              </h2>
              <Link
                href="/hr/interviews"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#0D7A6F] hover:underline"
              >
                View all <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            <p className="mt-0.5 text-xs text-[#64748B]">
              Today · Tuesday, June 23
            </p>

            <div className="mt-4 space-y-3">
              {upcomingThree.map((item) => (
                <div
                  key={item.id}
                  className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC]/60 p-3.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-[#0F2942]">
                      {item.time}
                    </span>
                    <span className="rounded bg-[#E2E8F0]/70 px-2 py-0.5 text-[11px] font-medium text-[#475569]">
                      {item.duration}
                    </span>
                  </div>
                  <div className="mt-1.5 text-sm font-bold text-[#0F2942]">
                    {item.candidateName}
                  </div>
                  <div className="text-xs text-[#64748B]">
                    {item.role} · {item.interviewType}
                  </div>
                  <div className="mt-3 flex items-center justify-between text-xs font-semibold">
                    <button
                      type="button"
                      onClick={() => setMeetingInterview(item)}
                      className="inline-flex items-center gap-1 text-[#0D7A6F] hover:underline"
                    >
                      Join meeting <ArrowUpRight className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setRescheduleInterview(item)}
                      className="text-[#0D7A6F] hover:underline"
                    >
                      Reschedule
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Offers needing attention */}
          <div className="rounded-xl border border-[#E2E8F0] bg-white p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-[#0F2942]">
                Offers needing attention
              </h2>
              <Link
                href="/hr/offers"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#0D7A6F] hover:underline"
              >
                View all <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="mt-4 divide-y divide-[#F1F5F9]">
              {attentionOffers.map((offer) => (
                <div
                  key={offer.id}
                  className="flex items-center justify-between py-3 first:pt-0 last:pb-0"
                >
                  <div>
                    <div className="text-sm font-bold text-[#0F2942]">
                      {offer.candidateName}
                    </div>
                    <div className="text-xs text-[#64748B]">{offer.role}</div>
                    <div className="mt-1 text-xs font-medium text-[#B45309]">
                      {offer.status}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setReviewOffer(offer)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#0D7A6F] hover:underline"
                  >
                    Review <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>

            <div className="mt-4 border-t border-[#F1F5F9] pt-3">
              <Link
                href="/hr/offers"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#0D7A6F] hover:underline"
              >
                View all offers <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Modals */}
      <ReportingPeriodModal
        open={periodOpen}
        onClose={() => setPeriodOpen(false)}
        selectedPeriod={selectedPeriod}
        onSelectPeriod={setSelectedPeriod}
      />
      <HiringCopilotModal
        open={copilotOpen}
        onClose={() => setCopilotOpen(false)}
        onReviewTopCandidates={() => {
          setCopilotOpen(false);
          setReviewCandidate(candidates[0] ?? null);
        }}
      />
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
      <VideoMeetingModal
        interview={meetingInterview}
        open={Boolean(meetingInterview)}
        onClose={() => setMeetingInterview(null)}
      />
      <RescheduleInterviewModal
        interview={rescheduleInterview}
        open={Boolean(rescheduleInterview)}
        onClose={() => setRescheduleInterview(null)}
        onPreviewNewTime={(i) => {
          setRescheduleInterview(null);
          setNewTimeInterview(i);
        }}
      />
      <NewTimePreviewModal
        interview={newTimeInterview}
        open={Boolean(newTimeInterview)}
        onClose={() => setNewTimeInterview(null)}
      />
      <ReviewOfferModal
        offer={reviewOffer}
        open={Boolean(reviewOffer)}
        onClose={() => setReviewOffer(null)}
        onApprove={(o) => {
          setReviewOffer(null);
          setApprovedOffer(o);
        }}
      />
      <OfferReadyApprovalModal
        offer={approvedOffer}
        open={Boolean(approvedOffer)}
        onClose={() => setApprovedOffer(null)}
        onSendOffer={() => setApprovedOffer(null)}
      />
    </HrShell>
  );
}
