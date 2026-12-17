"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowUpRight, Plus } from "lucide-react";
import { HrShell } from "@/components/hr/HrShell";
import { StatusPill } from "@/components/Badges";
import {
  InvitationReadyModal,
  ScheduleInterviewModal,
} from "@/components/hr/HrModals";
import { useHrCandidates } from "@/hooks/useRecruitmentQueries";

function HrCandidateProfileContent() {
  const params = useParams<{ id: string }>();
  const { data: candidates = [] } = useHrCandidates();
  const candidate = candidates.find((c) => c.id === params.id) ?? candidates[0];
  const [scheduleOpen, setScheduleOpen] = useState(false);
  const [invitedOpen, setInvitedOpen] = useState(false);

  if (!candidate) return null;

  return (
    <HrShell>
      <div className="text-[11px] font-semibold tracking-wider text-[#0D7A6F] uppercase">
        <Link href="/hr" className="hover:underline">
          RECRUITMENT
        </Link>{" "}
        /{" "}
        <Link href="/hr/candidates" className="hover:underline">
          CANDIDATES
        </Link>{" "}
        / PROFILE
      </div>
      <h1 className="mt-1 text-[28px] font-bold tracking-tight text-[#0F2942]">
        Candidate profile
      </h1>
      <p className="mt-0.5 text-[14px] text-[#64748B]">
        Review application evidence, manage next steps, and collaborate
        privately.
      </p>

      {/* Top Profile Header Card */}
      <div className="mt-6 rounded-xl border border-[#E2E8F0] bg-white p-5">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-[#0F2942] text-lg font-bold text-white">
              {candidate.name
                .split(" ")
                .map((n) => n[0])
                .join("")}
            </div>
            <div>
              <h2 className="text-[22px] font-bold text-[#0F2942]">
                {candidate.name}
              </h2>
              <div className="text-sm text-[#475569]">
                {candidate.role}
                {candidate.currentCompany ? ` · ${candidate.currentCompany}` : ""}
              </div>
              <div className="mt-0.5 text-xs text-[#64748B]">
                {candidate.location}
                {candidate.workMode ? ` (${candidate.workMode})` : ""} ·{" "}
                {candidate.experience} of experience · Applied{" "}
                {candidate.appliedDate}
              </div>
              {(candidate.noticePeriod || candidate.expectedSalary) && (
                <div className="mt-1 flex flex-wrap gap-2 text-[11.5px] text-[#475569]">
                  {candidate.noticePeriod && (
                    <span className="rounded bg-[#F1F5F9] px-2 py-0.5 font-medium">
                      Notice: {candidate.noticePeriod}
                    </span>
                  )}
                  {candidate.expectedSalary && (
                    <span className="rounded bg-[#F1F5F9] px-2 py-0.5 font-medium">
                      Expected: {candidate.expectedSalary}
                    </span>
                  )}
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <StatusPill label={candidate.stage} />
            <span className="rounded-md bg-[#E6F4F1] px-2.5 py-1 text-xs font-semibold text-[#0D7A6F]">
              {candidate.aiMatch}% role match
            </span>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-2.5 border-t border-[#F1F5F9] pt-4">
          <button
            type="button"
            onClick={() => setScheduleOpen(true)}
            className="rounded-lg bg-[#0D7A6F] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0A635A]"
          >
            Schedule interview
          </button>
          <button
            type="button"
            className="rounded-lg border border-[#E2E8F0] bg-white px-4 py-2 text-xs font-semibold text-[#0F2942] hover:bg-[#F8FAFC]"
          >
            Shortlist
          </button>
          <button
            type="button"
            className="rounded-lg border border-[#E2E8F0] bg-white px-4 py-2 text-xs font-semibold text-[#0F2942] hover:bg-[#F8FAFC]"
          >
            Move to next stage
          </button>
          <button
            type="button"
            className="rounded-lg border border-[#E2E8F0] bg-white px-4 py-2 text-xs font-semibold text-[#0F2942] hover:bg-[#F8FAFC]"
          >
            Send message
          </button>
          <button
            type="button"
            className="rounded-lg border border-[#FECACA] bg-white px-4 py-2 text-xs font-semibold text-[#B91C1C] hover:bg-[#FEF2F2]"
          >
            Reject
          </button>
        </div>
      </div>

      {/* 2-Col Body */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <div className="rounded-xl border border-[#E2E8F0] bg-white p-5">
            <h3 className="text-base font-bold text-[#0F2942]">About</h3>
            <p className="mt-2 text-sm leading-relaxed text-[#475569]">
              {candidate.summary}
            </p>
            <h4 className="mt-5 text-sm font-bold text-[#0F2942]">
              Technical skills
            </h4>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {candidate.skills.map((skill) => (
                <span
                  key={skill}
                  className="rounded-lg bg-[#F1F5F9] px-3 py-1 text-xs font-medium text-[#334155]"
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-[#E2E8F0] bg-white p-5">
            <h3 className="text-base font-bold text-[#0F2942]">
              Work experience
            </h3>
            <div className="mt-4 space-y-4">
              <div>
                <div className="text-sm font-bold text-[#0F2942]">
                  Senior Product Designer · Northline Studio
                </div>
                <div className="text-xs font-medium text-[#0D7A6F]">
                  Mar 2022 – Present
                </div>
                <p className="mt-1 text-xs text-[#64748B]">
                  Led a design system rollout and redesigned onboarding workflows
                  with research and engineering.
                </p>
              </div>
              <div>
                <div className="text-sm font-bold text-[#0F2942]">
                  Product Designer · Fieldwork Labs
                </div>
                <div className="text-xs font-medium text-[#0D7A6F]">
                  Jun 2019 – Feb 2022
                </div>
                <p className="mt-1 text-xs text-[#64748B]">
                  Designed core workflows and prototyped new product features
                  from discovery through launch.
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-[#E2E8F0] bg-white p-5">
            <h3 className="text-base font-bold text-[#0F2942]">Education</h3>
            <div className="mt-3 text-sm font-bold text-[#0F2942]">
              BFA, Interaction Design · Parsons School of Design
            </div>
            <div className="text-xs text-[#64748B]">2015 – 2019</div>

            <h3 className="mt-5 text-base font-bold text-[#0F2942]">Projects</h3>
            <div className="mt-2 space-y-2 text-xs">
              <div>
                <div className="font-bold text-[#0F2942]">
                  Northline component library
                </div>
                <div className="text-[#64748B]">
                  Accessible component patterns and contribution guidelines.
                </div>
              </div>
              <div>
                <div className="font-bold text-[#0F2942]">
                  Guided onboarding
                </div>
                <div className="text-[#64748B]">
                  Research-led prototype for a clearer first-run experience.
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="rounded-xl border border-[#E2E8F0] bg-white p-5">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-[#0F2942]">
                Contact information
              </h3>
              <span className="rounded bg-[#F3E8FF] px-2 py-0.5 text-[10px] font-semibold text-[#7E22CE] uppercase">
                RECRUITER ONLY
              </span>
            </div>
            <p className="mt-1 text-xs text-[#64748B]">
              Visible to assigned recruiting team members.
            </p>
            <div className="mt-3 space-y-1.5 text-xs">
              <div className="font-medium text-[#0F2942]">
                {candidate.email}
              </div>
              <div className="text-[#475569]">{candidate.phone}</div>
              <div className="pt-1 font-medium text-[#0D7A6F]">
                Portfolio ↗ {candidate.portfolioUrl}
              </div>
              <div className="font-medium text-[#0D7A6F]">
                GitHub ↗ {candidate.githubUrl}
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-[#E2E8F0] bg-white p-5">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-[#0F2942]">
                Uploaded resume
              </h3>
              <button
                type="button"
                className="rounded-lg border border-[#E2E8F0] px-2.5 py-1 text-xs font-medium text-[#0F2942] hover:bg-[#F8FAFC]"
              >
                Download PDF
              </button>
            </div>
            <div className="mt-3 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3 text-xs">
              <div className="font-bold text-[#0F2942] uppercase">
                {candidate.name}
              </div>
              <div className="text-[11px] text-[#64748B]">
                {candidate.role.toUpperCase()}
              </div>
              <div className="mt-2 font-semibold text-[#0D7A6F]">
                EXPERIENCE
              </div>
              <div className="text-[11px] text-[#475569]">
                Northline Studio · Senior Product Designer
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-[#E2E8F0] bg-white p-5">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-[#0F2942]">
                AI resume analysis
              </h3>
              <span className="rounded bg-[#E6F4F1] px-2 py-0.5 text-[11px] font-semibold text-[#0D7A6F]">
                {candidate.aiMatch}% MATCH
              </span>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-[#475569]">
              {candidate.matchReason}. {candidate.eligibilityNote}.
            </p>
          </div>

          <div className="rounded-xl border border-[#E2E8F0] bg-white p-5">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-[#0F2942]">
                Internal recruiter notes
              </h3>
              <span className="rounded bg-[#F3E8FF] px-2 py-0.5 text-[10px] font-semibold text-[#7E22CE] uppercase">
                PRIVATE
              </span>
            </div>
            <p className="mt-2 text-xs text-[#64748B]">
              Ask about design system adoption and how she measured onboarding
              improvements.
            </p>
            <button
              type="button"
              className="mt-3 inline-flex items-center gap-1 rounded-lg border border-[#E2E8F0] px-3 py-1.5 text-xs font-semibold text-[#0F2942] hover:bg-[#F8FAFC]"
            >
              <Plus className="h-3.5 w-3.5" />
              Add internal note
            </button>
          </div>
        </div>
      </div>

      <ScheduleInterviewModal
        candidate={scheduleOpen ? candidate : null}
        open={scheduleOpen}
        onClose={() => setScheduleOpen(false)}
        onPreviewInvitation={() => {
          setScheduleOpen(false);
          setInvitedOpen(true);
        }}
      />
      <InvitationReadyModal
        candidate={invitedOpen ? candidate : null}
        open={invitedOpen}
        onClose={() => setInvitedOpen(false)}
      />
    </HrShell>
  );
}

export default function HrCandidateProfilePage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F8FAFC]" />}>
      <HrCandidateProfileContent />
    </Suspense>
  );
}
