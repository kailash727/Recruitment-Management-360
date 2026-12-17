"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Briefcase, MapPin, Search, Sparkles, User, X } from "lucide-react";
import type { HrCandidate, HrJob } from "@/types/recruitment";

const QUICK_LOCATIONS = [
  "Remote",
  "New York, NY",
  "Austin, TX",
  "San Francisco, CA",
  "Chicago, IL",
  "Boston, MA",
];

const POPULAR_SKILLS = [
  "React",
  "Figma",
  "SQL",
  "TypeScript",
  "Design systems",
  "Product strategy",
  "Python",
];

export interface HrSearchBarProps {
  query: string;
  onQueryChange: (val: string) => void;
  location: string;
  onLocationChange: (val: string) => void;
  onSubmit?: () => void;
  queryPlaceholder?: string;
  locationPlaceholder?: string;
  buttonLabel?: string;
  candidates?: HrCandidate[];
  jobs?: HrJob[];
  onPickSkill?: (skill: string) => void;
  className?: string;
}

export function HrSearchBar({
  query,
  onQueryChange,
  location,
  onLocationChange,
  onSubmit,
  queryPlaceholder = "Candidate name, skills, job title, or keywords",
  locationPlaceholder = 'City, state, zip code, or "remote"',
  buttonLabel = "Find matches",
  candidates = [],
  jobs = [],
  onPickSkill,
  className = "",
}: HrSearchBarProps) {
  const [keywordOpen, setKeywordOpen] = useState(false);
  const [locationOpen, setLocationOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setKeywordOpen(false);
        setLocationOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const trimmed = query.trim().toLowerCase();
  const suggestedCandidates = trimmed
    ? candidates
        .filter((c) =>
          `${c.name} ${c.role} ${c.skills.join(" ")} ${c.currentCompany ?? ""}`
            .toLowerCase()
            .includes(trimmed)
        )
        .slice(0, 4)
    : candidates.slice(0, 3);

  const suggestedJobs = trimmed
    ? jobs
        .filter((j) =>
          `${j.title} ${j.department} ${j.requirements}`
            .toLowerCase()
            .includes(trimmed)
        )
        .slice(0, 3)
    : jobs.slice(0, 3);

  const showKeywordDropdown =
    keywordOpen && (candidates.length > 0 || jobs.length > 0);

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setKeywordOpen(false);
    setLocationOpen(false);
    onSubmit?.();
  };

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      <form
        onSubmit={handleFormSubmit}
        className="flex flex-col items-stretch rounded-2xl border border-[#CBD5E1] bg-white p-1.5 shadow-sm transition-shadow focus-within:shadow-md md:flex-row md:items-center md:rounded-full"
      >
        {/* Keyword / Role / Candidate input */}
        <div className="relative flex flex-1 items-center rounded-xl px-3.5 py-2 transition-all focus-within:ring-2 focus-within:ring-[#1D4ED8] md:rounded-full">
          <Search
            className="mr-2.5 h-4 w-4 shrink-0 text-[#0F2942]"
            aria-hidden="true"
          />
          <input
            type="text"
            value={query}
            onFocus={() => {
              setKeywordOpen(true);
              setLocationOpen(false);
            }}
            onKeyDown={(e) => {
              if (e.key === "Escape") setKeywordOpen(false);
            }}
            onChange={(e) => {
              onQueryChange(e.target.value);
              setKeywordOpen(true);
            }}
            placeholder={queryPlaceholder}
            aria-label={queryPlaceholder}
            className="w-full bg-transparent text-[14px] text-[#0F2942] placeholder:text-[#64748B] focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => onQueryChange("")}
              aria-label="Clear search query"
              className="ml-1.5 rounded-full p-1 text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#0F2942]"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        {/* Vertical divider */}
        <div
          className="mx-1 hidden h-7 w-px shrink-0 bg-[#CBD5E1] md:block"
          aria-hidden="true"
        />
        <div
          className="my-1 h-px w-full bg-[#E2E8F0] md:hidden"
          aria-hidden="true"
        />

        {/* Location / Remote input (with crisp blue focus ring like the reference) */}
        <div className="relative flex flex-1 items-center rounded-xl px-3.5 py-2 transition-all focus-within:ring-2 focus-within:ring-[#1D4ED8] md:max-w-[330px] md:rounded-full">
          <MapPin
            className="mr-2.5 h-4 w-4 shrink-0 text-[#0F2942]"
            aria-hidden="true"
          />
          <input
            type="text"
            value={location}
            onFocus={() => {
              setLocationOpen(true);
              setKeywordOpen(false);
            }}
            onKeyDown={(e) => {
              if (e.key === "Escape") setLocationOpen(false);
            }}
            onChange={(e) => {
              onLocationChange(e.target.value);
              setLocationOpen(true);
            }}
            placeholder={locationPlaceholder}
            aria-label={locationPlaceholder}
            className="w-full bg-transparent text-[14px] text-[#0F2942] placeholder:text-[#64748B] focus:outline-none"
          />
          {location && (
            <button
              type="button"
              onClick={() => onLocationChange("")}
              aria-label="Clear location"
              className="ml-1.5 rounded-full p-1 text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#0F2942]"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        {/* Submit CTA */}
        <button
          type="submit"
          className="mt-1.5 inline-flex shrink-0 items-center justify-center rounded-xl bg-[#1640D6] px-6 py-2.5 text-[14px] font-bold text-white transition-colors hover:bg-[#1D4ED8] md:mt-0 md:ml-1.5 md:rounded-full"
        >
          {buttonLabel}
        </button>
      </form>

      {/* LinkedIn / Naukri Smart Autocomplete Dropdown */}
      {showKeywordDropdown && (
        <div className="absolute left-0 right-0 top-[calc(100%+8px)] z-40 rounded-2xl border border-[#E2E8F0] bg-white p-4 shadow-lg md:max-w-[680px]">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {suggestedCandidates.length > 0 && (
              <div>
                <div className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold tracking-wider text-[#64748B] uppercase">
                  <User className="h-3.5 w-3.5 text-[#0D7A6F]" />
                  {trimmed ? "Matching candidates" : "Top candidates"}
                </div>
                <div className="space-y-1">
                  {suggestedCandidates.map((c) => (
                    <Link
                      key={c.id}
                      href={`/hr/candidates/${c.id}`}
                      onClick={() => setKeywordOpen(false)}
                      className="flex items-center justify-between rounded-xl px-2.5 py-2 transition-colors hover:bg-[#F8FAFC]"
                    >
                      <div className="min-w-0">
                        <div className="truncate text-[13px] font-semibold text-[#0F2942]">
                          {c.name}
                        </div>
                        <div className="truncate text-[11.5px] text-[#64748B]">
                          {c.role} · {c.location}
                        </div>
                      </div>
                      <span className="ml-2 shrink-0 rounded-md bg-[#E6F4F1] px-2 py-0.5 text-[11px] font-semibold text-[#0D7A6F]">
                        {c.aiMatch}%
                      </span>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {suggestedJobs.length > 0 && (
              <div>
                <div className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold tracking-wider text-[#64748B] uppercase">
                  <Briefcase className="h-3.5 w-3.5 text-[#1640D6]" />
                  {trimmed ? "Matching jobs" : "Active jobs"}
                </div>
                <div className="space-y-1">
                  {suggestedJobs.map((j) => (
                    <Link
                      key={j.id}
                      href={`/hr/jobs/${j.id}`}
                      onClick={() => setKeywordOpen(false)}
                      className="flex items-center justify-between rounded-xl px-2.5 py-2 transition-colors hover:bg-[#F8FAFC]"
                    >
                      <div className="min-w-0">
                        <div className="truncate text-[13px] font-semibold text-[#0F2942]">
                          {j.title}
                        </div>
                        <div className="truncate text-[11.5px] text-[#64748B]">
                          {j.department} · {j.workMode} · {j.applicants} applicants
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="mt-3 border-t border-[#F1F5F9] pt-3">
            <div className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold tracking-wider text-[#64748B] uppercase">
              <Sparkles className="h-3.5 w-3.5 text-[#0D7A6F]" />
              Quick skill &amp; keyword tags
            </div>
            <div className="flex flex-wrap gap-1.5">
              {POPULAR_SKILLS.map((skill) => (
                <button
                  key={skill}
                  type="button"
                  onClick={() => {
                    if (onPickSkill) onPickSkill(skill);
                    else onQueryChange(skill);
                    setKeywordOpen(false);
                  }}
                  className="rounded-full border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-1 text-xs font-medium text-[#334155] transition-colors hover:border-[#0D7A6F] hover:bg-[#E6F4F1] hover:text-[#0D7A6F]"
                >
                  {skill}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Location Quick-Pick Popover */}
      {locationOpen && (
        <div className="absolute right-0 top-[calc(100%+8px)] z-40 w-full rounded-2xl border border-[#E2E8F0] bg-white p-3.5 shadow-lg md:w-[340px]">
          <div className="mb-2 text-[11px] font-semibold tracking-wider text-[#64748B] uppercase">
            Popular locations &amp; work modes
          </div>
          <div className="flex flex-wrap gap-1.5">
            {QUICK_LOCATIONS.map((loc) => (
              <button
                key={loc}
                type="button"
                onClick={() => {
                  onLocationChange(loc);
                  setLocationOpen(false);
                }}
                className="inline-flex items-center gap-1 rounded-full border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-1 text-xs font-medium text-[#334155] transition-colors hover:border-[#1D4ED8] hover:bg-[#EFF6FF] hover:text-[#1D4ED8]"
              >
                <MapPin className="h-3 w-3" />
                {loc}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
