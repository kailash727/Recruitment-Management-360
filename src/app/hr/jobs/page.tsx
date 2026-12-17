"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowRight, CheckCircle2, LayoutTemplate, Plus } from "lucide-react";
import { HrShell } from "@/components/hr/HrShell";
import { HrSearchBar } from "@/components/hr/HrSearchBar";
import { StatusPill } from "@/components/Badges";
import { useHrCandidates, useHrJobs } from "@/hooks/useRecruitmentQueries";

function HrJobsContent() {
  const searchParams = useSearchParams();
  const { data: jobs = [] } = useHrJobs();
  const { data: candidates = [] } = useHrCandidates();
  const [search, setSearch] = useState("");
  const [locationFilter, setLocationFilter] = useState("");
  const [workModeFilter, setWorkModeFilter] = useState("All modes");
  const [departmentFilter, setDepartmentFilter] = useState("All departments");
  const [statusFilter, setStatusFilter] = useState(
    searchParams.get("status") === "saved-draft" ? "Draft" : "Status: Active"
  );

  const createdId = searchParams.get("created");
  const createdStatus = searchParams.get("status");
  const createdJob = createdId ? jobs.find((j) => j.id === createdId) : undefined;

  const departments = [
    "All departments",
    ...Array.from(new Set(jobs.map((j) => j.department))),
  ];

  const activeJobsCount = jobs.filter(
    (j) => !["Draft", "Closed", "Cancelled"].includes(j.hiringStatus)
  ).length;
  const draftJobsCount = jobs.filter((j) => j.hiringStatus === "Draft").length;

  const filtered = jobs.filter((job) => {
    const q = search.trim().toLowerCase();
    const loc = locationFilter.trim().toLowerCase();
    const matchesSearch =
      !q ||
      `${job.title} ${job.department} ${job.summary} ${job.requirements} ${job.clientName ?? ""}`
        .toLowerCase()
        .includes(q);
    const matchesLoc =
      !loc ||
      `${job.location} ${job.workMode}`.toLowerCase().includes(loc);
    const matchesMode =
      workModeFilter === "All modes" || job.workMode === workModeFilter;
    const matchesDept =
      departmentFilter === "All departments" ||
      job.department === departmentFilter;
    const matchesStatus =
      statusFilter === "All statuses"
        ? true
        : statusFilter === "Draft"
        ? job.hiringStatus === "Draft"
        : !["Draft", "Closed", "Cancelled"].includes(job.hiringStatus);
    return (
      matchesSearch &&
      matchesLoc &&
      matchesMode &&
      matchesDept &&
      matchesStatus
    );
  });

  const createdBannerText = (() => {
    if (!createdJob) return null;
    if (createdStatus === "published-boards") {
      return `"${createdJob.title}" has been saved and published on external job boards and the candidate board.`;
    }
    if (createdStatus === "published-career") {
      return `"${createdJob.title}" is now live on your Career Site.`;
    }
    if (createdStatus === "published-both") {
      return `"${createdJob.title}" is published on your Career Site and Free Job Boards.`;
    }
    if (createdStatus === "saved-draft") {
      return `"${createdJob.title}" was saved as a Draft.`;
    }
    return `"${createdJob.title}" has been saved to your HR job openings.`;
  })();

  return (
    <HrShell searchValue={search} onSearchChange={setSearch}>
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-[28px] font-bold tracking-tight text-[#0F2942]">
            Active jobs
          </h1>
          <p className="mt-0.5 text-[14px] text-[#64748B]">
            Manage open roles and keep every search moving.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 self-start sm:self-auto">
          <Link
            href="/hr/jobs/layout"
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-3.5 py-2 text-[13px] font-semibold text-[#0F2942] hover:bg-[#F8FAFC]"
          >
            <LayoutTemplate className="h-4 w-4 text-[#64748B]" />
            Page layout
          </Link>
          <Link
            href="/hr/jobs/new"
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#0D7A6F] px-4 py-2 text-[13.5px] font-semibold text-white hover:bg-[#0A635A]"
          >
            <Plus className="h-4 w-4" />
            Post a job
          </Link>
        </div>
      </div>

      {createdBannerText && createdJob && (
        <div className="mt-4 flex flex-col justify-between gap-3 rounded-xl border border-[#D1FAE5] bg-[#ECFDF5] px-4 py-3 text-xs text-[#065F46] sm:flex-row sm:items-center">
          <div className="flex items-center gap-2 font-medium">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-[#0D7A6F]" />
            <span>{createdBannerText}</span>
          </div>
          <div className="flex items-center gap-3 font-semibold">
            <Link
              href={`/hr/jobs/${createdJob.id}`}
              className="text-[#0D7A6F] hover:underline"
            >
              View job details
            </Link>
            {createdStatus?.startsWith("published-") && (
              <Link
                href="/candidate/jobs"
                className="text-[#0F2942] hover:underline"
              >
                View on Candidate Board →
              </Link>
            )}
          </div>
        </div>
      )}

      {/* Indeed-style Job Search Bar */}
      <div className="mt-6">
        <HrSearchBar
          query={search}
          onQueryChange={setSearch}
          location={locationFilter}
          onLocationChange={setLocationFilter}
          queryPlaceholder="Job title, keywords, or department"
          buttonLabel="Find jobs"
          candidates={candidates}
          jobs={jobs}
        />
      </div>

      {/* KPI Row */}
      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-5">
          <div className="text-[13px] text-[#64748B]">Active jobs</div>
          <div className="mt-2 text-[28px] font-bold text-[#0F2942]">
            {activeJobsCount}
          </div>
          <div className="mt-2 text-xs text-[#64748B]">
            Across {Math.max(1, departments.length - 1)} departments
          </div>
        </div>
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-5">
          <div className="text-[13px] text-[#64748B]">Draft openings</div>
          <div className="mt-2 text-[28px] font-bold text-[#0F2942]">
            {draftJobsCount}
          </div>
          <div className="mt-2 text-xs text-[#64748B]">
            Ready to review &amp; publish
          </div>
        </div>
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-5">
          <div className="text-[13px] text-[#64748B]">Total applicants</div>
          <div className="mt-2 text-[28px] font-bold text-[#0F2942]">1,284</div>
          <div className="mt-2 text-xs font-semibold text-[#0D7A6F]">
            +18.6% vs. last month
          </div>
        </div>
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-5">
          <div className="text-[13px] text-[#64748B]">Average time open</div>
          <div className="mt-2 text-[28px] font-bold text-[#0F2942]">
            18 days
          </div>
          <div className="mt-2 text-xs text-[#64748B]">
            4 days faster than last month
          </div>
        </div>
      </div>

      {/* Job Postings Table Card */}
      <div className="mt-6 rounded-xl border border-[#E2E8F0] bg-white">
        <div className="flex flex-col justify-between gap-3 p-5 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-base font-bold text-[#0F2942]">
              Job postings
            </h2>
            <p className="mt-0.5 text-xs text-[#64748B]">
              {activeJobsCount} active roles · {jobs.length} total openings
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <select
              value={workModeFilter}
              onChange={(e) => setWorkModeFilter(e.target.value)}
              className="rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-xs font-medium text-[#0F2942] focus:outline-none"
            >
              <option value="All modes">All work modes</option>
              <option value="Remote">Remote</option>
              <option value="Hybrid">Hybrid</option>
              <option value="On-site">On-site</option>
            </select>
            <select
              value={departmentFilter}
              onChange={(e) => setDepartmentFilter(e.target.value)}
              className="rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-xs font-medium text-[#0F2942] focus:outline-none"
            >
              {departments.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-xs font-medium text-[#0F2942] focus:outline-none"
            >
              <option value="Status: Active">Status: Active</option>
              <option value="Draft">Status: Draft</option>
              <option value="All statuses">All statuses</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-y border-[#E2E8F0] bg-[#F8FAFC] text-[11px] font-semibold tracking-wider text-[#64748B] uppercase">
                <th className="px-5 py-3">Role</th>
                <th className="px-4 py-3">Applicants</th>
                <th className="px-4 py-3">Hiring status</th>
                <th className="px-4 py-3">Posted</th>
                <th className="px-4 py-3">Priority</th>
                <th className="px-5 py-3 text-right" />
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {filtered.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-5 py-8 text-center text-xs text-[#64748B]"
                  >
                    No job postings match the current filters.
                  </td>
                </tr>
              ) : (
                filtered.map((job) => (
                  <tr key={job.id} className="hover:bg-[#F8FAFC]/70">
                    <td className="px-5 py-4">
                      <Link
                        href={`/hr/jobs/${job.id}`}
                        className="text-sm font-bold text-[#0F2942] hover:text-[#0D7A6F]"
                      >
                        {job.title}
                      </Link>
                      <div className="mt-0.5 text-xs text-[#64748B]">
                        {job.clientName ? `${job.clientName} · ` : ""}
                        {job.department} · {job.location} · {job.workMode}
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <div className="text-sm font-bold text-[#0F2942]">
                        {job.applicants}
                      </div>
                      <Link
                        href={`/hr/jobs/${job.id}`}
                        className="text-xs text-[#64748B] hover:text-[#0D7A6F]"
                      >
                        View pipeline
                      </Link>
                    </td>
                    <td className="px-4 py-4">
                      <StatusPill label={job.hiringStatus} />
                    </td>
                    <td className="px-4 py-4 text-xs text-[#64748B]">
                      {job.postedDate}
                    </td>
                    <td className="px-4 py-4">
                      <StatusPill label={job.priority} />
                    </td>
                    <td className="px-5 py-4 text-right">
                      <Link
                        href={`/hr/jobs/${job.id}`}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#0D7A6F] hover:underline"
                      >
                        View candidates <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="flex items-center justify-between border-t border-[#E2E8F0] px-5 py-3.5 text-xs text-[#64748B]">
          <span>
            Showing {filtered.length} of {jobs.length} job openings
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              className="rounded-lg border border-[#E2E8F0] px-3 py-1.5 font-medium text-[#0F2942] hover:bg-[#F8FAFC]"
            >
              Previous
            </button>
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#E6F4F1] font-semibold text-[#0D7A6F]">
              1
            </span>
            <button
              type="button"
              className="rounded-lg border border-[#E2E8F0] px-3 py-1.5 font-medium text-[#0F2942] hover:bg-[#F8FAFC]"
            >
              Next
            </button>
          </div>
        </div>
      </div>

      {/* Bottom Tip Banner */}
      <div className="mt-6 rounded-xl border border-[#D1FAE5] bg-[#ECFDF5]/60 p-5">
        <div className="text-sm font-bold text-[#0F2942]">
          A clearer brief brings better matches
        </div>
        <p className="mt-1 text-xs text-[#64748B]">
          Keep role requirements current so your recruiting team can focus on
          the candidates who fit best.
        </p>
      </div>
    </HrShell>
  );
}

export default function HrJobsPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F8FAFC]" />}>
      <HrJobsContent />
    </Suspense>
  );
}
