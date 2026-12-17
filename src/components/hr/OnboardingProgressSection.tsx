"use client";

import React, { useMemo, useState } from "react";
import {
  CheckCircle2,
  Clock,
  Download,
  Filter,
  Mail,
  MoreHorizontal,
  Send,
} from "lucide-react";

type OnboardingStageKey = "submission" | "verification" | "offer-release";
type OnboardingRowStatus = "Closed" | "Pending" | "In Review";

interface OnboardingRecord {
  id: string;
  name: string;
  department: string;
  joiningDate: string;
  submissionDate: string;
  stage: OnboardingStageKey;
  status: OnboardingRowStatus;
}

const INITIAL_RECORDS: OnboardingRecord[] = [
  {
    id: "ob-1",
    name: "Ethan Bailey",
    department: "Finance",
    joiningDate: "31/07/2026",
    submissionDate: "--",
    stage: "submission",
    status: "Closed",
  },
  {
    id: "ob-2",
    name: "Dan Henderson",
    department: "Information Technology",
    joiningDate: "12/08/2026",
    submissionDate: "--",
    stage: "submission",
    status: "Closed",
  },
  {
    id: "ob-3",
    name: "Daniel Kim",
    department: "Engineering",
    joiningDate: "13/07/2026",
    submissionDate: "Today",
    stage: "submission",
    status: "Closed",
  },
  {
    id: "ob-4",
    name: "Grace Wilson",
    department: "Customer Success",
    joiningDate: "13/07/2026",
    submissionDate: "Today",
    stage: "offer-release",
    status: "Pending",
  },
  {
    id: "ob-5",
    name: "Maya Thompson",
    department: "Analytics",
    joiningDate: "20/07/2026",
    submissionDate: "Yesterday",
    stage: "verification",
    status: "In Review",
  },
  {
    id: "ob-6",
    name: "Benjamin Carter",
    department: "Operations",
    joiningDate: "13/07/2026",
    submissionDate: "Today",
    stage: "offer-release",
    status: "Closed",
  },
];

const STAGES: {
  key: OnboardingStageKey;
  title: string;
  percent: number;
  closedCount: number;
  totalCount: number;
  tableClosed: number;
  tableTotal: number;
  tablePercent: number;
  ringColor: string;
  trackBg: string;
}[] = [
  {
    key: "submission",
    title: "Document submission",
    percent: 82,
    closedCount: 104,
    totalCount: 120,
    tableClosed: 94,
    tableTotal: 128,
    tablePercent: 73,
    ringColor: "#22C55E",
    trackBg: "#F0FDF4",
  },
  {
    key: "verification",
    title: "Document verification",
    percent: 7,
    closedCount: 9,
    totalCount: 128,
    tableClosed: 9,
    tableTotal: 128,
    tablePercent: 7,
    ringColor: "#EF4444",
    trackBg: "#FEF2F2",
  },
  {
    key: "offer-release",
    title: "Offer release",
    percent: 64,
    closedCount: 77,
    totalCount: 120,
    tableClosed: 77,
    tableTotal: 120,
    tablePercent: 64,
    ringColor: "#F97316",
    trackBg: "#FFF7ED",
  },
];

function ProgressRing({
  percent,
  size,
  strokeWidth,
  color,
  bgColor,
}: {
  percent: number;
  size: number;
  strokeWidth: number;
  color: string;
  bgColor: string;
}) {
  const r = (size - strokeWidth) / 2;
  const c = 2 * Math.PI * r;
  const offset = c * (1 - percent / 100);
  return (
    <div
      className="relative flex items-center justify-center rounded-full"
      style={{ width: size, height: size, backgroundColor: bgColor }}
    >
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="#E2E8F0"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeDasharray={c}
          strokeDashoffset={offset}
          strokeLinecap="round"
        />
      </svg>
      <span className="absolute text-sm font-bold text-[#0F2942]">
        {percent}%
      </span>
    </div>
  );
}

