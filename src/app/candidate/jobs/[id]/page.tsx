"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { CandidateShell } from "@/components/candidate/CandidateShell";
import { StatusPill } from "@/components/Badges";
import { useCandidateJobs } from "@/hooks/useRecruitmentQueries";

function CandidateJobDetailContent() {
  const params = useParams<{ id: string }>();
  const { data: jobs = [] } = useCandidateJobs();
  const job = jobs.find((j) => j.id === params.id) ?? jobs[0];
  const [applied, setApplied] = useState(false);

  if (!job) return null;

  return (
    <CandidateShell>
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-[28px] font-bold tracking-tight text-[#0F2942]">
            {job.title}
          </h1>
          <p className="mt-0.5 text-[14px] text-[#64748B]">
            {job.company} · {job.department} · {job.location} · {job.workMode}
          </p>
        </div>

        <Link
          href="/candidate/jobs"
          className="self-start rounded-lg border border-[#E2E8F0] bg-white px-4 py-2 text-sm font-medium text-[#0F2942] hover:bg-[#F8FAFC] sm:self-auto"
        >
          Back to jobs
        </Link>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-5 rounded-xl border border-[#E2E8F0] bg-white p-6 lg:col-span-2">
          <div>
            <h2 className="text-base font-bold text-[#0F2942]">
              About the role
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#64748B]">
              {job.about}
            </p>
          </div>
          <hr className="border-[#E2E8F0]" />
          <div>
            <h2 className="text-base font-bold text-[#0F2942]">
              What you&apos;ll do
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#64748B]">
              {job.whatYoullDo}
            </p>
          </div>
          <div>
            <h2 className="text-base font-bold text-[#0F2942]">
              What you&apos;ll bring
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#64748B]">
              {job.whatYoullBring}
            </p>
          </div>
        </div>

        <div className="self-start rounded-xl border border-[#E2E8F0] bg-white p-6">
          <h2 className="text-base font-bold text-[#0F2942]">
            Apply for this role
          </h2>
          <p className="mt-1.5 text-xs leading-relaxed text-[#64748B]">
            You&apos;ll verify your resume before submitting your application.
          </p>
          <div className="mt-3">
            <StatusPill label="Open" />
          </div>
          <button
            type="button"
            onClick={() => setApplied(true)}
            className="mt-4 rounded-lg bg-[#0D7A6F] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0A635A]"
          >
            {applied ? "Application started" : "Apply now"}
          </button>
        </div>
      </div>
    </CandidateShell>
  );
}

export default function CandidateJobDetailPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F8FAFC]" />}>
      <CandidateJobDetailContent />
    </Suspense>
  );
}
