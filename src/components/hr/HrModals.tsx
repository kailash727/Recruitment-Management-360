"use client";

import React from "react";
import { Check, Sparkles } from "lucide-react";
import { Modal } from "@/components/Modal";
import type { HrCandidate, HrInterview, HrOffer } from "@/types/recruitment";

export function CandidateReviewModal({
  candidate,
  open,
  onClose,
  onScheduleInterview,
}: {
  candidate: HrCandidate | null;
  open: boolean;
  onClose: () => void;
  onScheduleInterview: (candidate: HrCandidate) => void;
}) {
  if (!candidate) return null;

  return (
    <Modal open={open} onClose={onClose} maxWidth="max-w-[720px]">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-[28px] font-bold tracking-tight text-[#0F2942]">
            {candidate.name}
          </h2>
          <p className="mt-0.5 text-[15px] text-[#64748B]">{candidate.role}</p>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg border border-[#E2E8F0] bg-white px-4 py-2 text-sm font-medium text-[#0F2942] hover:bg-[#F8FAFC]"
        >
          Close
        </button>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-4 rounded-xl bg-[#F8FAFC] p-4 sm:grid-cols-4">
        <div>
          <div className="text-xs text-[#64748B]">AI match</div>
          <div className="mt-1 text-base font-bold text-[#0D7A6F]">
            {candidate.aiMatch}%
          </div>
        </div>
        <div>
          <div className="text-xs text-[#64748B]">Stage</div>
          <div className="mt-1 text-base font-bold text-[#0F2942]">
            {candidate.stage}
          </div>
        </div>
        <div>
          <div className="text-xs text-[#64748B]">Experience</div>
          <div className="mt-1 text-base font-bold text-[#0F2942]">
            {candidate.experience}
          </div>
        </div>
        <div>
          <div className="text-xs text-[#64748B]">Location</div>
          <div className="mt-1 text-base font-bold text-[#0F2942]">
            {candidate.location}
          </div>
        </div>
      </div>

      <div className="mt-4 rounded-xl border border-[#D1FAE5] bg-[#ECFDF5]/80 p-4">
        <div className="flex items-center gap-1.5 text-sm font-semibold text-[#0D7A6F]">
          <Sparkles className="h-4 w-4" />
          Strong alignment with your role
        </div>
        <p className="mt-1 text-[13.5px] leading-relaxed text-[#475569]">
          Relevant experience and core skills align well with this opening.
          Review the profile and interview evidence before making a hiring
          decision.
        </p>
      </div>

      <div className="mt-5">
        <h3 className="text-sm font-bold text-[#0F2942]">
          Skills &amp; expertise
        </h3>
        <p className="mt-1.5 text-[14px] text-[#64748B]">
          {candidate.skills.join(" · ")}
        </p>
      </div>

      <div className="mt-5">
        <h3 className="text-sm font-bold text-[#0F2942]">
          Professional summary
        </h3>
        <p className="mt-1.5 text-[14px] leading-relaxed text-[#64748B]">
          {candidate.summary}
        </p>
      </div>

      <div className="mt-5 rounded-xl bg-[#F8FAFC] p-4">
        <h3 className="text-sm font-bold text-[#0F2942]">
          Resume matching and eligibility
        </h3>
        <div className="mt-3 space-y-2 text-[13.5px]">
          <div className="grid grid-cols-1 gap-1 sm:grid-cols-[160px_1fr]">
            <span className="font-semibold text-[#0F2942]">Role match</span>
            <span className="text-[#64748B]">{candidate.matchReason}</span>
          </div>
          <div className="grid grid-cols-1 gap-1 sm:grid-cols-[160px_1fr]">
            <span className="font-semibold text-[#0F2942]">
              Experience evidence
            </span>
            <span className="text-[#64748B]">
              {candidate.experience} · Relevant experience shown
            </span>
          </div>
          <div className="grid grid-cols-1 gap-1 sm:grid-cols-[160px_1fr]">
            <span className="font-semibold text-[#0F2942]">Eligibility</span>
            <span className="text-[#64748B]">{candidate.eligibilityNote}</span>
          </div>
        </div>
        <p className="mt-3 text-xs text-[#64748B]">
          The match is advisory. Confirm role requirements before advancing.
        </p>
      </div>

      <div className="mt-4 flex items-center justify-between rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-4 py-3 text-xs text-[#64748B]">
        <span className="font-medium text-[#475569]">
          Resume summary · parsed and reviewed
        </span>
        <span>Sample profile</span>
      </div>

      <div className="mt-5 flex items-center justify-between">
        <span className="text-xs text-[#64748B]">
          Applied {candidate.appliedDate}
        </span>
        <button
          type="button"
          onClick={() => onScheduleInterview(candidate)}
          className="rounded-lg bg-[#0D7A6F] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0A635A]"
        >
          Schedule interview
        </button>
      </div>
    </Modal>
  );
}

export function ScheduleInterviewModal({
  candidate,
  open,
  onClose,
  onPreviewInvitation,
}: {
  candidate: HrCandidate | null;
  open: boolean;
  onClose: () => void;
  onPreviewInvitation: (candidate: HrCandidate) => void;
}) {
  if (!candidate) return null;

  return (
    <Modal open={open} onClose={onClose} maxWidth="max-w-[520px]">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-[26px] font-bold tracking-tight text-[#0F2942]">
            Schedule interview
          </h2>
          <p className="mt-1 text-sm text-[#64748B]">
            Confirm the next conversation with {candidate.name}.
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg border border-[#E2E8F0] bg-white px-4 py-2 text-sm font-medium text-[#0F2942] hover:bg-[#F8FAFC]"
        >
          Cancel
        </button>
      </div>

      <div className="mt-5 space-y-4">
        <div>
          <div className="text-xs font-medium text-[#64748B]">Candidate</div>
          <div className="mt-1.5 rounded-xl bg-[#F8FAFC] px-4 py-3 text-sm font-medium text-[#0F2942]">
            {candidate.name} · {candidate.role}
          </div>
        </div>
        <div>
          <div className="text-xs font-medium text-[#64748B]">
            Interview type
          </div>
          <div className="mt-1.5 rounded-xl bg-[#F8FAFC] px-4 py-3 text-sm font-medium text-[#0F2942]">
            Hiring manager conversation
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <div className="text-xs font-medium text-[#64748B]">Date</div>
            <div className="mt-1.5 rounded-xl bg-[#F8FAFC] px-4 py-3 text-sm font-medium text-[#0F2942]">
              Wed, Jun 24, 2026
            </div>
          </div>
          <div>
            <div className="text-xs font-medium text-[#64748B]">Time</div>
            <div className="mt-1.5 rounded-xl bg-[#F8FAFC] px-4 py-3 text-sm font-medium text-[#0F2942]">
              10:00 – 10:45 AM
            </div>
          </div>
        </div>
        <div>
          <div className="text-xs font-medium text-[#64748B]">Location</div>
          <div className="mt-1.5 rounded-xl bg-[#F8FAFC] px-4 py-3 text-sm font-medium text-[#0F2942]">
            Video meeting · Eastern Time
          </div>
        </div>
      </div>

      <div className="mt-6 flex justify-end">
        <button
          type="button"
          onClick={() => onPreviewInvitation(candidate)}
          className="rounded-lg bg-[#0D7A6F] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0A635A]"
        >
          Preview invitation
        </button>
      </div>
    </Modal>
  );
}

export function InvitationReadyModal({
  candidate,
  open,
  onClose,
}: {
  candidate: HrCandidate | null;
  open: boolean;
  onClose: () => void;
}) {
  if (!candidate) return null;

  return (
    <Modal open={open} onClose={onClose} maxWidth="max-w-[440px]">
      <div className="flex items-center gap-2 text-[22px] font-bold text-[#0D7A6F]">
        <Check className="h-6 w-6" />
        Invitation ready
      </div>
      <p className="mt-3 text-sm leading-relaxed text-[#475569]">
        {candidate.name} can be invited for June 24 at 10:00 AM ET. Review the
        proposed meeting details before sending.
      </p>
      <p className="mt-3 text-xs text-[#64748B]">
        Prototype preview · no invitation is sent
      </p>
      <div className="mt-5">
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg bg-[#0D7A6F] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0A635A]"
        >
          Done
        </button>
      </div>
    </Modal>
  );
}

export function ReportingPeriodModal({
  open,
  onClose,
  selectedPeriod,
  onSelectPeriod,
}: {
  open: boolean;
  onClose: () => void;
  selectedPeriod: string;
  onSelectPeriod: (period: string) => void;
}) {
  return (
    <Modal open={open} onClose={onClose} maxWidth="max-w-[380px]">
      <h2 className="text-lg font-bold text-[#0F2942]">Reporting period</h2>
      <p className="mt-1 text-xs text-[#64748B]">
        Applies to the hiring KPIs and pipeline.
      </p>
      <div className="mt-4 space-y-2">
        {[
          { label: "This month · Jun 1 – 30", value: "Jun 1 – 30, 2026" },
          { label: "Last 7 days · Jun 17 – 23", value: "Jun 17 – 23, 2026" },
        ].map((opt) => (
          <button
            key={opt.value}
            type="button"
            onClick={() => {
              onSelectPeriod(opt.value);
              onClose();
            }}
            className={`flex w-full items-center justify-between rounded-xl border px-4 py-3 text-left text-sm font-medium transition-colors ${
              selectedPeriod === opt.value
                ? "border-[#0D7A6F] bg-[#E6F4F1]/60 text-[#0D7A6F]"
                : "border-[#E2E8F0] bg-white text-[#0F2942] hover:bg-[#F8FAFC]"
            }`}
          >
            <span>{opt.label}</span>
            {selectedPeriod === opt.value && <Check className="h-4 w-4" />}
          </button>
        ))}
      </div>
      <div className="mt-4 flex justify-end">
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg border border-[#E2E8F0] px-4 py-2 text-xs font-medium text-[#0F2942] hover:bg-[#F8FAFC]"
        >
          Cancel
        </button>
      </div>
    </Modal>
  );
}

export function HiringCopilotModal({
  open,
  onClose,
  onReviewTopCandidates,
}: {
  open: boolean;
  onClose: () => void;
  onReviewTopCandidates: () => void;
}) {
  return (
    <Modal open={open} onClose={onClose} maxWidth="max-w-[480px]">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-[22px] font-bold text-[#0D7A6F]">
          <Sparkles className="h-5 w-5" />
          Your hiring copilot
        </div>
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg border border-[#E2E8F0] px-4 py-1.5 text-sm font-medium text-[#0F2942] hover:bg-[#F8FAFC]"
        >
          Close
        </button>
      </div>

      <h3 className="mt-5 text-base font-bold text-[#0F2942]">
        A focused plan for today
      </h3>

      <div className="mt-4 space-y-4">
        <div>
          <div className="text-sm font-bold text-[#0F2942]">
            01 &nbsp;Review high-fit talent
          </div>
          <p className="mt-1 text-sm text-[#64748B]">
            Start with Olivia and Ethan: 96% and 94% matches for priority roles.
          </p>
        </div>
        <div>
          <div className="text-sm font-bold text-[#0F2942]">
            02 &nbsp;Keep interviews moving
          </div>
          <p className="mt-1 text-sm text-[#64748B]">
            6 conversations are on today&apos;s agenda. Review candidate notes
            before each session.
          </p>
        </div>
        <div>
          <div className="text-sm font-bold text-[#0F2942]">
            03 &nbsp;Clear the offer queue
          </div>
          <p className="mt-1 text-sm text-[#64748B]">
            Review pending compensation and start dates to avoid delays.
          </p>
        </div>
      </div>

      <p className="mt-5 text-xs text-[#64748B]">
        AI-generated demo insight · Always use human review
      </p>

      <div className="mt-4">
        <button
          type="button"
          onClick={onReviewTopCandidates}
          className="rounded-lg bg-[#0D7A6F] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0A635A]"
        >
          Review top candidates
        </button>
      </div>
    </Modal>
  );
}

export function CreateJobModal({
  open,
  onClose,
  onPreviewDraft,
}: {
  open: boolean;
  onClose: () => void;
  onPreviewDraft: () => void;
}) {
  return (
    <Modal open={open} onClose={onClose} maxWidth="max-w-[520px]">
      <h2 className="text-[24px] font-bold text-[#0F2942]">
        Create job posting
      </h2>
      <p className="mt-1 text-sm text-[#64748B]">
        Review the sample job details, then preview the posting before
        publishing.
      </p>

      <div className="mt-5 space-y-4">
        <div>
          <div className="text-xs font-medium text-[#64748B]">Role</div>
          <div className="mt-1.5 rounded-xl bg-[#F8FAFC] px-4 py-3 text-sm font-medium text-[#0F2942]">
            Design Operations Lead
          </div>
        </div>
        <div>
          <div className="text-xs font-medium text-[#64748B]">Department</div>
          <div className="mt-1.5 rounded-xl bg-[#F8FAFC] px-4 py-3 text-sm font-medium text-[#0F2942]">
            Design · New York, NY · Hybrid
          </div>
        </div>
        <div>
          <div className="text-xs font-medium text-[#64748B]">Employment</div>
          <div className="mt-1.5 rounded-xl bg-[#F8FAFC] px-4 py-3 text-sm font-medium text-[#0F2942]">
            Full-time · $140,000 – $170,000
          </div>
        </div>
      </div>

      <div className="mt-6 flex items-center gap-3">
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg border border-[#E2E8F0] px-4 py-2.5 text-sm font-medium text-[#0F2942] hover:bg-[#F8FAFC]"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={onPreviewDraft}
          className="rounded-lg bg-[#0D7A6F] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0A635A]"
        >
          Preview draft
        </button>
      </div>
    </Modal>
  );
}

export function PreviewJobModal({
  open,
  onClose,
  onPublish,
}: {
  open: boolean;
  onClose: () => void;
  onPublish: () => void;
}) {
  return (
    <Modal open={open} onClose={onClose} maxWidth="max-w-[460px]">
      <h2 className="text-[22px] font-bold text-[#0F2942]">
        Preview job posting
      </h2>
      <div className="mt-4 rounded-xl bg-[#F8FAFC] p-4">
        <div className="text-base font-bold text-[#0F2942]">
          Design Operations Lead
        </div>
        <div className="mt-1 text-xs text-[#64748B]">
          Design · New York, NY · Hybrid
        </div>
        <div className="mt-1 text-xs text-[#64748B]">
          Full-time · $140,000 – $170,000
        </div>
      </div>
      <div className="mt-4">
        <div className="text-xs font-semibold text-[#0F2942]">Role summary</div>
        <p className="mt-1 text-sm text-[#64748B]">
          Build tools and workflows that help the design team scale quality,
          accessibility, and cross-functional delivery.
        </p>
      </div>
      <div className="mt-6 flex items-center justify-end gap-3">
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg border border-[#E2E8F0] px-4 py-2 text-sm font-medium text-[#0F2942] hover:bg-[#F8FAFC]"
        >
          Back
        </button>
        <button
          type="button"
          onClick={onPublish}
          className="rounded-lg bg-[#0D7A6F] px-5 py-2 text-sm font-semibold text-white hover:bg-[#0A635A]"
        >
          Publish job
        </button>
      </div>
    </Modal>
  );
}

export function AddCandidateModal({
  open,
  onClose,
  onPreviewProfile,
}: {
  open: boolean;
  onClose: () => void;
  onPreviewProfile: () => void;
}) {
  return (
    <Modal open={open} onClose={onClose} maxWidth="max-w-[520px]">
      <h2 className="text-[24px] font-bold text-[#0F2942]">Add a candidate</h2>
      <p className="mt-1 text-sm text-[#64748B]">
        Review the sample candidate import.
      </p>

      <div className="mt-5 space-y-4">
        <div>
          <div className="text-xs font-medium text-[#64748B]">Candidate</div>
          <div className="mt-1.5 rounded-xl bg-[#F8FAFC] px-4 py-3 text-sm font-medium text-[#0F2942]">
            Olivia Bennett
          </div>
        </div>
        <div>
          <div className="text-xs font-medium text-[#64748B]">Role</div>
          <div className="mt-1.5 rounded-xl bg-[#F8FAFC] px-4 py-3 text-sm font-medium text-[#0F2942]">
            Senior Product Designer
          </div>
        </div>
        <div>
          <div className="text-xs font-medium text-[#64748B]">Source</div>
          <div className="mt-1.5 rounded-xl bg-[#F8FAFC] px-4 py-3 text-sm font-medium text-[#0F2942]">
            Resume upload · Application form
          </div>
        </div>
      </div>

      <div className="mt-6 flex items-center gap-3">
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg border border-[#E2E8F0] px-4 py-2.5 text-sm font-medium text-[#0F2942] hover:bg-[#F8FAFC]"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={onPreviewProfile}
          className="rounded-lg bg-[#0D7A6F] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0A635A]"
        >
          Preview profile
        </button>
      </div>
    </Modal>
  );
}

export function InterviewDetailsModal({
  interview,
  open,
  onClose,
  onReschedule,
  onMeetingPreview,
}: {
  interview: HrInterview | null;
  open: boolean;
  onClose: () => void;
  onReschedule: (interview: HrInterview) => void;
  onMeetingPreview: (interview: HrInterview) => void;
}) {
  if (!interview) return null;

  return (
    <Modal open={open} onClose={onClose} maxWidth="max-w-[520px]">
      <div className="flex items-start justify-between gap-4">
        <h2 className="text-[24px] font-bold text-[#0F2942]">
          {interview.status === "Completed"
            ? "Interview feedback"
            : "Interview details"}
        </h2>
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg border border-[#E2E8F0] px-4 py-1.5 text-sm font-medium text-[#0F2942] hover:bg-[#F8FAFC]"
        >
          Close
        </button>
      </div>

      <div className="mt-4">
        <div className="text-[22px] font-bold text-[#0F2942]">
          {interview.candidateName}
        </div>
        <div className="mt-0.5 text-sm text-[#64748B]">{interview.role}</div>
      </div>

      <div className="mt-4 space-y-3 text-sm">
        <div>
          <div className="text-xs text-[#64748B]">Conversation</div>
          <div className="font-medium text-[#0F2942]">
            {interview.interviewType} · {interview.interviewerName}
          </div>
        </div>
        <div>
          <div className="text-xs text-[#64748B]">Date</div>
          <div className="font-medium text-[#0F2942]">
            {interview.dateLabel}
          </div>
        </div>
        <div>
          <div className="text-xs text-[#64748B]">Start time</div>
          <div className="font-medium text-[#0F2942]">{interview.time}</div>
        </div>
        <div>
          <div className="text-xs text-[#64748B]">Ends</div>
          <div className="font-medium text-[#0F2942]">{interview.endTime}</div>
        </div>
        {interview.location && (
          <div>
            <div className="text-xs text-[#64748B]">Location</div>
            <div className="font-medium text-[#0F2942]">{interview.location}</div>
          </div>
        )}
        {interview.clientName && (
          <div>
            <div className="text-xs text-[#64748B]">Client</div>
            <div className="font-medium text-[#0F2942]">{interview.clientName}</div>
          </div>
        )}
        {interview.assessmentName && (
          <div>
            <div className="text-xs text-[#64748B]">Assessment</div>
            <div className="font-medium text-[#0F2942]">{interview.assessmentName}</div>
          </div>
        )}
        {interview.provider && (
          <div>
            <div className="text-xs text-[#64748B]">Video provider</div>
            <div className="font-medium text-[#0F2942]">{interview.provider}</div>
          </div>
        )}
        {interview.attachmentName && (
          <div>
            <div className="text-xs text-[#64748B]">Attachment</div>
            <div className="font-medium text-[#0F2942]">{interview.attachmentName}</div>
          </div>
        )}
      </div>

      {interview.scorecardResponses && interview.scorecardResponses.length > 0 && (
        <div className="mt-4 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5">
          <div className="text-xs font-bold text-[#0F2942]">
            Interview Scorecard
          </div>
          <div className="mt-2 space-y-2 text-xs">
            {interview.scorecardResponses.map((resp, idx) => (
              <div key={resp.question} className="border-t border-[#E2E8F0] pt-2 first:border-t-0 first:pt-0">
                <div className="font-medium text-[#0F2942]">
                  {idx + 1}. {resp.question}{" "}
                  {resp.vote && (
                    <span
                      className={
                        resp.vote === "up"
                          ? "ml-1 font-semibold text-[#0D7A6F]"
                          : "ml-1 font-semibold text-[#DC2626]"
                      }
                    >
                      ({resp.vote === "up" ? "Positive" : "Concern"})
                    </span>
                  )}
                </div>
                {resp.comment && (
                  <div className="mt-0.5 text-[#64748B]">{resp.comment}</div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      <p className="mt-4 text-sm leading-relaxed text-[#64748B]">
        {interview.status === "Completed"
          ? interview.feedback
          : interview.preparationNote}
      </p>

      {interview.status !== "Completed" && (
        <div className="mt-6 flex items-center gap-3">
          <button
            type="button"
            onClick={() => onReschedule(interview)}
            className="rounded-lg border border-[#E2E8F0] px-4 py-2.5 text-sm font-medium text-[#0F2942] hover:bg-[#F8FAFC]"
          >
            Reschedule
          </button>
          <button
            type="button"
            onClick={() => onMeetingPreview(interview)}
            className="rounded-lg bg-[#0D7A6F] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0A635A]"
          >
            Meeting preview
          </button>
        </div>
      )}
    </Modal>
  );
}

export function RescheduleInterviewModal({
  interview,
  open,
  onClose,
  onPreviewNewTime,
}: {
  interview: HrInterview | null;
  open: boolean;
  onClose: () => void;
  onPreviewNewTime: (interview: HrInterview) => void;
}) {
  if (!interview) return null;

  return (
    <Modal open={open} onClose={onClose} maxWidth="max-w-[520px]">
      <h2 className="text-[22px] font-bold text-[#0F2942]">
        Reschedule interview
      </h2>
      <p className="mt-1 text-sm text-[#64748B]">
        {interview.candidateName} · {interview.interviewType}
      </p>

      <div className="mt-4 space-y-3">
        <div>
          <div className="text-xs text-[#64748B]">Current start</div>
          <div className="mt-1 rounded-xl bg-[#F8FAFC] px-4 py-2.5 text-sm font-medium text-[#0F2942]">
            {interview.time}
          </div>
        </div>
        <div>
          <div className="text-xs text-[#64748B]">New time</div>
          <div className="mt-1 rounded-xl bg-[#F8FAFC] px-4 py-2.5 text-sm font-medium text-[#0F2942]">
            {interview.rescheduleNewTime ?? "11:00 AM"} · Until{" "}
            {interview.rescheduleNewEnd ?? "11:45 AM"}
          </div>
          <div className="mt-1 text-xs text-[#64748B]">
            Tuesday, June 23 · Eastern Time · Same interviewer
          </div>
        </div>
      </div>

      <div className="mt-6 flex items-center justify-end gap-3">
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg border border-[#E2E8F0] px-4 py-2 text-sm font-medium text-[#0F2942] hover:bg-[#F8FAFC]"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={() => onPreviewNewTime(interview)}
          className="rounded-lg bg-[#0D7A6F] px-5 py-2 text-sm font-semibold text-white hover:bg-[#0A635A]"
        >
          Preview new time
        </button>
      </div>
    </Modal>
  );
}

export function NewTimePreviewModal({
  interview,
  open,
  onClose,
}: {
  interview: HrInterview | null;
  open: boolean;
  onClose: () => void;
}) {
  if (!interview) return null;

  return (
    <Modal open={open} onClose={onClose} maxWidth="max-w-[460px]">
      <h2 className="text-[20px] font-bold text-[#0F2942]">New time preview</h2>
      <p className="mt-2 text-sm font-medium text-[#0F2942]">
        {interview.candidateName} · Tuesday, June 23
      </p>
      <p className="mt-1 text-sm font-semibold text-[#0D7A6F]">
        {interview.rescheduleNewTime ?? "11:00"} –{" "}
        {interview.rescheduleNewEnd ?? "11:45 AM"} ET
      </p>
      <p className="mt-3 text-xs text-[#64748B]">
        Prototype preview only. No calendar changes are made and no
        notifications are sent.
      </p>
      <div className="mt-5">
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg bg-[#0D7A6F] px-5 py-2 text-sm font-semibold text-white hover:bg-[#0A635A]"
        >
          Back to interviews
        </button>
      </div>
    </Modal>
  );
}

export function VideoMeetingModal({
  interview,
  open,
  onClose,
}: {
  interview: HrInterview | null;
  open: boolean;
  onClose: () => void;
}) {
  if (!interview) return null;

  return (
    <Modal open={open} onClose={onClose} maxWidth="max-w-[520px]">
      <h2 className="text-[22px] font-bold text-[#0F2942]">Video meeting</h2>
      <p className="mt-1 text-sm font-medium text-[#0F2942]">
        {interview.candidateName} · {interview.interviewType}
      </p>
      <div className="mt-4 rounded-xl bg-[#F8FAFC] p-4">
        <div className="text-xs text-[#64748B]">Starts</div>
        <div className="mt-0.5 text-sm font-semibold text-[#0F2942]">
          {interview.time}
        </div>
        <p className="mt-2 text-xs text-[#64748B]">
          This is a prototype preview. A live meeting link will appear here in
          the connected product.
        </p>
      </div>
      <div className="mt-5">
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg bg-[#0D7A6F] px-5 py-2 text-sm font-semibold text-white hover:bg-[#0A635A]"
        >
          Back to interviews
        </button>
      </div>
    </Modal>
  );
}

export function ReviewOfferModal({
  offer,
  open,
  onClose,
  onApprove,
}: {
  offer: HrOffer | null;
  open: boolean;
  onClose: () => void;
  onApprove: (offer: HrOffer) => void;
}) {
  if (!offer) return null;

  return (
    <Modal open={open} onClose={onClose} maxWidth="max-w-[560px]">
      <div className="flex items-start justify-between gap-4">
        <h2 className="text-[24px] font-bold text-[#0F2942]">Review offer</h2>
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg border border-[#E2E8F0] px-4 py-1.5 text-sm font-medium text-[#0F2942] hover:bg-[#F8FAFC]"
        >
          Close
        </button>
      </div>

      <div className="mt-4">
        <div className="text-[22px] font-bold text-[#0F2942]">
          {offer.candidateName}
        </div>
        <div className="mt-0.5 text-sm text-[#64748B]">{offer.role}</div>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-4">
        <div>
          <div className="text-xs text-[#64748B]">Annual salary</div>
          <div className="mt-1.5 rounded-xl bg-[#F8FAFC] px-4 py-3 text-sm font-medium text-[#0F2942]">
            {offer.annualSalary} USD
          </div>
        </div>
        <div>
          <div className="text-xs text-[#64748B]">Start date</div>
          <div className="mt-1.5 rounded-xl bg-[#F8FAFC] px-4 py-3 text-sm font-medium text-[#0F2942]">
            {offer.startDate}
          </div>
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between rounded-xl bg-[#F8FAFC] px-4 py-3 text-sm">
        <span className="text-[#64748B]">Status</span>
        <span className="font-semibold text-[#0F2942]">{offer.status}</span>
      </div>

      <p className="mt-4 text-xs text-[#64748B]">
        Sample compensation data · {offer.employmentType}
      </p>

      <div className="mt-6 flex justify-end gap-3">
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg border border-[#E2E8F0] px-4 py-2.5 text-sm font-medium text-[#0F2942] hover:bg-[#F8FAFC]"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={() => onApprove(offer)}
          className="rounded-lg bg-[#0D7A6F] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0A635A]"
        >
          Review approval
        </button>
      </div>
    </Modal>
  );
}

export function OfferReadyApprovalModal({
  offer,
  open,
  onClose,
  onSendOffer,
}: {
  offer: HrOffer | null;
  open: boolean;
  onClose: () => void;
  onSendOffer: (offer: HrOffer) => void;
}) {
  if (!offer) return null;

  return (
    <Modal open={open} onClose={onClose} maxWidth="max-w-[460px]">
      <div className="flex items-center gap-2 text-[22px] font-bold text-[#0D7A6F]">
        <Check className="h-6 w-6" />
        Ready for approval
      </div>
      <p className="mt-3 text-sm leading-relaxed text-[#475569]">
        {offer.candidateName}&apos;s offer has been reviewed and is ready for
        your approval.
      </p>
      <p className="mt-2 text-xs text-[#64748B]">
        Prototype preview only. This does not approve or send an offer, and no
        hiring data is changed.
      </p>
      <div className="mt-5 flex items-center gap-3">
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg border border-[#E2E8F0] px-4 py-2 text-sm font-medium text-[#0F2942] hover:bg-[#F8FAFC]"
        >
          Close
        </button>
        <button
          type="button"
          onClick={() => onSendOffer(offer)}
          className="rounded-lg bg-[#0D7A6F] px-5 py-2 text-sm font-semibold text-white hover:bg-[#0A635A]"
        >
          Send offer
        </button>
      </div>
    </Modal>
  );
}

export function CreateOfferModal({
  open,
  onClose,
  onReviewDraft,
}: {
  open: boolean;
  onClose: () => void;
  onReviewDraft: () => void;
}) {
  return (
    <Modal open={open} onClose={onClose} maxWidth="max-w-[520px]">
      <h2 className="text-[24px] font-bold text-[#0F2942]">Create an offer</h2>
      <p className="mt-1 text-sm text-[#64748B]">
        Start with your existing draft offer.
      </p>

      <div className="mt-5 space-y-4">
        <div>
          <div className="text-xs font-medium text-[#64748B]">Candidate</div>
          <div className="mt-1.5 rounded-xl bg-[#F8FAFC] px-4 py-3 text-sm font-medium text-[#0F2942]">
            Oliver Scott · QA Engineer
          </div>
        </div>
        <div>
          <div className="text-xs font-medium text-[#64748B]">Compensation</div>
          <div className="mt-1.5 rounded-xl bg-[#F8FAFC] px-4 py-3 text-sm font-medium text-[#0F2942]">
            $115,000 USD / year
          </div>
        </div>
        <div>
          <div className="text-xs font-medium text-[#64748B]">Start date</div>
          <div className="mt-1.5 rounded-xl bg-[#F8FAFC] px-4 py-3 text-sm font-medium text-[#0F2942]">
            Aug 3, 2026
          </div>
        </div>
      </div>

      <div className="mt-6 flex items-center gap-3">
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg border border-[#E2E8F0] px-4 py-2.5 text-sm font-medium text-[#0F2942] hover:bg-[#F8FAFC]"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={onReviewDraft}
          className="rounded-lg bg-[#0D7A6F] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0A635A]"
        >
          Review draft
        </button>
      </div>
    </Modal>
  );
}
