"use client";

import React, { Suspense, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Bookmark,
  Briefcase,
  Building2,
  ChevronDown,
  EyeOff,
  FileText,
  MapPin,
  Search,
  Share2,
  Sparkles,
  Star,
} from "lucide-react";
import {
  CandidateShell,
  JOB_TITLE_OPTIONS,
} from "@/components/candidate/CandidateShell";
import {
  useCandidateJobs,
  useCandidateProfile,
  useToggleSavedJob,
} from "@/hooks/useRecruitmentQueries";
import { scoreJobAgainstResume } from "@/lib/resumeAnalyzer";

type JobsTab = "recommended" | "might-like" | "saved" | "explore";
type SortOption = "recently" | "match" | "az" | "salary" | "rating";

function CandidateBrowseJobsContent() {
  const searchParams = useSearchParams();
  const { data: jobs = [] } = useCandidateJobs();
  const { data: profile } = useCandidateProfile();
  const toggleSave = useToggleSavedJob();

  const paramTab = searchParams.get("tab");
  const paramMinMatch = Number(searchParams.get("minMatch") ?? "0");
  const initialMinMatch =
    Number.isFinite(paramMinMatch) && paramMinMatch >= 0 && paramMinMatch <= 95
      ? paramMinMatch
      : 0;

  const [tabOverride, setTabOverride] = useState<JobsTab | null>(null);
  const activeTab: JobsTab =
    tabOverride ??
    (paramTab === "saved"
      ? "saved"
      : paramTab === "explore"
      ? "explore"
      : "recommended");

  const [hiddenIds, setHiddenIds] = useState<string[]>([]);
  const [selectedJobId, setSelectedJobId] = useState<string>("");
  const [alertEnabled, setAlertEnabled] = useState(true);
  const [appliedToast, setAppliedToast] = useState<string | null>(null);

  // Header Search Bar State synced with CandidateShell
  const [selectedTitle, setSelectedTitle] = useState("All job titles");
  const [keyword, setKeyword] = useState("");
  const [locationQuery, setLocationQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState<string | null>(null);

  // Filter Sidebar State (Image 2)
  const [sortBy, setSortBy] = useState<SortOption>(
    initialMinMatch > 0 ? "match" : "recently"
  );
  const [minMatchPercent, setMinMatchPercent] = useState<number>(initialMinMatch);
  const [maxSalaryK, setMaxSalaryK] = useState<number>(250);
  const [selectedJobTypes, setSelectedJobTypes] = useState<string[]>([]);
  const [selectedWorkModes, setSelectedWorkModes] = useState<string[]>([]);
  const [selectedExpLevels, setSelectedExpLevels] = useState<string[]>([]);

  const uploadedResume = profile?.resume ?? null;

  const toggleItem = (list: string[], value: string, setter: (v: string[]) => void) => {
    setter(
      list.includes(value) ? list.filter((x) => x !== value) : [...list, value]
    );
  };

  const resetFilters = () => {
    setSortBy("recently");
    setMinMatchPercent(0);
    setMaxSalaryK(250);
    setSelectedJobTypes([]);
    setSelectedWorkModes([]);
    setSelectedExpLevels([]);
  };

  const jobsWithResumeMatch = useMemo(() => {
    return jobs.map((job) => {
      if (!uploadedResume) {
        return { ...job, effectiveMatch: job.matchPercent, fromResume: false };
      }
      const res = scoreJobAgainstResume(job, uploadedResume);
      return {
        ...job,
        effectiveMatch: res.matchPercent,
        fromResume: true,
      };
    });
  }, [jobs, uploadedResume]);

  const visibleBase = jobsWithResumeMatch.filter((j) => !hiddenIds.includes(j.id));

  const hasActiveSearch =
    selectedTitle !== "All job titles" ||
    keyword.trim().length > 0 ||
    locationQuery.trim().length > 0 ||
    activeFilter !== null;

  const matchesSearchFilters = (
    job: (typeof visibleBase)[number],
    titleOverride?: string
  ) => {
    const titleVal = titleOverride ?? selectedTitle;
    const matchesTitle =
      titleVal === "All job titles" ||
      job.title.toLowerCase() === titleVal.toLowerCase();

    const q = keyword.trim().toLowerCase();
    const matchesKeyword =
      !q ||
      `${job.title} ${job.company} ${job.department} ${job.location} ${job.about} ${(job.tags ?? []).join(" ")}`
        .toLowerCase()
        .includes(q);

    const loc = locationQuery.trim().toLowerCase();
    const matchesLocation =
      !loc || `${job.location} ${job.workMode}`.toLowerCase().includes(loc);

    const matchesQuickFilter =
      !activeFilter ||
      job.workMode === activeFilter ||
      job.employmentType === activeFilter;

    return (
      matchesTitle &&
      matchesKeyword &&
      matchesLocation &&
      matchesQuickFilter
    );
  };

  const searchFilteredBase = visibleBase.filter((j) => matchesSearchFilters(j));

  const recommendedCount = searchFilteredBase.filter(
    (j) => j.category === "recommended" || !j.category
  ).length;
  const mightLikeCount = searchFilteredBase.filter(
    (j) => j.category === "might-like"
  ).length;
  const savedCount = searchFilteredBase.filter((j) => j.saved).length;
  const exploreCount = searchFilteredBase.length;

  const tabFiltered = searchFilteredBase.filter((j) => {
    if (activeTab === "recommended") {
      return j.category === "recommended" || !j.category;
    }
    if (activeTab === "might-like") return j.category === "might-like";
    if (activeTab === "saved") return Boolean(j.saved);
    return true;
  });

  const handleSelectedTitleChange = (val: string) => {
    setSelectedTitle(val);
    if (val !== "All job titles" && activeTab !== "saved" && activeTab !== "explore") {
      const nextMatches = visibleBase.filter((j) => matchesSearchFilters(j, val));
      const inCurrentTab = nextMatches.some((j) =>
        activeTab === "recommended"
          ? j.category === "recommended" || !j.category
          : j.category === "might-like"
      );
      if (!inCurrentTab && nextMatches.length > 0) {
        setTabOverride("explore");
      }
    }
  };

  const handleSearchSubmit = () => {
    if (
      activeTab !== "saved" &&
      activeTab !== "explore" &&
      tabFiltered.length === 0 &&
      searchFilteredBase.length > 0
    ) {
      setTabOverride("explore");
    }
  };

  const filtered = tabFiltered
    .filter((j) => {
      const matchesPercent = j.effectiveMatch >= minMatchPercent;
      const matchesSalary = (j.salaryK ?? 120) <= maxSalaryK;
      const matchesType =
        selectedJobTypes.length === 0 ||
        selectedJobTypes.includes(j.employmentType);
      const matchesMode =
        selectedWorkModes.length === 0 ||
        selectedWorkModes.includes(j.workMode);
      const matchesExp =
        selectedExpLevels.length === 0 ||
        (j.experienceLevel && selectedExpLevels.includes(j.experienceLevel));
      return (
        matchesPercent &&
        matchesSalary &&
        matchesType &&
        matchesMode &&
        matchesExp
      );
    })
    .sort((a, b) => {
      if (sortBy === "match") return b.effectiveMatch - a.effectiveMatch;
      if (sortBy === "az") return a.title.localeCompare(b.title);
      if (sortBy === "salary") return (b.salaryK ?? 0) - (a.salaryK ?? 0);
      if (sortBy === "rating") return (b.rating ?? 0) - (a.rating ?? 0);
      return 0;
    });

  const activeJob =
    filtered.find((j) => j.id === selectedJobId) ?? filtered[0] ?? null;

  return (
    <CandidateShell>
      {/* Top-Center Search Bar directly below the header divider */}
      <div className="mx-auto mb-6 max-w-[900px]">
        <div className="flex flex-col items-stretch gap-2 rounded-2xl border border-[#E2E8F0] bg-white p-2 shadow-sm lg:flex-row lg:items-center dark:border-slate-800 dark:bg-slate-900">
          <div className="relative flex items-center border-b border-[#E2E8F0] pb-2 lg:w-[210px] lg:border-b-0 lg:border-r lg:pb-0 lg:pr-3 dark:border-slate-700">
            <select
              value={selectedTitle}
              onChange={(e) => handleSelectedTitleChange(e.target.value)}
              aria-label="Job title filter"
              className="w-full appearance-none bg-transparent py-1.5 pl-2.5 pr-7 text-sm font-medium text-[#0F2942] focus:outline-none dark:text-slate-100"
            >
              {JOB_TITLE_OPTIONS.map((title) => (
                <option key={title} value={title} className="dark:bg-slate-900">
                  {title}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-3 h-4 w-4 text-[#64748B]" />
          </div>

          <div className="flex-1 border-b border-[#E2E8F0] pb-2 lg:border-b-0 lg:border-r lg:px-3 lg:pb-0 dark:border-slate-700">
            <input
              type="text"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  handleSearchSubmit();
                }
              }}
              placeholder="Enter keyword / designation / companies"
              className="w-full bg-transparent py-1.5 text-sm text-[#0F2942] placeholder:text-[#94A3B8] focus:outline-none dark:text-slate-100"
            />
          </div>

          <div className="flex items-center gap-2 lg:w-[200px] lg:px-2">
            <MapPin className="h-4 w-4 shrink-0 text-[#94A3B8]" />
            <input
              type="text"
              value={locationQuery}
              onChange={(e) => setLocationQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  handleSearchSubmit();
                }
              }}
              placeholder="Enter location"
              className="w-full bg-transparent py-1.5 text-sm text-[#0F2942] placeholder:text-[#94A3B8] focus:outline-none dark:text-slate-100"
            />
          </div>

          <button
            type="button"
            onClick={handleSearchSubmit}
            className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#2563EB] px-6 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#1D4ED8]"
          >
            <Search className="h-4 w-4" />
            Search
          </button>
        </div>

        <div className="mt-2.5 flex flex-wrap items-center justify-center gap-2">
          <span className="text-xs font-medium text-[#64748B] dark:text-slate-400">
            Filters:
          </span>
          {["Remote", "Hybrid", "On-site", "Full-time", "Internship"].map(
            (filter) => {
              const active = activeFilter === filter;
              return (
                <button
                  key={filter}
                  type="button"
                  onClick={() => setActiveFilter(active ? null : filter)}
                  className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                    active
                      ? "border-[#2563EB] bg-[#EFF6FF] text-[#1D4ED8] dark:border-blue-500 dark:bg-blue-950/60 dark:text-blue-300"
                      : "border-[#E2E8F0] bg-white text-[#475569] hover:bg-[#F8FAFC] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
                  }`}
                >
                  {filter}
                </button>
              );
            }
          )}
          {(selectedTitle !== "All job titles" ||
            keyword ||
            locationQuery ||
            activeFilter) && (
            <button
              type="button"
              onClick={() => {
                handleSelectedTitleChange("All job titles");
                setKeyword("");
                setLocationQuery("");
                setActiveFilter(null);
              }}
              className="text-xs font-semibold text-[#0D7A6F] hover:underline dark:text-teal-400"
            >
              Clear filters
            </button>
          )}
        </div>
      </div>

      {/* Header + Image 1 Tabs */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-[24px] font-bold tracking-tight text-[#0F2942]">
            Recommended jobs for you
          </h1>
          <p className="mt-0.5 text-[13.5px] text-[#64748B]">
            Explore opportunities matched to your experience.
          </p>
        </div>

        {/* Set Alert Toggle (Image 3) */}
        <div className="flex items-center gap-2.5 self-start rounded-xl border border-[#E2E8F0] bg-white px-3.5 py-2 sm:self-auto">
          <span className="text-xs font-semibold text-[#0F2942]">
            Set alert
          </span>
          <button
            type="button"
            role="switch"
            aria-checked={alertEnabled}
            onClick={() => setAlertEnabled((v) => !v)}
            className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${
              alertEnabled ? "bg-[#0D7A6F]" : "bg-[#CBD5E1]"
            }`}
          >
            <span
              className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${
                alertEnabled ? "translate-x-4.5" : "translate-x-1"
              }`}
            />
          </button>
        </div>
      </div>

      {/* Tabs: Recommended | You might like | Saved | Explore */}
      <div className="mt-4 flex flex-wrap gap-6 border-b border-[#E2E8F0]">
        {[
          { key: "recommended", label: "Recommended", count: recommendedCount },
          { key: "might-like", label: "You might like", count: mightLikeCount },
          { key: "saved", label: "Saved", count: savedCount },
          { key: "explore", label: "Explore", count: exploreCount },
        ].map((t) => {
          const isActive = activeTab === t.key;
          return (
            <button
              key={t.key}
              type="button"
              onClick={() => setTabOverride(t.key as JobsTab)}
              className={`border-b-2 pb-3 text-sm font-semibold transition-colors ${
                isActive
                  ? "border-[#0F2942] text-[#0F2942]"
                  : "border-transparent text-[#64748B] hover:text-[#0F2942]"
              }`}
            >
              {t.label} ({t.count})
            </button>
          );
        })}
      </div>

      {appliedToast && (
        <div className="mt-4 rounded-lg border border-[#D1FAE5] bg-[#ECFDF5] px-4 py-2 text-xs font-medium text-[#0D7A6F]">
          {appliedToast}
        </div>
      )}

      {uploadedResume && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#2563EB]/25 bg-[#EFF6FF] px-4 py-2.5 text-xs text-[#1E3A8A] dark:border-blue-900/60 dark:bg-blue-950/40 dark:text-blue-200">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-[#2563EB]" />
            <span>
              Resume analysis active:{" "}
              <strong>{uploadedResume.fileName}</strong> (
              {uploadedResume.analyzed.detectedSkills.length} skills · ATS{" "}
              {uploadedResume.analyzed.atsScore}%)
            </span>
          </div>
          <Link
            href="/candidate/profile#section-resume"
            className="font-semibold text-[#2563EB] underline dark:text-blue-300"
          >
            Update resume
          </Link>
        </div>
      )}

      {/* 3-Column Layout: Left Filter Sidebar (Image 2) + Middle Job Cards (Image 1) + Right Detail Pane (Image 3) */}
      <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left Filter Sidebar (Image 2) */}
        <aside className="rounded-xl border border-[#E2E8F0] bg-white p-4 self-start lg:col-span-3">
          <div className="flex items-center justify-between border-b border-[#F1F5F9] pb-3">
            <h2 className="text-sm font-bold text-[#0F2942]">Filter</h2>
            <button
              type="button"
              onClick={resetFilters}
              className="text-xs font-semibold text-[#0D7A6F] hover:underline"
            >
              Reset
            </button>
          </div>

          {/* Sort By */}
          <div className="mt-4">
            <h3 className="text-xs font-bold text-[#0F2942]">Sort By</h3>
            <div className="mt-2 grid grid-cols-2 gap-2 text-xs text-[#475569]">
              {[
                { key: "recently", label: "Recently" },
                { key: "match", label: "Match %" },
                { key: "az", label: "A-Z" },
                { key: "salary", label: "Top Salary" },
                { key: "rating", label: "Rating" },
              ].map((opt) => (
                <label
                  key={opt.key}
                  className="flex cursor-pointer items-center gap-1.5"
                >
                  <input
                    type="radio"
                    name="sortBy"
                    checked={sortBy === opt.key}
                    onChange={() => setSortBy(opt.key as SortOption)}
                    className="accent-[#0D7A6F]"
                  />
                  <span>{opt.label}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Resume Match % Filter */}
          <div className="mt-5">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold text-[#0F2942]">
                {uploadedResume ? "Resume Match %" : "Profile Match %"}
              </h3>
              <span className="text-[11px] font-semibold text-[#2563EB]">
                {minMatchPercent === 0 ? "All" : `≥ ${minMatchPercent}%`}
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={95}
              step={5}
              value={minMatchPercent}
              onChange={(e) => setMinMatchPercent(Number(e.target.value))}
              aria-label="Filter by minimum match percentage"
              className="mt-2 w-full accent-[#2563EB]"
            />
            <div className="mt-1.5 flex flex-wrap gap-1">
              {[0, 60, 75, 85].map((pct) => (
                <button
                  key={pct}
                  type="button"
                  onClick={() => setMinMatchPercent(pct)}
                  className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                    minMatchPercent === pct
                      ? "bg-[#2563EB] text-white"
                      : "border border-[#E2E8F0] text-[#475569] hover:border-[#2563EB]"
                  }`}
                >
                  {pct === 0 ? "All" : `${pct}%+`}
                </button>
              ))}
            </div>
          </div>

          {/* Salary Range */}
          <div className="mt-5">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold text-[#0F2942]">Salary Range</h3>
              <span className="text-[11px] font-semibold text-[#0D7A6F]">
                Up to ${maxSalaryK}k
              </span>
            </div>
            <input
              type="range"
              min={50}
              max={250}
              step={10}
              value={maxSalaryK}
              onChange={(e) => setMaxSalaryK(Number(e.target.value))}
              className="mt-2 w-full accent-[#0D7A6F]"
            />
            <div className="flex justify-between text-[11px] text-[#64748B]">
              <span>$50k</span>
              <span>$250k</span>
            </div>
          </div>

          {/* Job Type */}
          <div className="mt-5">
            <h3 className="text-xs font-bold text-[#0F2942]">Job Type</h3>
            <div className="mt-2 grid grid-cols-2 gap-2 text-xs text-[#475569]">
              {[
                "Full-time",
                "Part-time",
                "Contractual",
                "Freelance",
                "Internship",
              ].map((type) => (
                <label
                  key={type}
                  className="flex cursor-pointer items-center gap-1.5"
                >
                  <input
                    type="checkbox"
                    checked={selectedJobTypes.includes(type)}
                    onChange={() =>
                      toggleItem(selectedJobTypes, type, setSelectedJobTypes)
                    }
                    className="rounded accent-[#0D7A6F]"
                  />
                  <span>{type}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Work Location */}
          <div className="mt-5">
            <h3 className="text-xs font-bold text-[#0F2942]">
              Work Location
            </h3>
            <div className="mt-2 grid grid-cols-2 gap-2 text-xs text-[#475569]">
              {["On-site", "Remote", "Hybrid"].map((mode) => (
                <label
                  key={mode}
                  className="flex cursor-pointer items-center gap-1.5"
                >
                  <input
                    type="checkbox"
                    checked={selectedWorkModes.includes(mode)}
                    onChange={() =>
                      toggleItem(selectedWorkModes, mode, setSelectedWorkModes)
                    }
                    className="rounded accent-[#0D7A6F]"
                  />
                  <span>{mode}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Experience Level */}
          <div className="mt-5">
            <h3 className="text-xs font-bold text-[#0F2942]">
              Experience Level
            </h3>
            <div className="mt-2 grid grid-cols-2 gap-2 text-xs text-[#475569]">
              {["Fresher", "Beginner", "Intermediate", "Expert"].map((lvl) => (
                <label
                  key={lvl}
                  className="flex cursor-pointer items-center gap-1.5"
                >
                  <input
                    type="checkbox"
                    checked={selectedExpLevels.includes(lvl)}
                    onChange={() =>
                      toggleItem(selectedExpLevels, lvl, setSelectedExpLevels)
                    }
                    className="rounded accent-[#0D7A6F]"
                  />
                  <span>{lvl}</span>
                </label>
              ))}
            </div>
          </div>
        </aside>

        {/* Middle Column: Job Cards (Image 1) */}
        <div className="space-y-3 lg:col-span-4">
          {filtered.length === 0 ? (
            <div className="rounded-xl border border-[#E2E8F0] bg-white p-6 text-center text-sm text-[#64748B]">
              <div>
                {activeTab === "saved"
                  ? "No saved jobs yet. Click Save on any job to bookmark it."
                  : "No jobs match your selected filters."}
              </div>
              {hasActiveSearch && (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedTitle("All job titles");
                    setKeyword("");
                    setLocationQuery("");
                    setActiveFilter(null);
                  }}
                  className="mt-3 rounded-full border border-[#CBD5E1] px-4 py-1.5 text-xs font-semibold text-[#0D7A6F] hover:bg-[#F8FAFC]"
                >
                  Clear search filters
                </button>
              )}
            </div>
          ) : (
            filtered.map((job) => {
              const isSelected = activeJob?.id === job.id;
              return (
                <div
                  key={job.id}
                  onClick={() => setSelectedJobId(job.id)}
                  className={`cursor-pointer rounded-xl border bg-white p-4 transition-all ${
                    isSelected
                      ? "border-[#0D7A6F] ring-1 ring-[#0D7A6F]"
                      : "border-[#E2E8F0] hover:border-[#CBD5E1]"
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="text-[15px] font-bold text-[#0F2942]">
                        {job.title}
                      </h3>
                      <div className="mt-0.5 flex items-center gap-1.5 text-xs text-[#475569]">
                        <span className="font-semibold">{job.company}</span>
                        {job.rating && (
                          <>
                            <Star className="h-3.5 w-3.5 fill-[#F59E0B] text-[#F59E0B]" />
                            <span>{job.rating}</span>
                            <span className="text-[#94A3B8]">
                              | {job.reviewsCount?.toLocaleString()} Reviews
                            </span>
                          </>
                        )}
                      </div>
                    </div>

                    <div
                      style={{ backgroundColor: job.logoColor }}
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-sm font-bold text-white"
                    >
                      {job.logoInitial}
                    </div>
                  </div>

                  <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#475569]">
                    <span className="inline-flex items-center gap-1">
                      <Briefcase className="h-3.5 w-3.5 text-[#64748B]" />
                      {job.level}
                    </span>
                    <span>{job.salaryRange}</span>
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5 text-[#64748B]" />
                      {job.workMode}
                    </span>
                  </div>

                  <p className="mt-2 line-clamp-1 text-xs text-[#64748B]">
                    <FileText className="mr-1 inline h-3.5 w-3.5 text-[#94A3B8]" />
                    {job.about}
                  </p>

                  <div className="mt-2 flex flex-wrap items-center gap-2 text-[11px] text-[#64748B]">
                    <span
                      className={`rounded-full px-2 py-0.5 font-bold ${
                        job.effectiveMatch >= 80
                          ? "bg-[#E6F4F1] text-[#0D7A6F]"
                          : job.effectiveMatch >= 60
                          ? "bg-[#EFF6FF] text-[#1D4ED8]"
                          : "bg-[#FEF3C7] text-[#B45309]"
                      }`}
                    >
                      {job.effectiveMatch}% {job.fromResume ? "resume match" : "match"}
                    </span>
                    <span>{(job.tags ?? []).join(" · ")}</span>
                  </div>

                  <div className="mt-3 flex items-center justify-between border-t border-[#F1F5F9] pt-2.5 text-xs text-[#64748B]">
                    <span>{job.postedAgo}</span>
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setHiddenIds((prev) => [...prev, job.id]);
                        }}
                        className="inline-flex items-center gap-1 hover:text-[#0F2942]"
                      >
                        <EyeOff className="h-3.5 w-3.5" />
                        Hide
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleSave.mutate(job.id);
                        }}
                        className={`inline-flex items-center gap-1 font-medium ${
                          job.saved
                            ? "text-[#0D7A6F]"
                            : "hover:text-[#0F2942]"
                        }`}
                      >
                        <Bookmark className="h-3.5 w-3.5" />
                        {job.saved ? "Saved" : "Save"}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Right Column: Split Job Detail Panel (Image 3) */}
        <div className="lg:col-span-5">
          {activeJob ? (
            <div className="sticky top-20 rounded-xl border border-[#E2E8F0] bg-white p-5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h2 className="text-[20px] font-bold text-[#0F2942]">
                    {activeJob.title}
                  </h2>
                  <p className="mt-0.5 text-xs text-[#64748B]">
                    {activeJob.company} · {activeJob.location} ·{" "}
                    {activeJob.postedAgo}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setAppliedToast(`Share link copied for ${activeJob.title}`)
                  }
                  className="rounded-lg p-2 text-[#64748B] hover:bg-[#F8FAFC]"
                  aria-label="Share job"
                >
                  <Share2 className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-4 space-y-2 text-xs text-[#475569]">
                <div className="flex items-center gap-2">
                  <Briefcase className="h-4 w-4 text-[#64748B]" />
                  <span>
                    {activeJob.salaryRange} · {activeJob.workMode} ·{" "}
                    {activeJob.employmentType} · {activeJob.level}
                  </span>
                </div>
                {activeJob.companySize && (
                  <div className="flex items-center gap-2">
                    <Building2 className="h-4 w-4 text-[#64748B]" />
                    <span>{activeJob.companySize}</span>
                  </div>
                )}
              </div>

              {/* 1-Click Apply + Save */}
              <div className="mt-4 flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() =>
                    setAppliedToast(
                      `1-click application submitted for ${activeJob.title} at ${activeJob.company}`
                    )
                  }
                  className="rounded-full bg-[#2563EB] px-6 py-2 text-sm font-semibold text-white hover:bg-[#1D4ED8]"
                >
                  Apply
                </button>
                <button
                  type="button"
                  onClick={() => toggleSave.mutate(activeJob.id)}
                  className={`rounded-full border px-5 py-2 text-sm font-semibold ${
                    activeJob.saved
                      ? "border-[#0D7A6F] bg-[#E6F4F1] text-[#0D7A6F]"
                      : "border-[#CBD5E1] bg-white text-[#0F2942] hover:bg-[#F8FAFC]"
                  }`}
                >
                  {activeJob.saved ? "Saved" : "Save"}
                </button>
                <Link
                  href={`/candidate/jobs/${activeJob.id}`}
                  className="ml-auto text-xs font-semibold text-[#0D7A6F] hover:underline"
                >
                  Full page →
                </Link>
              </div>

              <hr className="my-5 border-[#E2E8F0]" />

              <h3 className="text-base font-bold text-[#0F2942]">
                About the job
              </h3>
              <div className="mt-3 space-y-3 text-xs leading-relaxed text-[#475569]">
                <div>
                  <div className="font-bold text-[#0F2942]">Overview</div>
                  <p className="mt-1">{activeJob.about}</p>
                </div>
                <div>
                  <div className="font-bold text-[#0F2942]">
                    Responsibilities
                  </div>
                  <p className="mt-1">{activeJob.whatYoullDo}</p>
                </div>
                <div>
                  <div className="font-bold text-[#0F2942]">Requirements</div>
                  <p className="mt-1">{activeJob.whatYoullBring}</p>
                </div>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </CandidateShell>
  );
}

export default function CandidateBrowseJobsPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F8FAFC]" />}>
      <CandidateBrowseJobsContent />
    </Suspense>
  );
}
