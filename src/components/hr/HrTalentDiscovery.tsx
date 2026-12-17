"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Bookmark,
  Briefcase,
  Building2,
  Calendar,
  Clock,
  DollarSign,
  ExternalLink,
  MapPin,
  RotateCcw,
  Sparkles,
  Users,
} from "lucide-react";
import { AiMatchPill, StatusPill } from "@/components/Badges";
import { HrSearchBar } from "@/components/hr/HrSearchBar";
import type { HrCandidate, HrJob } from "@/types/recruitment";

type SearchScope = "all" | "candidates" | "jobs";
type ExpFilter = "any" | "0-4" | "5-7" | "8+";

function parseYears(exp: string, explicit?: number): number {
  if (typeof explicit === "number") return explicit;
  const m = exp.match(/\d+/);
  return m ? Number(m[0]) : 0;
}

export function HrTalentDiscovery({
  candidates,
  jobs,
  searchQuery,
  onSearchQueryChange,
  onReviewCandidate,
  onScheduleCandidate,
}: {
  candidates: HrCandidate[];
  jobs: HrJob[];
  searchQuery: string;
  onSearchQueryChange: (val: string) => void;
  onReviewCandidate: (candidate: HrCandidate) => void;
  onScheduleCandidate: (candidate: HrCandidate) => void;
}) {
  const [locationQuery, setLocationQuery] = useState("");
  const [scope, setScope] = useState<SearchScope>("all");
  const [workMode, setWorkMode] = useState<string>("All");
  const [expFilter, setExpFilter] = useState<ExpFilter>("any");
  const [stageFilter, setStageFilter] = useState<string>("All");
  const [minMatch, setMinMatch] = useState<number>(0);
  const [savedOnly, setSavedOnly] = useState(false);
  const [savedIds, setSavedIds] = useState<string[]>(["olivia-bennett"]);
  const [resultsExpanded, setResultsExpanded] = useState(false);

  const toggleSave = (id: string) => {
    setSavedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const hasActiveFilters =
    searchQuery.trim().length > 0 ||
    locationQuery.trim().length > 0 ||
    workMode !== "All" ||
    expFilter !== "any" ||
    stageFilter !== "All" ||
    minMatch > 0 ||
    savedOnly;

  const showResults = resultsExpanded || hasActiveFilters;

  const resetAll = () => {
    onSearchQueryChange("");
    setLocationQuery("");
    setWorkMode("All");
    setExpFilter("any");
    setStageFilter("All");
    setMinMatch(0);
    setSavedOnly(false);
    setScope("all");
    setResultsExpanded(false);
  };

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const normalizedLocation = locationQuery.trim().toLowerCase();

  const matchingCandidates = useMemo(() => {
    return candidates.filter((c) => {
      const searchable = `${c.name} ${c.role} ${c.skills.join(" ")} ${
        c.currentCompany ?? ""
      } ${c.summary}`
        .toLowerCase();
      const matchesText =
        !normalizedQuery ||
        normalizedQuery
          .split(/\s+/)
          .every((token) => searchable.includes(token));

      const locTarget = `${c.location} ${c.workMode ?? ""} ${
        c.eligibilityNote
      }`.toLowerCase();
      const matchesLocation =
        !normalizedLocation || locTarget.includes(normalizedLocation);

      const matchesWorkMode =
        workMode === "All" ||
        (c.workMode ?? "").toLowerCase() === workMode.toLowerCase() ||
        locTarget.includes(workMode.toLowerCase());

      const yrs = parseYears(c.experience, c.experienceYears);
      const matchesExp =
        expFilter === "any" ||
        (expFilter === "0-4" && yrs <= 4) ||
        (expFilter === "5-7" && yrs >= 5 && yrs <= 7) ||
        (expFilter === "8+" && yrs >= 8);

      const matchesStage = stageFilter === "All" || c.stage === stageFilter;
      const matchesAi = c.aiMatch >= minMatch;
      const matchesSaved = !savedOnly || savedIds.includes(c.id);

      return (
        matchesText &&
        matchesLocation &&
        matchesWorkMode &&
        matchesExp &&
        matchesStage &&
        matchesAi &&
        matchesSaved
      );
    });
  }, [
    candidates,
    normalizedQuery,
    normalizedLocation,
    workMode,
    expFilter,
    stageFilter,
    minMatch,
    savedOnly,
    savedIds,
  ]);

  const matchingJobs = useMemo(() => {
    if (savedOnly) return [];
    return jobs.filter((j) => {
      const searchable = `${j.title} ${j.department} ${j.summary} ${
        j.requirements
      } ${j.responsibilities}`
        .toLowerCase();
      const matchesText =
        !normalizedQuery ||
        normalizedQuery
          .split(/\s+/)
          .every((token) => searchable.includes(token));

      const locTarget = `${j.location} ${j.workMode}`.toLowerCase();
      const matchesLocation =
        !normalizedLocation || locTarget.includes(normalizedLocation);

      const matchesWorkMode =
        workMode === "All" ||
        j.workMode.toLowerCase() === workMode.toLowerCase();

      return matchesText && matchesLocation && matchesWorkMode;
    });
  }, [jobs, normalizedQuery, normalizedLocation, workMode, savedOnly]);

  const totalCount = matchingCandidates.length + matchingJobs.length;

  const buttonLabel =
    scope === "jobs"
      ? "Find jobs"
      : scope === "candidates"
      ? "Find talent"
      : "Find matches";

  return (
    <section
      aria-label="HR talent and job search"
      className="mt-5 rounded-2xl border border-[#E2E8F0] bg-gradient-to-br from-white via-[#F8FAFC] to-[#EFF6FF]/70 p-4 shadow-xs sm:p-5"
    >
      {/* Top Helper Title */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1 rounded-full bg-[#E6F4F1] px-2.5 py-0.5 text-[11px] font-semibold text-[#0D7A6F]">
            <Sparkles className="h-3 w-3" />
            Recruiter Search
          </span>
          <span className="text-xs text-[#64748B]">
            Search candidate profiles, skills, locations, and active openings
          </span>
        </div>

        {showResults && (
          <button
            type="button"
            onClick={resetAll}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#64748B] hover:text-[#0F2942]"
          >
            <RotateCcw className="h-3 w-3" />
            Clear search
          </button>
        )}
      </div>

      {/* Indeed-style Dual Search Bar */}
      <HrSearchBar
        query={searchQuery}
        onQueryChange={onSearchQueryChange}
        location={locationQuery}
        onLocationChange={setLocationQuery}
        onSubmit={() => setResultsExpanded(true)}
        buttonLabel={buttonLabel}
        candidates={candidates}
        jobs={jobs}
        onPickSkill={(skill) => {
          onSearchQueryChange(skill);
          setResultsExpanded(true);
        }}
      />

      {/* Scope Tabs + Naukri / LinkedIn Recruiter Filters */}
      <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2.5">
        {/* Scope Pills */}
        <div className="flex flex-wrap items-center gap-1.5">
          {[
            { key: "all", label: "All", count: totalCount },
            {
              key: "candidates",
              label: "Candidates",
              count: matchingCandidates.length,
            },
            { key: "jobs", label: "Jobs", count: matchingJobs.length },
          ].map((item) => {
            const active = scope === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => {
                  setScope(item.key as SearchScope);
                  setResultsExpanded(true);
                }}
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                  active
                    ? "bg-[#0F2942] text-white"
                    : "border border-[#E2E8F0] bg-white text-[#475569] hover:bg-[#F8FAFC]"
                }`}
              >
                {item.label}
                <span
                  className={`rounded-full px-1.5 py-0.2 text-[10.5px] ${
                    active
                      ? "bg-white/20 text-white"
                      : "bg-[#F1F5F9] text-[#475569]"
                  }`}
                >
                  {item.count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Compact Filter Controls */}
        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Filter by work mode"
            value={workMode}
            onChange={(e) => {
              setWorkMode(e.target.value);
              setResultsExpanded(true);
            }}
            className="rounded-full border border-[#E2E8F0] bg-white px-3 py-1.5 text-xs font-medium text-[#0F2942] focus:border-[#0D7A6F] focus:outline-none"
          >
            <option value="All">Work mode: Any</option>
            <option value="Remote">Remote</option>
            <option value="Hybrid">Hybrid</option>
            <option value="On-site">On-site</option>
          </select>

          <select
            aria-label="Filter by experience"
            value={expFilter}
            onChange={(e) => {
              setExpFilter(e.target.value as ExpFilter);
              setResultsExpanded(true);
            }}
            className="rounded-full border border-[#E2E8F0] bg-white px-3 py-1.5 text-xs font-medium text-[#0F2942] focus:border-[#0D7A6F] focus:outline-none"
          >
            <option value="any">Experience: Any</option>
            <option value="0-4">0 – 4 years</option>
            <option value="5-7">5 – 7 years</option>
            <option value="8+">8+ years</option>
          </select>

          <select
            aria-label="Filter by candidate stage"
            value={stageFilter}
            onChange={(e) => {
              setStageFilter(e.target.value);
              setResultsExpanded(true);
            }}
            className="rounded-full border border-[#E2E8F0] bg-white px-3 py-1.5 text-xs font-medium text-[#0F2942] focus:border-[#0D7A6F] focus:outline-none"
          >
            <option value="All">Stage: All</option>
            <option value="Applied">Applied</option>
            <option value="Screening">Screening</option>
            <option value="Shortlisted">Shortlisted</option>
            <option value="Interview">Interview</option>
          </select>

          <select
            aria-label="Filter by minimum AI match"
            value={minMatch}
            onChange={(e) => {
              setMinMatch(Number(e.target.value));
              setResultsExpanded(true);
            }}
            className="rounded-full border border-[#E2E8F0] bg-white px-3 py-1.5 text-xs font-medium text-[#0F2942] focus:border-[#0D7A6F] focus:outline-none"
          >
            <option value={0}>AI Match: Any</option>
            <option value={85}>85%+ match</option>
            <option value={90}>90%+ match</option>
            <option value={95}>95%+ match</option>
          </select>

          <button
            type="button"
            onClick={() => {
              setSavedOnly((prev) => !prev);
              setResultsExpanded(true);
            }}
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors ${
              savedOnly
                ? "border-[#0D7A6F] bg-[#E6F4F1] text-[#0D7A6F]"
                : "border-[#E2E8F0] bg-white text-[#475569] hover:bg-[#F8FAFC]"
            }`}
          >
            <Bookmark className="h-3.5 w-3.5" />
            Saved ({savedIds.length})
          </button>
        </div>
      </div>

      {/* Quick 1-click Discovery Prompts when Idle */}
      {!showResults && (
        <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-[#E2E8F0]/70 pt-3 text-xs text-[#64748B]">
          <span className="font-medium">Quick search:</span>
          {[
            {
              label: "Remote talent & jobs",
              action: () => {
                setLocationQuery("Remote");
                setResultsExpanded(true);
              },
            },
            {
              label: "React / TypeScript",
              action: () => {
                onSearchQueryChange("React");
                setResultsExpanded(true);
              },
            },
            {
              label: "Figma & Design systems",
              action: () => {
                onSearchQueryChange("Figma");
                setResultsExpanded(true);
              },
            },
            {
              label: "90%+ AI matches",
              action: () => {
                setMinMatch(90);
                setScope("candidates");
                setResultsExpanded(true);
              },
            },
            {
              label: "Shortlisted candidates",
              action: () => {
                setStageFilter("Shortlisted");
                setScope("candidates");
                setResultsExpanded(true);
              },
            },
          ].map((chip) => (
            <button
              key={chip.label}
              type="button"
              onClick={chip.action}
              className="rounded-full border border-[#E2E8F0] bg-white px-2.5 py-1 text-[11.5px] font-medium text-[#334155] transition-colors hover:border-[#0D7A6F] hover:text-[#0D7A6F]"
            >
              {chip.label}
            </button>
          ))}
        </div>
      )}

      {/* Search & Discovery Results Workspace */}
      {showResults && (
        <div className="mt-4 space-y-5 border-t border-[#E2E8F0] pt-4">
          {totalCount === 0 ? (
            <div className="rounded-xl border border-dashed border-[#CBD5E1] bg-white p-8 text-center">
              <div className="text-sm font-bold text-[#0F2942]">
                No matching candidates or jobs found
              </div>
              <p className="mt-1 text-xs text-[#64748B]">
                Try broadening your location, clearing a skill filter, or
                searching with fewer keywords.
              </p>
              <button
                type="button"
                onClick={resetAll}
                className="mt-4 rounded-lg bg-[#0D7A6F] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0A635A]"
              >
                Reset filters
              </button>
            </div>
          ) : (
            <>
              {/* Candidate Profiles Results */}
              {(scope === "all" || scope === "candidates") &&
                matchingCandidates.length > 0 && (
                  <div>
                    <div className="mb-3 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Users className="h-4 w-4 text-[#0D7A6F]" />
                        <h2 className="text-sm font-bold text-[#0F2942]">
                          Candidate profiles ({matchingCandidates.length})
                        </h2>
                      </div>
                      <Link
                        href="/hr/candidates"
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#0D7A6F] hover:underline"
                      >
                        Open full candidate directory{" "}
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>

                    <div className="grid grid-cols-1 gap-3.5 lg:grid-cols-2">
                      {matchingCandidates.map((c) => {
                        const isSaved = savedIds.includes(c.id);
                        const initials = c.name
                          .split(" ")
                          .map((n) => n[0])
                          .join("");
                        return (
                          <div
                            key={c.id}
                            className="flex flex-col justify-between rounded-xl border border-[#E2E8F0] bg-white p-4 transition-colors hover:border-[#CBD5E1]"
                          >
                            <div>
                              {/* Card Header */}
                              <div className="flex items-start justify-between gap-3">
                                <div className="flex items-start gap-3">
                                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#0F2942] text-xs font-bold text-white">
                                    {initials}
                                  </div>
                                  <div>
                                    <Link
                                      href={`/hr/candidates/${c.id}`}
                                      className="inline-flex items-center gap-1 text-[14.5px] font-bold text-[#0F2942] hover:text-[#0D7A6F] hover:underline"
                                    >
                                      {c.name}
                                      <ExternalLink className="h-3 w-3 opacity-60" />
                                    </Link>
                                    <div className="text-xs font-medium text-[#475569]">
                                      {c.role}
                                      {c.currentCompany
                                        ? ` · ${c.currentCompany}`
                                        : ""}
                                    </div>
                                  </div>
                                </div>

                                <div className="flex items-center gap-1.5">
                                  <AiMatchPill score={c.aiMatch} />
                                  <StatusPill label={c.stage} />
                                  <button
                                    type="button"
                                    onClick={() => toggleSave(c.id)}
                                    aria-label={
                                      isSaved
                                        ? `Remove ${c.name} from saved`
                                        : `Save ${c.name}`
                                    }
                                    className={`rounded-lg border p-1.5 transition-colors ${
                                      isSaved
                                        ? "border-[#0D7A6F] bg-[#E6F4F1] text-[#0D7A6F]"
                                        : "border-[#E2E8F0] bg-white text-[#64748B] hover:bg-[#F8FAFC]"
                                    }`}
                                  >
                                    <Bookmark className="h-3.5 w-3.5" />
                                  </button>
                                </div>
                              </div>

                              {/* Naukri / LinkedIn Recruiter Metadata Strip */}
                              <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11.5px] text-[#64748B]">
                                <span className="inline-flex items-center gap-1">
                                  <Briefcase className="h-3.5 w-3.5 text-[#94A3B8]" />
                                  {c.experience}
                                </span>
                                <span className="inline-flex items-center gap-1">
                                  <MapPin className="h-3.5 w-3.5 text-[#94A3B8]" />
                                  {c.location}
                                  {c.workMode ? ` · ${c.workMode}` : ""}
                                </span>
                                {c.noticePeriod && (
                                  <span className="inline-flex items-center gap-1">
                                    <Clock className="h-3.5 w-3.5 text-[#94A3B8]" />
                                    Notice: {c.noticePeriod}
                                  </span>
                                )}
                                {c.expectedSalary && (
                                  <span className="inline-flex items-center gap-1">
                                    <DollarSign className="h-3.5 w-3.5 text-[#94A3B8]" />
                                    {c.expectedSalary}
                                  </span>
                                )}
                              </div>

                              {/* Brief Summary */}
                              <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-[#475569]">
                                {c.summary}
                              </p>

                              {/* Skill Chips */}
                              <div className="mt-2.5 flex flex-wrap gap-1.5">
                                {c.skills.map((skill) => {
                                  const isHighlighted =
                                    normalizedQuery &&
                                    skill
                                      .toLowerCase()
                                      .includes(normalizedQuery);
                                  return (
                                    <span
                                      key={skill}
                                      className={`rounded-md px-2 py-0.5 text-[11px] font-medium ${
                                        isHighlighted
                                          ? "bg-[#E6F4F1] font-semibold text-[#0D7A6F] ring-1 ring-[#0D7A6F]/30"
                                          : "bg-[#F1F5F9] text-[#334155]"
                                      }`}
                                    >
                                      {skill}
                                    </span>
                                  );
                                })}
                              </div>
                            </div>

                            {/* Action Row */}
                            <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 border-t border-[#F1F5F9] pt-3">
                              <span className="text-[11px] text-[#64748B]">
                                Applied {c.appliedDate}
                              </span>
                              <div className="flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => onReviewCandidate(c)}
                                  className="rounded-lg border border-[#E2E8F0] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#0F2942] hover:bg-[#F8FAFC]"
                                >
                                  Quick review
                                </button>
                                <button
                                  type="button"
                                  onClick={() => onScheduleCandidate(c)}
                                  className="inline-flex items-center gap-1 rounded-lg border border-[#E2E8F0] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#0F2942] hover:bg-[#F8FAFC]"
                                >
                                  <Calendar className="h-3 w-3" />
                                  Schedule
                                </button>
                                <Link
                                  href={`/hr/candidates/${c.id}`}
                                  className="inline-flex items-center gap-1 rounded-lg bg-[#0D7A6F] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#0A635A]"
                                >
                                  View profile{" "}
                                  <ArrowRight className="h-3 w-3" />
                                </Link>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

              {/* Matching Jobs Results */}
              {(scope === "all" || scope === "jobs") &&
                matchingJobs.length > 0 && (
                  <div>
                    <div className="mb-3 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Briefcase className="h-4 w-4 text-[#1640D6]" />
                        <h2 className="text-sm font-bold text-[#0F2942]">
                          Active jobs ({matchingJobs.length})
                        </h2>
                      </div>
                      <Link
                        href="/hr/jobs"
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#0D7A6F] hover:underline"
                      >
                        Manage all jobs{" "}
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>

                    <div className="grid grid-cols-1 gap-3.5 lg:grid-cols-2">
                      {matchingJobs.map((job) => (
                        <div
                          key={job.id}
                          className="flex flex-col justify-between rounded-xl border border-[#E2E8F0] bg-white p-4 transition-colors hover:border-[#CBD5E1]"
                        >
                          <div>
                            <div className="flex items-start justify-between gap-3">
                              <div>
                                <Link
                                  href={`/hr/jobs/${job.id}`}
                                  className="text-[14.5px] font-bold text-[#0F2942] hover:text-[#0D7A6F] hover:underline"
                                >
                                  {job.title}
                                </Link>
                                <div className="mt-0.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#64748B]">
                                  <span className="inline-flex items-center gap-1">
                                    <Building2 className="h-3.5 w-3.5 text-[#94A3B8]" />
                                    {job.department}
                                  </span>
                                  <span className="inline-flex items-center gap-1">
                                    <MapPin className="h-3.5 w-3.5 text-[#94A3B8]" />
                                    {job.location} · {job.workMode}
                                  </span>
                                </div>
                              </div>

                              <div className="flex items-center gap-1.5">
                                <StatusPill label={job.hiringStatus} />
                                <StatusPill label={job.priority} />
                              </div>
                            </div>

                            <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-[#475569]">
                              {job.summary}
                            </p>

                            <div className="mt-2.5 flex flex-wrap items-center gap-3 text-[11.5px] text-[#64748B]">
                              <span className="font-medium text-[#0F2942]">
                                {job.salaryRange}
                              </span>
                              <span>·</span>
                              <span>{job.applicants} applicants</span>
                              <span>·</span>
                              <span>Posted {job.postedDate}</span>
                            </div>
                          </div>

                          <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 border-t border-[#F1F5F9] pt-3">
                            <button
                              type="button"
                              onClick={() => {
                                onSearchQueryChange(job.title);
                                setScope("candidates");
                                setResultsExpanded(true);
                              }}
                              className="inline-flex items-center gap-1 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-1.5 text-xs font-semibold text-[#0F2942] hover:border-[#0D7A6F] hover:text-[#0D7A6F]"
                            >
                              <Sparkles className="h-3 w-3 text-[#0D7A6F]" />
                              Match candidates
                            </button>

                            <Link
                              href={`/hr/jobs/${job.id}`}
                              className="inline-flex items-center gap-1 rounded-lg bg-[#1640D6] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#1D4ED8]"
                            >
                              View job &amp; pipeline{" "}
                              <ArrowRight className="h-3 w-3" />
                            </Link>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
            </>
          )}
        </div>
      )}
    </section>
  );
}
