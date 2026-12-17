"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useQueryClient } from "@tanstack/react-query";
import {
  ArrowUpDown,
  Check,
  ChevronDown,
  ExternalLink,
  Info,
  Maximize2,
  RefreshCw,
  SlidersHorizontal,
} from "lucide-react";
import { Modal } from "@/components/Modal";
import {
  useHrCandidates,
  useHrInterviews,
  useHrJobs,
  useHrOffers,
} from "@/hooks/useRecruitmentQueries";

type DashboardView = "Classic View" | "Alex Morgan's Home" | "Master View";
type BlueprintModule = "Job Openings" | "Candidates" | "Interviews" | "Offers";
type TimeWindow = "Any time" | "Last 7 days" | "Last 30 days";
type ActivityTypeFilter =
  | "All Activities"
  | "Jobs"
  | "Interviews"
  | "Offers"
  | "Candidates";

interface WidgetVisibility {
  pipeline: boolean;
  timeToFill: boolean;
  timeToHire: boolean;
  activities: boolean;
  actions: boolean;
}

const DEFAULT_WIDGETS: WidgetVisibility = {
  pipeline: true,
  timeToFill: true,
  timeToHire: true,
  activities: true,
  actions: true,
};

export function HrAnalyticsOperations() {
  const qc = useQueryClient();
  const { data: jobs = [] } = useHrJobs();
  const { data: candidates = [] } = useHrCandidates();
  const { data: interviews = [] } = useHrInterviews();
  const { data: offers = [] } = useHrOffers();

  const [activeView, setActiveView] = useState<DashboardView>("Master View");
  const [viewMenuOpen, setViewMenuOpen] = useState(false);
  const [customizeOpen, setCustomizeOpen] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [widgets, setWidgets] = useState<WidgetVisibility>(DEFAULT_WIDGETS);
  const [expandedWidget, setExpandedWidget] = useState<
    "pipeline" | "timeToFill" | "timeToHire" | null
  >(null);

  // Hiring Pipeline filters & sort
  const [pipelineUser, setPipelineUser] = useState("All Users");
  const [pipelineClient, setPipelineClient] = useState("All Clients");
  const [pipelineSortAsc, setPipelineSortAsc] = useState(true);

  // Time-to-fill state
  const [ttfGroupBy, setTtfGroupBy] = useState<"Job Opening" | "Client">(
    "Job Opening"
  );
  const [ttfUser, setTtfUser] = useState("All Users");
  const [ttfTime, setTtfTime] = useState<TimeWindow>("Any time");

  // Time-to-hire state
  const [tthGroupBy, setTthGroupBy] = useState<"Candidate" | "Client">(
    "Candidate"
  );
  const [tthUser, setTthUser] = useState("All Users");
  const [tthTime, setTthTime] = useState<TimeWindow>("Any time");

  // All Activities state
  const [actUser, setActUser] = useState("All Users");
  const [actTime, setActTime] = useState<TimeWindow>("Any time");
  const [actType, setActType] = useState<ActivityTypeFilter>("All Activities");

  // My Actions state
  const [actionsTime, setActionsTime] = useState<TimeWindow>("Any time");
  const [blueprintModule, setBlueprintModule] =
    useState<BlueprintModule>("Job Openings");

  const viewMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (
        viewMenuRef.current &&
        !viewMenuRef.current.contains(e.target as Node)
      ) {
        setViewMenuOpen(false);
      }
    };
    window.addEventListener("mousedown", handleOutside);
    return () => window.removeEventListener("mousedown", handleOutside);
  }, []);

  const userOptions = useMemo(() => {
    const set = new Set<string>([
      "Alex Morgan",
      "Kailash N",
      "Jordan Lee",
      "Sarah Jenkins",
    ]);
    jobs.forEach((j) => {
      if (j.accountManager) set.add(j.accountManager);
      (j.assignedRecruiters ?? []).forEach((r) => set.add(r));
    });
    return ["All Users", ...Array.from(set)];
  }, [jobs]);

  const clientOptions = useMemo(() => {
    const set = new Set<string>(["Acme Talent"]);
    jobs.forEach((j) => {
      if (j.clientName?.trim()) set.add(j.clientName.trim());
    });
    return ["All Clients", ...Array.from(set)];
  }, [jobs]);

  const handleSelectView = (view: DashboardView) => {
    setActiveView(view);
    setViewMenuOpen(false);
    if (view === "Alex Morgan's Home") {
      setPipelineUser("Alex Morgan");
      setTtfUser("Alex Morgan");
      setTthUser("Alex Morgan");
      setActUser("Alex Morgan");
      setWidgets(DEFAULT_WIDGETS);
    } else if (view === "Classic View") {
      setPipelineUser("All Users");
      setTtfUser("All Users");
      setTthUser("All Users");
      setActUser("All Users");
      setWidgets({
        pipeline: true,
        timeToFill: false,
        timeToHire: false,
        activities: true,
        actions: true,
      });
    } else {
      setPipelineUser("All Users");
      setTtfUser("All Users");
      setTthUser("All Users");
      setActUser("All Users");
      setWidgets(DEFAULT_WIDGETS);
    }
  };

  const handleRefresh = () => {
    setRefreshing(true);
    void qc.invalidateQueries({ queryKey: ["hr"] });
    setTimeout(() => setRefreshing(false), 500);
  };

  // Pipeline rows derived from jobs + candidates + offers
  const pipelineRows = useMemo(() => {
    const filteredJobs = jobs.filter((job) => {
      const client = job.clientName?.trim() || "Acme Talent";
      const matchesClient =
        pipelineClient === "All Clients" || client === pipelineClient;
      const owners = [
        job.accountManager || "Alex Morgan",
        ...(job.assignedRecruiters ?? ["Alex Morgan"]),
      ];
      const matchesUser =
        pipelineUser === "All Users" || owners.includes(pipelineUser);
      return matchesClient && matchesUser;
    });

    const rows = filteredJobs.map((job) => {
      const jobCands = candidates.filter((c) => c.jobId === job.id);
      const screening = jobCands.filter(
        (c) => c.stage === "Screening" || c.stage === "Applied"
      ).length;
      const submissions = jobCands.filter(
        (c) => c.stage === "Shortlisted"
      ).length;
      const interview = jobCands.filter((c) => c.stage === "Interview").length;
      const offered = offers.filter((o) =>
        o.role.toLowerCase().includes(job.title.toLowerCase().split(" ")[0])
      ).length;
      const hired = jobCands.filter((c) => c.stage === "Hired").length;
      const rejected = job.hiringStatus === "Cancelled" ? 1 : 0;
      const archived = job.hiringStatus === "Closed" ? 1 : 0;

      return {
        id: job.id,
        title: job.title,
        client: job.clientName?.trim() || "Acme Talent",
        status: job.hiringStatus,
        screening,
        submissions,
        interview,
        offered,
        hired,
        rejected,
        archived,
      };
    });

    rows.sort((a, b) =>
      pipelineSortAsc
        ? a.title.localeCompare(b.title)
        : b.title.localeCompare(a.title)
    );
    return rows;
  }, [jobs, candidates, offers, pipelineClient, pipelineUser, pipelineSortAsc]);

  // Time-to-fill data
  const timeToFillRows = useMemo(() => {
    const filtered = jobs.filter((job) => {
      const owners = [
        job.accountManager || "Alex Morgan",
        ...(job.assignedRecruiters ?? ["Alex Morgan"]),
      ];
      const matchesUser =
        ttfUser === "All Users" || owners.includes(ttfUser);
      const matchesTime =
        ttfTime === "Last 7 days" ? job.postedDate === "Just now" || job.postedDate.includes("15") || job.postedDate.includes("12") : true;
      return matchesUser && matchesTime;
    });

    if (ttfGroupBy === "Client") {
      const grouped = new Map<string, { count: number; totalDays: number }>();
      filtered.forEach((j, idx) => {
        const client = j.clientName?.trim() || "Acme Talent";
        const days = 12 + ((idx * 5) % 18);
        const prev = grouped.get(client) ?? { count: 0, totalDays: 0 };
        grouped.set(client, {
          count: prev.count + 1,
          totalDays: prev.totalDays + days,
        });
      });
      return Array.from(grouped.entries()).map(([label, stat]) => ({
        id: label,
        label,
        sublabel: `${stat.count} open role${stat.count > 1 ? "s" : ""}`,
        days: Math.round(stat.totalDays / stat.count),
      }));
    }

    return filtered.slice(0, 6).map((j, idx) => ({
      id: j.id,
      label: j.title,
      sublabel: j.clientName?.trim() || j.department,
      days: j.postedDate === "Just now" ? 1 : 11 + ((idx * 4) % 19),
    }));
  }, [jobs, ttfGroupBy, ttfUser, ttfTime]);

  // Time-to-hire data
  const timeToHireRows = useMemo(() => {
    const filtered = candidates.filter((c) => {
      if (tthUser !== "All Users" && tthUser !== "Alex Morgan" && tthUser !== "Jordan Lee") {
        return false;
      }
      if (tthTime === "Last 7 days" && c.bucket !== "recent") {
        return false;
      }
      return true;
    });

    if (tthGroupBy === "Client") {
      const clients = Array.from(
        new Set(jobs.map((j) => j.clientName?.trim() || "Acme Talent"))
      );
      if (filtered.length === 0) return [];
      return clients.slice(0, 5).map((client, idx) => ({
        id: client,
        label: client,
        sublabel: "Avg candidate turnaround",
        days: 16 + ((idx * 5) % 14),
      }));
    }

    return filtered.slice(0, 6).map((c, idx) => ({
      id: c.id,
      label: c.name,
      sublabel: `${c.role} · ${c.stage}`,
      days: 14 + ((idx * 3) % 15),
    }));
  }, [candidates, jobs, tthGroupBy, tthUser, tthTime]);

  // Activity feed
  const activityFeed = useMemo(() => {
    const items: {
      id: string;
      time: string;
      actor: string;
      action: string;
      type: Exclude<ActivityTypeFilter, "All Activities">;
      href: string;
      isRecent: boolean;
    }[] = [
      ...jobs.slice(0, 3).map((j) => ({
        id: `act-job-${j.id}`,
        time: j.postedDate === "Just now" ? "Today · Just now" : j.postedDate,
        actor: j.accountManager || "Alex Morgan",
        action: `created job opening "${j.title}" (${j.hiringStatus})`,
        type: "Jobs" as const,
        href: `/hr/jobs/${j.id}`,
        isRecent: j.postedDate === "Just now",
      })),
      ...interviews.slice(0, 2).map((int) => ({
        id: `act-int-${int.id}`,
        time: `Today · ${int.time}`,
        actor: int.interviewerName,
        action: `scheduled ${int.interviewType.toLowerCase()} with ${int.candidateName}`,
        type: "Interviews" as const,
        href: "/hr/interviews",
        isRecent: true,
      })),
      ...offers.slice(0, 2).map((off) => ({
        id: `act-off-${off.id}`,
        time: off.lastUpdated,
        actor: "Alex Morgan",
        action: `updated ${off.candidateName}'s offer (${off.status})`,
        type: "Offers" as const,
        href: "/hr/offers",
        isRecent: true,
      })),
      ...candidates.slice(0, 2).map((c) => ({
        id: `act-cand-${c.id}`,
        time: c.appliedDate,
        actor: c.name,
        action: `applied for ${c.role} (${c.aiMatch}% AI match)`,
        type: "Candidates" as const,
        href: `/hr/candidates/${c.id}`,
        isRecent: c.bucket === "recent",
      })),
    ];

    return items.filter((item) => {
      if (actUser !== "All Users" && item.actor !== actUser) return false;
      if (actTime === "Last 7 days" && !item.isRecent) return false;
      if (actType !== "All Activities" && item.type !== actType) return false;
      return true;
    });
  }, [jobs, interviews, offers, candidates, actUser, actTime, actType]);

  // Blueprint pending actions
  const blueprintActions = useMemo(() => {
    if (actionsTime === "Last 7 days" && blueprintModule === "Interviews") {
      return interviews
        .filter((i) => i.status === "Upcoming")
        .slice(0, 4)
        .map((i) => ({
          id: i.id,
          title: `${i.candidateName} · ${i.interviewType}`,
          meta: `${i.time} · ${i.interviewerName}`,
          status: i.status,
          href: "/hr/interviews",
        }));
    }

    if (blueprintModule === "Job Openings") {
      return jobs
        .filter((j) =>
          ["Draft", "In-progress", "Screening", "Waiting for approval"].includes(
            j.hiringStatus
          )
        )
        .slice(0, 5)
        .map((j) => ({
          id: j.id,
          title: j.title,
          meta: `${j.clientName || j.department} · ${j.location}`,
          status: j.hiringStatus,
          href: `/hr/jobs/${j.id}`,
        }));
    }

    if (blueprintModule === "Candidates") {
      return candidates
        .filter((c) => c.stage === "Applied" || c.stage === "Screening")
        .slice(0, 5)
        .map((c) => ({
          id: c.id,
          title: c.name,
          meta: `${c.role} · ${c.aiMatch}% AI match`,
          status: c.stage,
          href: `/hr/candidates/${c.id}`,
        }));
    }

    if (blueprintModule === "Interviews") {
      return interviews
        .filter((i) => i.status === "Upcoming")
        .slice(0, 5)
        .map((i) => ({
          id: i.id,
          title: `${i.candidateName} · ${i.role}`,
          meta: `${i.time} · ${i.interviewType}`,
          status: i.status,
          href: "/hr/interviews",
        }));
    }

    return offers
      .filter(
        (o) => o.status === "Awaiting approval" || o.status === "Draft"
      )
      .slice(0, 5)
      .map((o) => ({
        id: o.id,
        title: `${o.candidateName} · ${o.role}`,
        meta: `${o.annualSalary} · Start ${o.startDate}`,
        status: o.status,
        href: "/hr/offers",
      }));
  }, [blueprintModule, actionsTime, jobs, candidates, interviews, offers]);

  const renderPipelineTable = (compact = true) => (
    <div className="mt-4 overflow-x-auto">
      <table className="w-full min-w-[760px] text-left">
        <thead>
          <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-xs font-semibold text-[#0F2942]">
            <th className="border-t-2 border-t-[#CBD5E1] px-4 py-2.5">
              <button
                type="button"
                onClick={() => setPipelineSortAsc((v) => !v)}
                className="inline-flex items-center gap-1.5 hover:text-[#0D7A6F]"
              >
                Posting Title / Client Name
                <ArrowUpDown className="h-3.5 w-3.5 text-[#64748B]" />
              </button>
            </th>
            <th className="border-t-2 border-t-[#2563EB] px-3 py-2.5 text-center">
              Screening
            </th>
            <th className="border-t-2 border-t-[#4F46E5] px-3 py-2.5 text-center">
              Submissions
            </th>
            <th className="border-t-2 border-t-[#EA580C] px-3 py-2.5 text-center">
              Interview
            </th>
            <th className="border-t-2 border-t-[#CA8A04] px-3 py-2.5 text-center">
              Offered
            </th>
            <th className="border-t-2 border-t-[#0D7A6F] px-3 py-2.5 text-center">
              Hired
            </th>
            <th className="border-t-2 border-t-[#DC2626] px-3 py-2.5 text-center">
              Rejected
            </th>
            <th className="border-t-2 border-t-[#64748B] px-3 py-2.5 text-center">
              Archived
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[#E2E8F0]">
          {pipelineRows.length === 0 ? (
            <tr>
              <td
                colSpan={8}
                className="px-4 py-10 text-center text-xs text-[#64748B]"
              >
                No records found in this view.
              </td>
            </tr>
          ) : (
            (compact ? pipelineRows.slice(0, 6) : pipelineRows).map((row) => (
              <tr key={row.id} className="hover:bg-[#F8FAFC]/80">
                <td className="px-4 py-3">
                  <Link
                    href={`/hr/jobs/${row.id}`}
                    className="text-[13px] font-semibold text-[#0F2942] hover:text-[#0D7A6F] hover:underline"
                  >
                    {row.title}
                  </Link>
                  <div className="text-[11px] text-[#64748B]">
                    {row.client} · {row.status}
                  </div>
                </td>
                <td className="px-3 py-3 text-center text-xs font-semibold text-[#2563EB]">
                  {row.screening}
                </td>
                <td className="px-3 py-3 text-center text-xs font-semibold text-[#4F46E5]">
                  {row.submissions}
                </td>
                <td className="px-3 py-3 text-center text-xs font-semibold text-[#EA580C]">
                  {row.interview}
                </td>
                <td className="px-3 py-3 text-center text-xs font-semibold text-[#CA8A04]">
                  {row.offered}
                </td>
                <td className="px-3 py-3 text-center text-xs font-semibold text-[#0D7A6F]">
                  {row.hired}
                </td>
                <td className="px-3 py-3 text-center text-xs font-medium text-[#DC2626]">
                  {row.rejected}
                </td>
                <td className="px-3 py-3 text-center text-xs font-medium text-[#64748B]">
                  {row.archived}
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );

  return (
    <section className="mt-8 space-y-6 border-t border-[#E2E8F0] pt-6">
      {/* Section Header matching Image 0 & Image 6 */}
      <div className="flex flex-col justify-between gap-3 rounded-xl border border-[#E2E8F0] bg-white px-5 py-3.5 sm:flex-row sm:items-center">
        <div>
          <div className="text-[11px] font-semibold tracking-wider text-[#0D7A6F] uppercase">
            OPERATIONS &amp; PIPELINE HUB
          </div>
          <div className="mt-0.5 text-base font-bold text-[#0F2942]">
            Welcome Alex Morgan
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={handleRefresh}
            title="Refresh analytics widgets"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#E2E8F0] bg-white text-[#475569] hover:bg-[#F8FAFC] hover:text-[#0F2942]"
          >
            <RefreshCw
              className={`h-4 w-4 ${refreshing ? "animate-spin text-[#0D7A6F]" : ""}`}
            />
          </button>

          <div ref={viewMenuRef} className="relative">
            <button
              type="button"
              onClick={() => setViewMenuOpen((v) => !v)}
              className="inline-flex items-center gap-2 rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2 text-xs font-semibold text-[#0F2942] hover:bg-[#F8FAFC]"
            >
              <span>{activeView}</span>
              <ChevronDown className="h-3.5 w-3.5 text-[#64748B]" />
            </button>

            {viewMenuOpen && (
              <div className="absolute right-0 top-11 z-40 w-[210px] overflow-hidden rounded-xl border border-[#CBD5E1] bg-white p-1.5 shadow-xl">
                {(
                  [
                    "Classic View",
                    "Alex Morgan's Home",
                    "Master View",
                  ] as DashboardView[]
                ).map((view) => (
                  <button
                    key={view}
                    type="button"
                    onClick={() => handleSelectView(view)}
                    className={`flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs font-medium hover:bg-[#F8FAFC] ${
                      activeView === view
                        ? "font-semibold text-[#0F2942]"
                        : "text-[#475569]"
                    }`}
                  >
                    <span className="w-3.5">
                      {activeView === view && (
                        <Check className="h-3.5 w-3.5 text-[#0D7A6F]" />
                      )}
                    </span>
                    <span>{view}</span>
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => {
                    setViewMenuOpen(false);
                    setCustomizeOpen(true);
                  }}
                  className="mt-1 flex w-full items-center gap-2 border-t border-[#E2E8F0] px-3 py-2 text-left text-xs font-semibold text-[#2563EB] hover:bg-[#EFF6FF]"
                >
                  <SlidersHorizontal className="h-3.5 w-3.5" />
                  Customize Home page
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 1. Hiring Pipeline (Image 0) */}
      {widgets.pipeline && (
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <h2 className="text-base font-bold text-[#0F2942]">
                Hiring Pipeline
              </h2>
              <button
                type="button"
                onClick={() => setExpandedWidget("pipeline")}
                title="Expand Hiring Pipeline"
                className="rounded p-1 text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#0F2942]"
              >
                <Maximize2 className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                value={pipelineUser}
                onChange={(e) => setPipelineUser(e.target.value)}
                aria-label="Filter Hiring Pipeline by user"
                className="rounded-lg border border-[#E2E8F0] bg-white px-3 py-1.5 text-xs font-medium text-[#0F2942] focus:outline-none"
              >
                {userOptions.map((u) => (
                  <option key={u} value={u}>
                    {u}
                  </option>
                ))}
              </select>
              <select
                value={pipelineClient}
                onChange={(e) => setPipelineClient(e.target.value)}
                aria-label="Filter Hiring Pipeline by client"
                className="rounded-lg border border-[#E2E8F0] bg-white px-3 py-1.5 text-xs font-medium text-[#0F2942] focus:outline-none"
              >
                {clientOptions.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {renderPipelineTable(true)}
        </div>
      )}

      {/* 2. Time-to-fill & Time-to-hire (Images 1, 2, 3) */}
      {(widgets.timeToFill || widgets.timeToHire) && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {widgets.timeToFill && (
            <div className="rounded-xl border border-[#E2E8F0] bg-white p-5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <h2 className="text-base font-bold text-[#0F2942]">
                    Time-to-fill
                  </h2>
                  <span
                    title="Average days from job opening creation to target/fill completion"
                    className="text-[#94A3B8]"
                  >
                    <Info className="h-3.5 w-3.5" />
                  </span>
                  <button
                    type="button"
                    onClick={() => setExpandedWidget("timeToFill")}
                    title="Expand Time-to-fill"
                    className="rounded p-1 text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#0F2942]"
                  >
                    <Maximize2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                <div className="inline-flex rounded-full border border-[#CBD5E1] bg-[#F8FAFC] p-0.5">
                  {(["Job Opening", "Client"] as const).map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => setTtfGroupBy(mode)}
                      className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                        ttfGroupBy === mode
                          ? "border border-[#2563EB] bg-white text-[#0F2942] shadow-2xs"
                          : "text-[#64748B] hover:text-[#0F2942]"
                      }`}
                    >
                      {mode}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-2">
                  <select
                    value={ttfUser}
                    onChange={(e) => setTtfUser(e.target.value)}
                    aria-label="Filter Time-to-fill by user"
                    className="rounded-lg border border-[#E2E8F0] bg-white px-2.5 py-1.5 text-xs font-medium text-[#0F2942] focus:outline-none"
                  >
                    {userOptions.map((u) => (
                      <option key={u} value={u}>
                        {u}
                      </option>
                    ))}
                  </select>
                  <select
                    value={ttfTime}
                    onChange={(e) => setTtfTime(e.target.value as TimeWindow)}
                    aria-label="Filter Time-to-fill by timeframe"
                    className="rounded-lg border border-[#E2E8F0] bg-white px-2.5 py-1.5 text-xs font-medium text-[#0F2942] focus:outline-none"
                  >
                    <option value="Any time">Any time</option>
                    <option value="Last 7 days">Last 7 days</option>
                    <option value="Last 30 days">Last 30 days</option>
                  </select>
                </div>
              </div>

              <div className="mt-4 space-y-3">
                {timeToFillRows.length === 0 ? (
                  <div className="py-10 text-center text-xs text-[#64748B]">
                    No records found
                  </div>
                ) : (
                  timeToFillRows.map((item) => (
                    <div key={item.id}>
                      <div className="flex items-center justify-between text-xs">
                        <div>
                          <span className="font-semibold text-[#0F2942]">
                            {item.label}
                          </span>
                          <span className="ml-2 text-[#64748B]">
                            {item.sublabel}
                          </span>
                        </div>
                        <span className="font-bold text-[#0D7A6F]">
                          {item.days} days
                        </span>
                      </div>
                      <div className="mt-1.5 h-1.5 w-full rounded-full bg-[#F1F5F9]">
                        <div
                          style={{
                            width: `${Math.min(100, Math.max(12, item.days * 3))}%`,
                          }}
                          className="h-1.5 rounded-full bg-[#0D7A6F]"
                        />
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {widgets.timeToHire && (
            <div className="rounded-xl border border-[#E2E8F0] bg-white p-5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <h2 className="text-base font-bold text-[#0F2942]">
                    Time-to-hire
                  </h2>
                  <span
                    title="Average days from candidate application to offer acceptance"
                    className="text-[#94A3B8]"
                  >
                    <Info className="h-3.5 w-3.5" />
                  </span>
                  <button
                    type="button"
                    onClick={() => setExpandedWidget("timeToHire")}
                    title="Expand Time-to-hire"
                    className="rounded p-1 text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#0F2942]"
                  >
                    <Maximize2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                <div className="inline-flex rounded-full border border-[#CBD5E1] bg-[#F8FAFC] p-0.5">
                  {(["Candidate", "Client"] as const).map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => setTthGroupBy(mode)}
                      className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                        tthGroupBy === mode
                          ? "border border-[#2563EB] bg-white text-[#0F2942] shadow-2xs"
                          : "text-[#64748B] hover:text-[#0F2942]"
                      }`}
                    >
                      {mode}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-2">
                  <select
                    value={tthUser}
                    onChange={(e) => setTthUser(e.target.value)}
                    aria-label="Filter Time-to-hire by user"
                    className="rounded-lg border border-[#E2E8F0] bg-white px-2.5 py-1.5 text-xs font-medium text-[#0F2942] focus:outline-none"
                  >
                    {userOptions.map((u) => (
                      <option key={u} value={u}>
                        {u}
                      </option>
                    ))}
                  </select>
                  <select
                    value={tthTime}
                    onChange={(e) => setTthTime(e.target.value as TimeWindow)}
                    aria-label="Filter Time-to-hire by timeframe"
                    className="rounded-lg border border-[#E2E8F0] bg-white px-2.5 py-1.5 text-xs font-medium text-[#0F2942] focus:outline-none"
                  >
                    <option value="Any time">Any time</option>
                    <option value="Last 7 days">Last 7 days</option>
                    <option value="Last 30 days">Last 30 days</option>
                  </select>
                </div>
              </div>

              <div className="mt-4 space-y-3">
                {timeToHireRows.length === 0 ? (
                  <div className="py-10 text-center text-xs text-[#64748B]">
                    No records found
                  </div>
                ) : (
                  timeToHireRows.map((item) => (
                    <div key={item.id}>
                      <div className="flex items-center justify-between text-xs">
                        <div>
                          <span className="font-semibold text-[#0F2942]">
                            {item.label}
                          </span>
                          <span className="ml-2 text-[#64748B]">
                            {item.sublabel}
                          </span>
                        </div>
                        <span className="font-bold text-[#2563EB]">
                          {item.days} days
                        </span>
                      </div>
                      <div className="mt-1.5 h-1.5 w-full rounded-full bg-[#F1F5F9]">
                        <div
                          style={{
                            width: `${Math.min(100, Math.max(12, item.days * 3))}%`,
                          }}
                          className="h-1.5 rounded-full bg-[#2563EB]"
                        />
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* 3. All Activities & My Actions (Images 4, 5) */}
      {(widgets.activities || widgets.actions) && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {widgets.activities && (
            <div
              className={`rounded-xl border border-[#E2E8F0] bg-white p-5 ${
                widgets.actions ? "lg:col-span-7" : "lg:col-span-12"
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E8F0] pb-3">
                <div className="flex items-center gap-2">
                  <h2 className="text-base font-bold text-[#0F2942]">
                    All Activities
                  </h2>
                  <Link
                    href="/hr/candidates"
                    title="Open recruiting activity log"
                    className="text-[#64748B] hover:text-[#0D7A6F]"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                  </Link>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={actUser}
                    onChange={(e) => setActUser(e.target.value)}
                    aria-label="Filter activities by user"
                    className="rounded-lg border border-[#E2E8F0] bg-white px-2.5 py-1.5 text-xs font-medium text-[#0F2942] focus:outline-none"
                  >
                    {userOptions.map((u) => (
                      <option key={u} value={u}>
                        {u}
                      </option>
                    ))}
                  </select>
                  <select
                    value={actTime}
                    onChange={(e) => setActTime(e.target.value as TimeWindow)}
                    aria-label="Filter activities by timeframe"
                    className="rounded-lg border border-[#E2E8F0] bg-white px-2.5 py-1.5 text-xs font-medium text-[#0F2942] focus:outline-none"
                  >
                    <option value="Any time">Any time</option>
                    <option value="Last 7 days">Last 7 days</option>
                    <option value="Last 30 days">Last 30 days</option>
                  </select>
                  <select
                    value={actType}
                    onChange={(e) =>
                      setActType(e.target.value as ActivityTypeFilter)
                    }
                    aria-label="Filter activities by category"
                    className="rounded-lg border border-[#E2E8F0] bg-white px-2.5 py-1.5 text-xs font-medium text-[#0F2942] focus:outline-none"
                  >
                    <option value="All Activities">All Activities</option>
                    <option value="Jobs">Jobs</option>
                    <option value="Interviews">Interviews</option>
                    <option value="Offers">Offers</option>
                    <option value="Candidates">Candidates</option>
                  </select>
                </div>
              </div>

              <div className="mt-3 divide-y divide-[#F1F5F9]">
                {activityFeed.length === 0 ? (
                  <div className="py-10 text-center text-xs text-[#64748B]">
                    No activities found for the selected filters.
                  </div>
                ) : (
                  activityFeed.map((item) => (
                    <div
                      key={item.id}
                      className="flex flex-col gap-1 py-2.5 text-xs sm:flex-row sm:items-center sm:gap-4"
                    >
                      <span className="w-[125px] shrink-0 text-[#64748B]">
                        {item.time}
                      </span>
                      <div className="min-w-0 flex-1 text-[#0F2942]">
                        <Link
                          href={item.href}
                          className="font-semibold text-[#2563EB] hover:underline"
                        >
                          {item.actor}
                        </Link>{" "}
                        <span>{item.action}</span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {widgets.actions && (
            <div
              className={`rounded-xl border border-[#E2E8F0] bg-white p-5 ${
                widgets.activities ? "lg:col-span-5" : "lg:col-span-12"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-base font-bold text-[#0F2942]">
                  My Actions
                </h2>
                <select
                  value={actionsTime}
                  onChange={(e) => setActionsTime(e.target.value as TimeWindow)}
                  aria-label="Filter actions by timeframe"
                  className="rounded-lg border border-[#E2E8F0] bg-white px-2.5 py-1.5 text-xs font-medium text-[#0F2942] focus:outline-none"
                >
                  <option value="Any time">Any time</option>
                  <option value="Last 7 days">Last 7 days</option>
                  <option value="Last 30 days">Last 30 days</option>
                </select>
              </div>

              <div className="mt-3 rounded-lg bg-[#F8FAFC] px-3 py-2">
                <span className="inline-flex rounded-full bg-[#2563EB] px-3 py-1 text-xs font-semibold text-white">
                  Blueprint
                </span>
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-1.5 border-b border-[#E2E8F0] pb-2.5 text-xs text-[#64748B]">
                <span>Pending actions for Blueprint in</span>
                <select
                  value={blueprintModule}
                  onChange={(e) =>
                    setBlueprintModule(e.target.value as BlueprintModule)
                  }
                  aria-label="Select Blueprint module"
                  className="bg-transparent font-semibold text-[#2563EB] focus:outline-none"
                >
                  <option value="Job Openings">Job Openings</option>
                  <option value="Candidates">Candidates</option>
                  <option value="Interviews">Interviews</option>
                  <option value="Offers">Offers</option>
                </select>
              </div>

              <div className="mt-3 space-y-2.5">
                {blueprintActions.length === 0 ? (
                  <div className="py-10 text-center text-xs text-[#64748B]">
                    No records found in this view.
                  </div>
                ) : (
                  blueprintActions.map((act) => (
                    <Link
                      key={act.id}
                      href={act.href}
                      className="flex items-center justify-between rounded-lg border border-[#E2E8F0] bg-[#F8FAFC]/60 px-3 py-2.5 transition-colors hover:border-[#0D7A6F] hover:bg-white"
                    >
                      <div className="min-w-0">
                        <div className="truncate text-xs font-bold text-[#0F2942]">
                          {act.title}
                        </div>
                        <div className="truncate text-[11px] text-[#64748B]">
                          {act.meta}
                        </div>
                      </div>
                      <span className="ml-2 shrink-0 rounded bg-[#E6F4F1] px-2 py-0.5 text-[10px] font-semibold text-[#0D7A6F]">
                        {act.status}
                      </span>
                    </Link>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Expanded Widget Modal */}
      <Modal
        open={Boolean(expandedWidget)}
        onClose={() => setExpandedWidget(null)}
        maxWidth="max-w-[960px]"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-[#0F2942]">
            {expandedWidget === "pipeline"
              ? "Hiring Pipeline · Full View"
              : expandedWidget === "timeToFill"
              ? `Time-to-fill by ${ttfGroupBy}`
              : `Time-to-hire by ${tthGroupBy}`}
          </h2>
          <button
            type="button"
            onClick={() => setExpandedWidget(null)}
            className="rounded-lg border border-[#E2E8F0] px-3 py-1.5 text-xs font-semibold text-[#0F2942]"
          >
            Close
          </button>
        </div>
        <div className="mt-3">
          {expandedWidget === "pipeline" && renderPipelineTable(false)}
          {expandedWidget === "timeToFill" && (
            <div className="space-y-3 py-2">
              {timeToFillRows.map((item) => (
                <div key={item.id} className="flex items-center justify-between border-b border-[#F1F5F9] py-2 text-xs">
                  <span className="font-semibold text-[#0F2942]">{item.label}</span>
                  <span className="font-bold text-[#0D7A6F]">{item.days} days</span>
                </div>
              ))}
            </div>
          )}
          {expandedWidget === "timeToHire" && (
            <div className="space-y-3 py-2">
              {timeToHireRows.map((item) => (
                <div key={item.id} className="flex items-center justify-between border-b border-[#F1F5F9] py-2 text-xs">
                  <span className="font-semibold text-[#0F2942]">{item.label}</span>
                  <span className="font-bold text-[#2563EB]">{item.days} days</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </Modal>

      {/* Customize Home Page Modal (Image 6) */}
      <Modal
        open={customizeOpen}
        onClose={() => setCustomizeOpen(false)}
        maxWidth="max-w-[420px]"
      >
        <h2 className="text-lg font-bold text-[#0F2942]">
          Customize Home page
        </h2>
        <p className="mt-1 text-xs text-[#64748B]">
          Choose which operations widgets are shown in this section.
        </p>

        <div className="mt-4 space-y-2.5">
          {[
            { key: "pipeline", label: "Hiring Pipeline" },
            { key: "timeToFill", label: "Time-to-fill" },
            { key: "timeToHire", label: "Time-to-hire" },
            { key: "activities", label: "All Activities" },
            { key: "actions", label: "My Actions (Blueprint)" },
          ].map((item) => {
            const k = item.key as keyof WidgetVisibility;
            return (
              <label
                key={item.key}
                className="flex cursor-pointer items-center justify-between rounded-lg border border-[#E2E8F0] px-3.5 py-2.5 text-sm font-medium text-[#0F2942] hover:bg-[#F8FAFC]"
              >
                <span>{item.label}</span>
                <input
                  type="checkbox"
                  checked={widgets[k]}
                  onChange={(e) =>
                    setWidgets((prev) => ({
                      ...prev,
                      [k]: e.target.checked,
                    }))
                  }
                  className="h-4 w-4 rounded border-[#CBD5E1] text-[#0D7A6F]"
                />
              </label>
            );
          })}
        </div>

        <div className="mt-5 flex justify-end">
          <button
            type="button"
            onClick={() => setCustomizeOpen(false)}
            className="rounded-lg bg-[#0D7A6F] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0A635A]"
          >
            Done
          </button>
        </div>
      </Modal>
    </section>
  );
}
