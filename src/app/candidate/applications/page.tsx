"use client";

import React, { useMemo, useState } from "react";
import { CheckCircle2, Search } from "lucide-react";
import { CandidateShell } from "@/components/candidate/CandidateShell";
import { ApplicationTrackerCard } from "@/components/candidate/applications/ApplicationTrackerCard";
import { StatusPill } from "@/components/Badges";
import { Modal } from "@/components/Modal";
import {
  useCandidateApplications,
  useCompleteApplicationAction,
} from "@/hooks/useRecruitmentQueries";
import type { CandidateApplication } from "@/types/recruitment";

type FilterStatus = "all" | "interview" | "action_needed" | "reviewed";

export default function CandidateApplicationsPage() {
  const { data: applications = [] } = useCandidateApplications();
  const completeAction = useCompleteApplicationAction();

  const [filter, setFilter] = useState<FilterStatus>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string>("");
  const [detailApp, setDetailApp] = useState<CandidateApplication | null>(null);
  const [actionApp, setActionApp] = useState<CandidateApplication | null>(null);
  const [submissionLink, setSubmissionLink] = useState("");
  const [submissionNote, setSubmissionNote] = useState("");
  const [toast, setToast] = useState<string | null>(null);

  const filteredApplications = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return applications.filter((app) => {
      if (filter === "interview" && app.currentStep !== "interview") return false;
      if (filter === "action_needed" && app.currentStep !== "action_needed")
        return false;
      if (filter === "reviewed" && app.currentStep !== "reviewed") return false;
      if (!q) return true;
      return (
        app.jobTitle.toLowerCase().includes(q) ||
        app.company.toLowerCase().includes(q) ||
        app.location.toLowerCase().includes(q)
      );
    });
  }, [applications, filter, searchQuery]);

  const activeApplication =
    filteredApplications.find((a) => a.id === selectedId) ??
    filteredApplications[0] ??
    applications[0] ??
    null;

  const interviewCount = applications.filter(
    (a) => a.currentStep === "interview"
  ).length;
  const actionNeededCount = applications.filter(
    (a) => a.currentStep === "action_needed"
  ).length;

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2800);
  };

  const handleConfirmAction = (e: React.FormEvent) => {
    e.preventDefault();
    if (!actionApp) return;
    completeAction.mutate(actionApp.id);
    setActionApp(null);
    setSubmissionLink("");
    setSubmissionNote("");
    showToast(`Assessment submitted for ${actionApp.jobTitle}`);
  };

  return (
    <CandidateShell>
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-[28px] font-bold tracking-tight text-[#0F2942] dark:text-white">
            My applications
          </h1>
          <p className="mt-0.5 text-[14px] text-[#64748B] dark:text-slate-400">
            Track every stage in real time across your applications.
          </p>
        </div>
      </div>

      {/* KPI Row */}
      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="text-[13px] text-[#64748B] dark:text-slate-400">
            Total applied
          </div>
          <div className="mt-2 text-[28px] font-bold text-[#0F2942] dark:text-white">
            {applications.length}
          </div>
          <div className="mt-1.5 text-xs text-[#64748B] dark:text-slate-400">
            Across all active roles
          </div>
        </div>

        <div className="rounded-xl border border-[#E2E8F0] bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="text-[13px] text-[#64748B] dark:text-slate-400">
            Interviews scheduled
          </div>
          <div className="mt-2 text-[28px] font-bold text-[#15803D] dark:text-emerald-400">
            {interviewCount}
          </div>
          <div className="mt-1.5 text-xs text-[#64748B] dark:text-slate-400">
            Active interview loops
          </div>
        </div>

        <div className="rounded-xl border border-[#E2E8F0] bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="text-[13px] text-[#64748B] dark:text-slate-400">
            Action needed
          </div>
          <div className="mt-2 text-[28px] font-bold text-[#EA580C] dark:text-orange-400">
            {actionNeededCount}
          </div>
          <div className="mt-1.5 text-xs text-[#64748B] dark:text-slate-400">
            {actionNeededCount > 0
              ? "Pending assessment task"
              : "All tasks completed"}
          </div>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="mt-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="flex flex-wrap gap-2">
          {(
            [
              { id: "all", label: `All (${applications.length})` },
              { id: "interview", label: `Interview (${interviewCount})` },
              {
                id: "action_needed",
                label: `Action needed (${actionNeededCount})`,
              },
              {
                id: "reviewed",
                label: `Reviewed (${
                  applications.filter((a) => a.currentStep === "reviewed")
                    .length
                })`,
              },
            ] as const
          ).map((pill) => {
            const active = filter === pill.id;
            return (
              <button
                key={pill.id}
                type="button"
                onClick={() => setFilter(pill.id)}
                className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  active
                    ? "border-[#2563EB] bg-[#2563EB] text-white"
                    : "border-[#E2E8F0] bg-white text-[#475569] hover:bg-[#F8FAFC] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
                }`}
              >
                {pill.label}
              </button>
            );
          })}
        </div>

        <div className="relative w-full sm:w-[260px]">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[#94A3B8]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filter by role or company..."
            className="w-full rounded-lg border border-[#E2E8F0] bg-white py-2 pl-9 pr-3 text-xs text-[#0F2942] placeholder:text-[#94A3B8] focus:border-[#2563EB] focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
          />
        </div>
      </div>

      {/* Application Tracker Cards (Image 2) */}
      <div className="mt-4 space-y-4">
        {filteredApplications.length === 0 ? (
          <div className="rounded-2xl border border-[#E2E8F0] bg-white p-8 text-center text-sm text-[#64748B] dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
            No applications match the current filter.
          </div>
        ) : (
          filteredApplications.map((app) => (
            <ApplicationTrackerCard
              key={app.id}
              application={app}
              selected={activeApplication?.id === app.id}
              onSelect={() => setSelectedId(app.id)}
              onViewDetails={() => setDetailApp(app)}
              onCompleteAction={() => setActionApp(app)}
            />
          ))
        )}
      </div>

      {/* Application / Interview Details Modal */}
      <Modal
        open={Boolean(detailApp)}
        onClose={() => setDetailApp(null)}
        maxWidth="max-w-[500px]"
      >
        {detailApp && (
          <>
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold text-[#0F2942] dark:text-white">
                  {detailApp.jobTitle}
                </h2>
                <p className="mt-0.5 text-sm text-[#64748B] dark:text-slate-400">
                  {detailApp.company} · {detailApp.location} ·{" "}
                  {detailApp.appliedDate}
                </p>
              </div>
              <StatusPill label={detailApp.statusBadge} />
            </div>

            <div className="mt-4 space-y-3 rounded-xl bg-[#F8FAFC] p-4 text-sm dark:bg-slate-800/70">
              <div>
                <div className="text-xs font-semibold uppercase tracking-wide text-[#64748B] dark:text-slate-400">
                  Current Milestone
                </div>
                <div className="mt-1 font-semibold text-[#0F2942] dark:text-white">
                  {detailApp.interviewTitle}
                </div>
                <div className="mt-0.5 text-xs text-[#64748B] dark:text-slate-400">
                  {detailApp.interviewTime}
                </div>
              </div>

              <div className="border-t border-[#E2E8F0] pt-3 dark:border-slate-700">
                <div className="text-xs font-semibold uppercase tracking-wide text-[#64748B] dark:text-slate-400">
                  Application Snapshot
                </div>
                <div className="mt-1 flex flex-wrap gap-2 text-xs">
                  <span className="rounded-full bg-[#E6F4F1] px-2.5 py-1 font-semibold text-[#0D7A6F] dark:bg-teal-950/60 dark:text-teal-300">
                    {detailApp.submittedLabel}
                  </span>
                  <span className="rounded-full bg-[#EFF6FF] px-2.5 py-1 font-semibold text-[#1D4ED8] dark:bg-blue-950/60 dark:text-blue-300">
                    Top {detailApp.competitiveIntelligence.topPercentile}% of{" "}
                    {detailApp.competitiveIntelligence.totalApplicants}{" "}
                    applicants
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={() => setDetailApp(null)}
                className="rounded-lg bg-[#0D7A6F] px-5 py-2 text-sm font-semibold text-white hover:bg-[#0A635A]"
              >
                Close
              </button>
            </div>
          </>
        )}
      </Modal>

      {/* Complete Action Needed Modal */}
      <Modal
        open={Boolean(actionApp)}
        onClose={() => setActionApp(null)}
        maxWidth="max-w-[480px]"
      >
        {actionApp && (
          <form onSubmit={handleConfirmAction}>
            <h2 className="text-xl font-bold text-[#0F2942] dark:text-white">
              Complete action item
            </h2>
            <p className="mt-1 text-xs text-[#64748B] dark:text-slate-400">
              {actionApp.jobTitle} · {actionApp.company}
            </p>
            <div className="mt-3 rounded-xl border border-amber-300 bg-[#FEF9E7] px-3.5 py-2.5 text-xs font-medium text-[#B45309] dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200">
              {actionApp.actionNeededText}
            </div>

            <div className="mt-4 space-y-3">
              <div>
                <label className="text-xs font-semibold text-[#475569] dark:text-slate-300">
                  Submission link (Document, Figma, or GitHub)
                </label>
                <input
                  type="url"
                  required
                  value={submissionLink}
                  onChange={(e) => setSubmissionLink(e.target.value)}
                  placeholder="https://docs.google.com/..."
                  className="mt-1 w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm text-[#0F2942] focus:border-[#2563EB] focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-[#475569] dark:text-slate-300">
                  Note for hiring team (optional)
                </label>
                <textarea
                  rows={3}
                  value={submissionNote}
                  onChange={(e) => setSubmissionNote(e.target.value)}
                  placeholder="Summary of your approach and key metrics..."
                  className="mt-1 w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm text-[#0F2942] focus:border-[#2563EB] focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>
            </div>

            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setActionApp(null)}
                className="rounded-lg border border-[#E2E8F0] px-4 py-2 text-sm font-semibold text-[#475569] dark:border-slate-700 dark:text-slate-300"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-lg bg-[#EA580C] px-4 py-2 text-sm font-semibold text-white hover:bg-[#C2410C]"
              >
                Submit task
              </button>
            </div>
          </form>
        )}
      </Modal>

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-xl bg-[#0F2942] px-4 py-3 text-sm font-medium text-white shadow-lg dark:bg-emerald-950"
        >
          <CheckCircle2 className="h-4 w-4 text-emerald-400" />
          <span>{toast}</span>
        </div>
      )}
    </CandidateShell>
  );
}