export function OnboardingProgressSection() {
  const [selectedStage, setSelectedStage] =
    useState<OnboardingStageKey>("submission");
  const [records, setRecords] = useState<OnboardingRecord[]>(INITIAL_RECORDS);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [deptFilter, setDeptFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [actionToast, setActionToast] = useState<string | null>(null);
  const [welcomeViewed, setWelcomeViewed] = useState(true);

  const activeStageMeta =
    STAGES.find((s) => s.key === selectedStage) ?? STAGES[0];

  const departments = useMemo(
    () => ["All", ...Array.from(new Set(records.map((r) => r.department)))],
    [records]
  );

  const filteredRecords = records.filter((r) => {
    const matchesStage =
      selectedStage === "submission" ? true : r.stage === selectedStage;
    const matchesDept =
      deptFilter === "All" || r.department === deptFilter;
    const matchesStatus =
      statusFilter === "All" || r.status === statusFilter;
    return matchesStage && matchesDept && matchesStatus;
  });

  const handleDownloadCsv = () => {
    const header = "Name,Department,Joining Date,Submission Date,Status";
    const rows = filteredRecords.map(
      (r) =>
        `"${r.name}","${r.department}","${r.joiningDate}","${r.submissionDate}","${r.status}"`
    );
    const blob = new Blob([[header, ...rows].join("\n")], {
      type: "text/csv;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `onboarding_${selectedStage}_progress.csv`;
    a.click();
    URL.revokeObjectURL(url);
    setActionToast("Onboarding progress CSV downloaded.");
  };

  const markRowStatus = (id: string, status: OnboardingRowStatus) => {
    setRecords((prev) =>
      prev.map((r) =>
        r.id === id
          ? {
              ...r,
              status,
              submissionDate: status === "Closed" ? "Today" : r.submissionDate,
            }
          : r
      )
    );
    setOpenMenuId(null);
    setActionToast(`Updated onboarding status to ${status}.`);
  };

  return (
    <section className="mt-8 space-y-4">
      {/* Header Row */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-[20px] font-bold tracking-tight text-[#0F2942]">
            Onboarding progress
          </h2>
          <p className="mt-0.5 text-xs text-[#64748B]">
            Track document submission, verification, offer release, and welcome
            communication.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setFiltersOpen((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
              filtersOpen
                ? "border-[#0D7A6F] bg-[#E6F4F1] text-[#0D7A6F]"
                : "border-[#E2E8F0] bg-white text-[#0F2942] hover:bg-[#F8FAFC]"
            }`}
          >
            <Filter className="h-3.5 w-3.5" />
            Filters
          </button>
          <button
            type="button"
            onClick={handleDownloadCsv}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-3 py-1.5 text-xs font-semibold text-[#0F2942] hover:bg-[#F8FAFC]"
          >
            <Download className="h-3.5 w-3.5" />
            Download
          </button>
        </div>
      </div>

      {actionToast && (
        <div className="flex items-center justify-between rounded-xl border border-[#D1FAE5] bg-[#ECFDF5] px-4 py-2 text-xs font-medium text-[#065F46]">
          <span>{actionToast}</span>
          <button
            type="button"
            onClick={() => setActionToast(null)}
            className="font-semibold text-[#0D7A6F] hover:underline"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Visual Onboarding Pipeline Card */}
      <div className="rounded-xl border border-[#E2E8F0] bg-white p-6 shadow-2xs">
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-11">
          {/* Stage 1: Document submission */}
          <div className="relative flex flex-col items-center text-center lg:col-span-2">
            <button
              type="button"
              onClick={() => setSelectedStage("submission")}
              className={`group flex flex-col items-center rounded-xl p-2 transition-colors ${
                selectedStage === "submission"
                  ? "bg-[#F8FAFC]"
                  : "hover:bg-[#F8FAFC]"
              }`}
            >
              <span className="mb-3 text-xs font-bold text-[#0F2942]">
                Document submission
              </span>
              <ProgressRing
                percent={82}
                size={88}
                strokeWidth={5}
                color="#22C55E"
                bgColor="#F0FDF4"
              />
            </button>

            {selectedStage === "submission" && (
              <div className="mt-3 w-full max-w-[180px] rounded-xl border border-[#E2E8F0] bg-white p-3 text-left shadow-md">
                <div className="border-b border-[#F1F5F9] pb-1.5 text-xs font-bold text-[#0F2942]">
                  Document submission
                </div>
                <div className="mt-1.5 flex items-center justify-between text-xs">
                  <span className="text-[#64748B]">Closed</span>
                  <span className="font-bold text-[#0F2942]">104/120</span>
                </div>
              </div>
            )}
          </div>

          {/* Reminder 1 */}
          <div className="flex flex-col items-center justify-center pt-6 text-center lg:col-span-1">
            <button
              type="button"
              onClick={() =>
                setActionToast(
                  "Document submission reminder sent to pending candidates."
                )
              }
              title="Send document submission reminder"
              className="flex h-8 w-8 items-center justify-center rounded-full bg-[#2563EB] text-white shadow-xs transition-transform hover:scale-105"
            >
              <Clock className="h-4 w-4" />
            </button>
            <span className="mt-2 text-[11px] leading-tight text-[#64748B]">
              Document submission reminder
            </span>
          </div>

          {/* Stage 2: Document verification */}
          <div className="relative flex flex-col items-center text-center lg:col-span-2">
            <button
              type="button"
              onClick={() => setSelectedStage("verification")}
              className={`group flex flex-col items-center rounded-xl p-2 transition-colors ${
                selectedStage === "verification"
                  ? "bg-[#F8FAFC]"
                  : "hover:bg-[#F8FAFC]"
              }`}
            >
              <span className="mb-3 text-xs font-bold text-[#0F2942]">
                Document verification
              </span>
              <ProgressRing
                percent={7}
                size={68}
                strokeWidth={4}
                color="#EF4444"
                bgColor="#FEF2F2"
              />
            </button>

            {selectedStage === "verification" && (
              <div className="mt-3 w-full max-w-[180px] rounded-xl border border-[#E2E8F0] bg-white p-3 text-left shadow-md">
                <div className="border-b border-[#F1F5F9] pb-1.5 text-xs font-bold text-[#0F2942]">
                  Document verification
                </div>
                <div className="mt-1.5 flex items-center justify-between text-xs">
                  <span className="text-[#64748B]">Closed</span>
                  <span className="font-bold text-[#0F2942]">9/128</span>
                </div>
              </div>
            )}
          </div>

          {/* Reminder 2 */}
          <div className="flex flex-col items-center justify-center pt-6 text-center lg:col-span-1">
            <button
              type="button"
              onClick={() =>
                setActionToast(
                  "Document verification reminder sent to HR reviewers."
                )
              }
              title="Send verification reminder"
              className="flex h-8 w-8 items-center justify-center rounded-full bg-[#2563EB] text-white shadow-xs transition-transform hover:scale-105"
            >
              <Clock className="h-4 w-4" />
            </button>
            <span className="mt-2 text-[11px] leading-tight text-[#64748B]">
              Document submission reminder
            </span>
          </div>

          {/* Stage 3: Offer release */}
          <div className="relative flex flex-col items-center text-center lg:col-span-2">
            <button
              type="button"
              onClick={() => setSelectedStage("offer-release")}
              className={`group flex flex-col items-center rounded-xl p-2 transition-colors ${
                selectedStage === "offer-release"
                  ? "bg-[#F8FAFC]"
                  : "hover:bg-[#F8FAFC]"
              }`}
            >
              <span className="mb-3 text-xs font-bold text-[#0F2942]">
                Offer release
              </span>
              <ProgressRing
                percent={64}
                size={80}
                strokeWidth={4.5}
                color="#F97316"
                bgColor="#FFF7ED"
              />
            </button>

            {selectedStage === "offer-release" && (
              <div className="mt-3 w-full max-w-[180px] rounded-xl border border-[#E2E8F0] bg-white p-3 text-left shadow-md">
                <div className="border-b border-[#F1F5F9] pb-1.5 text-xs font-bold text-[#0F2942]">
                  Offer release
                </div>
                <div className="mt-1.5 flex items-center justify-between text-xs">
                  <span className="text-[#64748B]">Closed</span>
                  <span className="font-bold text-[#0F2942]">77/120</span>
                </div>
              </div>
            )}
          </div>

          {/* Welcome Message & Mail Node */}
          <div className="flex flex-col items-center pt-6 text-center lg:col-span-3">
            <div className="flex items-start gap-3">
              <div className="flex flex-col items-center">
                <button
                  type="button"
                  onClick={() => {
                    setWelcomeViewed(true);
                    setActionToast("Welcome email & message sent to new hires.");
                  }}
                  title="Send welcome message and mail"
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-[#2563EB] text-white shadow-xs transition-transform hover:scale-105"
                >
                  <Mail className="h-4 w-4" />
                </button>
                <span className="mt-2 max-w-[95px] text-[11px] leading-tight text-[#64748B]">
                  Welcome message and mail
                </span>
              </div>

              <div className="rounded-xl border border-[#E2E8F0] bg-white px-3.5 py-2.5 text-left shadow-xs">
                <div className="border-b border-[#F1F5F9] pb-1 text-xs font-bold text-[#0F2942]">
                  Welcome message
                </div>
                <div className="mt-1 flex items-center justify-between gap-4 text-xs">
                  <span className="text-[#475569]">
                    {welcomeViewed ? "Viewed" : "Scheduled"}
                  </span>
                  <span className="font-semibold text-[#0D7A6F]">100%</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Document Submission / Stage Table Card */}
      <div className="rounded-xl border border-[#E2E8F0] bg-white shadow-2xs">
        <div className="flex flex-col justify-between gap-3 border-b border-[#E2E8F0] px-5 py-4 sm:flex-row sm:items-center">
          <div className="flex flex-wrap items-center gap-4">
            <span className="text-sm font-bold text-[#0F2942]">
              {activeStageMeta.title}
            </span>
            <span className="text-xs font-bold text-[#0F2942]">
              {activeStageMeta.tableClosed}/{activeStageMeta.tableTotal}
            </span>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-[#0F2942]">
                {activeStageMeta.tablePercent}%
              </span>
              <div className="h-2 w-28 overflow-hidden rounded-full bg-[#E2E8F0]">
                <div
                  style={{ width: `${activeStageMeta.tablePercent}%` }}
                  className="h-full rounded-full bg-[#10B981]"
                />
              </div>
            </div>
          </div>

          {filtersOpen && (
            <div className="flex flex-wrap items-center gap-2">
              <select
                value={deptFilter}
                onChange={(e) => setDeptFilter(e.target.value)}
                className="rounded-lg border border-[#E2E8F0] bg-white px-2.5 py-1.5 text-xs font-medium text-[#0F2942] focus:outline-none"
              >
                {departments.map((d) => (
                  <option key={d} value={d}>
                    Dept: {d}
                  </option>
                ))}
              </select>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="rounded-lg border border-[#E2E8F0] bg-white px-2.5 py-1.5 text-xs font-medium text-[#0F2942] focus:outline-none"
              >
                <option value="All">Status: All</option>
                <option value="Closed">Closed</option>
                <option value="Pending">Pending</option>
                <option value="In Review">In Review</option>
              </select>
            </div>
          )}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-[11px] font-semibold tracking-wider text-[#64748B] uppercase">
                <th className="px-5 py-3">Name</th>
                <th className="px-4 py-3">Department</th>
                <th className="px-4 py-3">Joining date</th>
                <th className="px-4 py-3">Submission date</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1F5F9]">
              {filteredRecords.map((row) => (
                <tr key={row.id} className="hover:bg-[#EFF6FF]/40">
                  <td className="px-5 py-3 text-xs font-semibold text-[#2563EB]">
                    {row.name}
                  </td>
                  <td className="px-4 py-3 text-xs text-[#475569]">
                    {row.department}
                  </td>
                  <td className="px-4 py-3 text-xs text-[#475569]">
                    {row.joiningDate}
                  </td>
                  <td className="px-4 py-3 text-xs text-[#475569]">
                    {row.submissionDate}
                  </td>
                  <td className="px-4 py-3 text-xs">
                    {row.status === "Closed" ? (
                      <span className="inline-flex items-center gap-1.5 font-medium text-[#0F2942]">
                        <CheckCircle2 className="h-3.5 w-3.5 text-[#10B981]" />
                        Closed
                      </span>
                    ) : row.status === "In Review" ? (
                      <span className="inline-flex items-center gap-1.5 font-medium text-[#1D4ED8]">
                        <Clock className="h-3.5 w-3.5 text-[#2563EB]" />
                        In Review
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 font-medium text-[#B45309]">
                        <Clock className="h-3.5 w-3.5 text-[#F59E0B]" />
                        Pending
                      </span>
                    )}
                  </td>
                  <td className="relative px-5 py-3 text-right">
                    <button
                      type="button"
                      onClick={() =>
                        setOpenMenuId((prev) =>
                          prev === row.id ? null : row.id
                        )
                      }
                      aria-label={`Actions for ${row.name}`}
                      className="rounded-md p-1 text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#0F2942]"
                    >
                      <MoreHorizontal className="h-4 w-4" />
                    </button>

                    {openMenuId === row.id && (
                      <div className="absolute right-5 top-10 z-20 w-44 rounded-xl border border-[#E2E8F0] bg-white py-1 text-left shadow-lg">
                        <button
                          type="button"
                          onClick={() => markRowStatus(row.id, "Closed")}
                          className="block w-full px-3.5 py-1.5 text-xs font-medium text-[#0F2942] hover:bg-[#F8FAFC]"
                        >
                          Mark Closed
                        </button>
                        <button
                          type="button"
                          onClick={() => markRowStatus(row.id, "In Review")}
                          className="block w-full px-3.5 py-1.5 text-xs font-medium text-[#0F2942] hover:bg-[#F8FAFC]"
                        >
                          Move to In Review
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setOpenMenuId(null);
                            setActionToast(`Reminder sent to ${row.name}.`);
                          }}
                          className="flex w-full items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium text-[#2563EB] hover:bg-[#F8FAFC]"
                        >
                          <Send className="h-3 w-3" />
                          Send reminder
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
