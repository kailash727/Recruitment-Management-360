"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { FileText, Globe, Sparkles } from "lucide-react";
import { HrShell } from "@/components/hr/HrShell";
import { StatusPill } from "@/components/Badges";
import {
  CandidateReviewModal,
  InvitationReadyModal,
  ScheduleInterviewModal,
} from "@/components/hr/HrModals";
import {
  useHrCandidates,
  useHrJob,
  useUpdateHrJobStatus,
} from "@/hooks/useRecruitmentQueries";
import type { HrCandidate, JobHiringStatus } from "@/types/recruitment";

const PUBLISH_CHANNEL_LABEL: Record<string, string> = {
  "job-boards": "Published on Job Boards",
  "career-site": "Published on Career Site",
  "career-and-free-boards": "Career Site & Free Job Boards",
  draft: "Saved as Draft",
  internal: "Saved internally",
};

function HrJobDetailContent() {
  const params = useParams<{ id: string }>();
  const { data: job } = useHrJob(params.id ?? "senior-product-designer");
  const { data: allCandidates = [] } = useHrCandidates();
  const updateJobStatus = useUpdateHrJobStatus();

  const [reviewCandidate, setReviewCandidate] = useState<HrCandidate | null>(
    null
  );
  const [scheduleCandidate, setScheduleCandidate] =
    useState<HrCandidate | null>(null);
  const [invitedCandidate, setInvitedCandidate] =
    useState<HrCandidate | null>(null);

  const jobCandidates = allCandidates.filter((c) => c.jobId === job.id);
  const displayCandidates =
    jobCandidates.length > 0 ? jobCandidates : allCandidates.slice(0, 2);

  const customFieldEntries = Object.entries(job.customFieldValues ?? {}).filter(
    ([, val]) => val !== "" && val !== false
  );

  return (
    <HrShell>
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-[28px] font-bold tracking-tight text-[#0F2942]">
              {job.title}
            </h1>
            <StatusPill label={job.hiringStatus} />
          </div>
          <p className="mt-0.5 text-[14px] text-[#64748B]">
            {job.clientName ? `${job.clientName} · ` : ""}
            {job.department} · {job.location} · {job.workMode}
            {job.employmentType ? ` · ${job.employmentType}` : ""}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 self-start sm:self-auto">
          {job.hiringStatus === "Draft" && (
            <button
              type="button"
              onClick={() =>
                updateJobStatus.mutate({
                  id: job.id,
                  hiringStatus: "Active",
                  publishTarget: "career-and-free-boards",
                })
              }
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0D7A6F] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0A635A]"
            >
              <Globe className="h-3.5 w-3.5" />
              Publish to Career Site
            </button>
          )}
          <select
            value={job.hiringStatus}
            onChange={(e) =>
              updateJobStatus.mutate({
                id: job.id,
                hiringStatus: e.target.value as JobHiringStatus,
              })
            }
            aria-label="Update job status"
            className="rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-xs font-semibold text-[#0F2942] focus:outline-none"
          >
            {[
              "In-progress",
              "Active",
              "Screening",
              "Interviewing",
              "Offer stage",
              "Paused",
              "Draft",
              "Closed",
            ].map((s) => (
              <option key={s} value={s}>
                Status: {s}
              </option>
            ))}
          </select>
          <Link
            href="/hr/jobs"
            className="rounded-lg border border-[#E2E8F0] bg-white px-4 py-2 text-sm font-medium text-[#0F2942] hover:bg-[#F8FAFC]"
          >
            Back to active jobs
          </Link>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-5">
          <div className="text-xs text-[#64748B]">Applicants</div>
          <div className="mt-2 text-[26px] font-bold text-[#0F2942]">
            {job.applicants}
          </div>
        </div>
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-5">
          <div className="text-xs text-[#64748B]">Hiring status</div>
          <div className="mt-2 text-[22px] font-bold text-[#0F2942]">
            {job.hiringStatus}
          </div>
        </div>
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-5">
          <div className="text-xs text-[#64748B]">Positions / Forecast</div>
          <div className="mt-2 text-[22px] font-bold text-[#0F2942]">
            {job.numberOfPositions ?? 1}
            {job.expectedRevenue ? (
              <span className="ml-2 text-sm font-semibold text-[#0D7A6F]">
                · ₹{job.expectedRevenue.toLocaleString("en-IN")}
              </span>
            ) : null}
          </div>
        </div>
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-5">
          <div className="text-xs text-[#64748B]">Distribution</div>
          <div className="mt-2 text-sm font-bold text-[#0F2942]">
            {job.publishTarget
              ? PUBLISH_CHANNEL_LABEL[job.publishTarget] ?? "Active"
              : "Active Job Opening"}
          </div>
          {(job.publishTarget === "career-site" ||
            job.publishTarget === "career-and-free-boards" ||
            job.publishTarget === "job-boards") && (
            <Link
              href="/candidate/jobs"
              className="mt-1 inline-block text-xs font-semibold text-[#0D7A6F] hover:underline"
            >
              View on Candidate Board →
            </Link>
          )}
        </div>
      </div>

      {/* Job Opening Details & Forecast */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-5 lg:col-span-2">
          <h2 className="text-base font-bold text-[#0F2942]">
            Opening overview &amp; requirements
          </h2>
          <div className="mt-4 space-y-4 text-sm text-[#475569]">
            <div>
              <div className="text-xs font-bold text-[#0F2942] uppercase">
                Summary
              </div>
              <p className="mt-1 leading-relaxed">{job.summary}</p>
            </div>
            <div>
              <div className="text-xs font-bold text-[#0F2942] uppercase">
                Requirements
              </div>
              <p className="mt-1 whitespace-pre-line leading-relaxed">
                {job.requirements}
              </p>
            </div>
            {job.benefits && (
              <div>
                <div className="text-xs font-bold text-[#0F2942] uppercase">
                  Benefits
                </div>
                <p className="mt-1 whitespace-pre-line leading-relaxed">
                  {job.benefits}
                </p>
              </div>
            )}
            {job.requiredSkills && job.requiredSkills.length > 0 && (
              <div>
                <div className="text-xs font-bold text-[#0F2942] uppercase">
                  Required skills
                </div>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {job.requiredSkills.map((skill) => (
                    <span
                      key={skill}
                      className="rounded-md bg-[#E6F4F1] px-2.5 py-1 text-xs font-medium text-[#0D7A6F]"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            )}
            {(job.jobSummaryAttachment ||
              (job.otherAttachments && job.otherAttachments.length > 0)) && (
              <div>
                <div className="text-xs font-bold text-[#0F2942] uppercase">
                  Attachments
                </div>
                <div className="mt-2 flex flex-wrap gap-2">
                  {job.jobSummaryAttachment && (
                    <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-1.5 text-xs font-medium text-[#0F2942]">
                      <FileText className="h-3.5 w-3.5 text-[#0D7A6F]" />
                      {job.jobSummaryAttachment.name}
                    </span>
                  )}
                  {(job.otherAttachments ?? []).map((att, idx) => (
                    <span
                      key={`${att.name}-${idx}`}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-1.5 text-xs font-medium text-[#0F2942]"
                    >
                      <FileText className="h-3.5 w-3.5 text-[#64748B]" />
                      {att.name}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="rounded-xl border border-[#E2E8F0] bg-white p-5">
          <h2 className="text-base font-bold text-[#0F2942]">
            Opening metadata
          </h2>
          <dl className="mt-4 space-y-2.5 text-xs">
            <div className="flex justify-between gap-2">
              <dt className="text-[#64748B]">Salary</dt>
              <dd className="font-semibold text-[#0F2942]">{job.salaryRange}</dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-[#64748B]">Client</dt>
              <dd className="font-semibold text-[#0F2942]">
                {job.clientName || "Acme Talent"}
              </dd>
            </div>
            {job.contactName && (
              <div className="flex justify-between gap-2">
                <dt className="text-[#64748B]">Contact</dt>
                <dd className="font-semibold text-[#0F2942]">
                  {job.contactName}
                </dd>
              </div>
            )}
            <div className="flex justify-between gap-2">
              <dt className="text-[#64748B]">Account Manager</dt>
              <dd className="font-semibold text-[#0F2942]">
                {job.accountManager || "Alex Morgan"}
              </dd>
            </div>
            {job.assignedRecruiters && job.assignedRecruiters.length > 0 && (
              <div className="flex justify-between gap-2">
                <dt className="text-[#64748B]">Recruiters</dt>
                <dd className="text-right font-semibold text-[#0F2942]">
                  {job.assignedRecruiters.join(", ")}
                </dd>
              </div>
            )}
            <div className="flex justify-between gap-2">
              <dt className="text-[#64748B]">Hiring Pipeline</dt>
              <dd className="font-semibold text-[#0F2942]">
                {job.hiringPipeline || "Standard Pipeline"}
              </dd>
            </div>
            {job.workExperience && job.workExperience !== "None" && (
              <div className="flex justify-between gap-2">
                <dt className="text-[#64748B]">Experience</dt>
                <dd className="font-semibold text-[#0F2942]">
                  {job.workExperience}
                </dd>
              </div>
            )}
            {job.targetDate && (
              <div className="flex justify-between gap-2">
                <dt className="text-[#64748B]">Target Date</dt>
                <dd className="font-semibold text-[#0F2942]">
                  {job.targetDate}
                </dd>
              </div>
            )}
            {customFieldEntries.map(([key, val]) => (
              <div key={key} className="flex justify-between gap-2">
                <dt className="text-[#64748B] capitalize">
                  {key.replace(/^custom_/, "").replace(/_/g, " ")}
                </dt>
                <dd className="font-semibold text-[#0F2942]">{String(val)}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      {/* Job applicants */}
      <div className="mt-6 rounded-xl border border-[#E2E8F0] bg-white p-5">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-[#0F2942]">
              Job applicants
            </h2>
            <p className="mt-0.5 text-xs text-[#64748B]">
              {jobCandidates.length > 0
                ? "Matched applicants for this posting."
                : "Suggested AI-matched candidates from your talent pool."}
            </p>
          </div>
          <Link
            href="/hr/candidates"
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#0D7A6F] hover:underline"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Explore all candidates
          </Link>
        </div>

        <div className="mt-4 divide-y divide-[#E2E8F0]">
          {displayCandidates.map((c) => (
            <div
              key={c.id}
              className="flex flex-col justify-between gap-3 py-4 first:pt-2 last:pb-0 sm:flex-row sm:items-center"
            >
              <div>
                <div className="text-sm font-bold text-[#0F2942]">{c.name}</div>
                <div className="mt-0.5 text-xs text-[#64748B]">
                  {c.aiMatch}% match · {c.experience} · {c.location}
                </div>
              </div>
              <div className="flex items-center gap-3">
                <StatusPill label={c.stage} />
                <button
                  type="button"
                  onClick={() => setReviewCandidate(c)}
                  className="rounded-lg border border-[#E2E8F0] bg-white px-4 py-2 text-xs font-semibold text-[#0F2942] hover:bg-[#F8FAFC]"
                >
                  Review resume &amp; eligibility
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Hiring workflow */}
      <div className="mt-6 rounded-xl border border-[#E2E8F0] bg-white p-5">
        <h2 className="text-base font-bold text-[#0F2942]">Hiring workflow</h2>
        <p className="mt-0.5 text-xs text-[#64748B]">
          Review the resume and job requirements before moving a candidate
          forward.
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          <Link
            href="/hr/interviews"
            className="rounded-lg border border-[#E2E8F0] bg-white px-4 py-2 text-xs font-semibold text-[#0F2942] hover:bg-[#F8FAFC]"
          >
            Interview scheduling
          </Link>
          <Link
            href="/hr/offers"
            className="rounded-lg border border-[#E2E8F0] bg-white px-4 py-2 text-xs font-semibold text-[#0F2942] hover:bg-[#F8FAFC]"
          >
            Offer management
          </Link>
        </div>
      </div>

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

export default function HrJobDetailPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F8FAFC]" />}>
      <HrJobDetailContent />
    </Suspense>
  );
}
