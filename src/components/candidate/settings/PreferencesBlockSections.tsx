"use client";

import React, { useState } from "react";
import { Building2, MapPin, Plus, Search, X } from "lucide-react";
import {
  SettingsCard,
  ToggleSwitch,
} from "@/components/candidate/settings/SettingsPrimitives";
import type { CandidateSettings } from "@/types/recruitment";

const SUGGESTED_LOCATIONS = [
  "Bengaluru, India",
  "Chennai, India",
  "Mumbai, India",
  "Hyderabad, India",
  "San Francisco, CA",
  "New York, NY",
  "Remote (US)",
  "Remote (Global)",
  "London, UK",
  "Toronto, Canada",
];

const KNOWN_COMPANIES = [
  "Acme Talent",
  "Solace Health",
  "Poppy Studio",
  "Vertex AI",
  "Stripe",
  "Linear",
  "Figma",
  "Cornixe Edutech",
  "We-intern",
  "Nimbus Cloud",
];

const WORK_MODE_OPTIONS = ["Remote", "Hybrid", "On-site"];
const NOTICE_PERIOD_OPTIONS = [
  "Immediate",
  "2 weeks",
  "15 days",
  "1 month",
  "2 months",
  "3 months",
];

export function JobPreferencesSection({
  settings,
  onUpdate,
  onNotify,
}: {
  settings: CandidateSettings;
  onUpdate: (patch: Partial<CandidateSettings>) => void;
  onNotify: (msg: string) => void;
}) {
  const [addingLocation, setAddingLocation] = useState(false);
  const [locationInput, setLocationInput] = useState("");
  const [editingSalary, setEditingSalary] = useState(false);
  const [salaryInput, setSalaryInput] = useState(
    settings.jobPreferences.expectedSalaryAnnual
  );
  const [currencyInput, setCurrencyInput] = useState(
    settings.jobPreferences.salaryCurrency
  );

  const locations = settings.jobPreferences.preferredLocations;
  const maxReached = locations.length >= 10;

  const addLocation = (loc: string) => {
    const trimmed = loc.trim();
    if (!trimmed || maxReached) return;
    if (locations.some((l) => l.toLowerCase() === trimmed.toLowerCase())) return;
    onUpdate({
      jobPreferences: {
        ...settings.jobPreferences,
        preferredLocations: [...locations, trimmed],
      },
    });
    setLocationInput("");
    onNotify(`Added location: ${trimmed}`);
  };

  const removeLocation = (loc: string) => {
    onUpdate({
      jobPreferences: {
        ...settings.jobPreferences,
        preferredLocations: locations.filter((l) => l !== loc),
      },
    });
    onNotify(`Removed location: ${loc}`);
  };

  const toggleWorkMode = (mode: string) => {
    const current = settings.jobPreferences.workModes;
    const next = current.includes(mode)
      ? current.filter((m) => m !== mode)
      : [...current, mode];
    onUpdate({
      jobPreferences: { ...settings.jobPreferences, workModes: next },
    });
    onNotify("Work mode preferences updated");
  };

  const saveSalary = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdate({
      jobPreferences: {
        ...settings.jobPreferences,
        expectedSalaryAnnual: salaryInput.trim() || "0",
        salaryCurrency: currencyInput,
      },
    });
    setEditingSalary(false);
    onNotify("Expected annual salary updated");
  };

  return (
    <SettingsCard>
      <h2 className="text-xl font-bold text-[#0F2942] dark:text-white">
        Job Preferences
      </h2>
      <p className="mt-1 text-sm text-[#64748B] dark:text-slate-400">
        Recommendations are tailored based on the job preferences in your
        profile. Editing these updates your desired career profile.
      </p>

      <div className="mt-6 space-y-6">
        {/* Preferred Work Location (Maximum 10) */}
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm font-bold text-[#0F2942] dark:text-white">
              Preferred Work Location
            </span>
            <span className="text-xs text-[#64748B] dark:text-slate-400">
              (Maximum 10 · {locations.length}/10 added)
            </span>
          </div>

          {locations.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-2">
              {locations.map((loc) => (
                <span
                  key={loc}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-1 text-xs font-medium text-[#0F2942] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                >
                  <MapPin className="h-3 w-3 text-[#0D7A6F]" />
                  {loc}
                  <button
                    type="button"
                    onClick={() => removeLocation(loc)}
                    aria-label={`Remove ${loc}`}
                    className="ml-0.5 rounded-full p-0.5 text-[#64748B] hover:bg-[#E2E8F0] hover:text-[#0F2942] dark:hover:bg-slate-700 dark:hover:text-white"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              ))}
            </div>
          )}

          {!addingLocation ? (
            <button
              type="button"
              disabled={maxReached}
              onClick={() => setAddingLocation(true)}
              className="mt-2.5 inline-flex items-center gap-1 text-sm font-semibold text-[#2563EB] hover:underline disabled:cursor-not-allowed disabled:opacity-50 dark:text-blue-400"
            >
              <Plus className="h-4 w-4" />
              Add Location
            </button>
          ) : (
            <div className="mt-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 dark:border-slate-800 dark:bg-slate-800/50">
              <div className="flex flex-col gap-2 sm:flex-row">
                <input
                  type="text"
                  value={locationInput}
                  onChange={(e) => setLocationInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addLocation(locationInput);
                    }
                  }}
                  placeholder="Type city or remote region..."
                  className="flex-1 rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm text-[#0F2942] focus:border-[#2563EB] focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                />
                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={maxReached || !locationInput.trim()}
                    onClick={() => addLocation(locationInput)}
                    className="rounded-lg bg-[#2563EB] px-4 py-2 text-sm font-semibold text-white hover:bg-[#1D4ED8] disabled:opacity-40"
                  >
                    Add
                  </button>
                  <button
                    type="button"
                    onClick={() => setAddingLocation(false)}
                    className="rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm font-semibold text-[#475569] dark:border-slate-700 dark:text-slate-300"
                  >
                    Done
                  </button>
                </div>
              </div>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {SUGGESTED_LOCATIONS.filter((l) => !locations.includes(l))
                  .slice(0, 6)
                  .map((suggestion) => (
                    <button
                      key={suggestion}
                      type="button"
                      disabled={maxReached}
                      onClick={() => addLocation(suggestion)}
                      className="rounded-full border border-[#E2E8F0] bg-white px-2.5 py-1 text-xs text-[#475569] hover:border-[#2563EB] hover:text-[#2563EB] disabled:opacity-40 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
                    >
                      + {suggestion}
                    </button>
                  ))}
              </div>
            </div>
          )}
        </div>

        {/* Expected Salary (Annual) */}
        <div className="border-t border-[#E2E8F0] pt-5 dark:border-slate-800">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm font-bold text-[#0F2942] dark:text-white">
              Expected Salary
            </span>
            <span className="text-xs text-[#64748B] dark:text-slate-400">
              (Annual)
            </span>
          </div>

          {!editingSalary ? (
            <div className="mt-2 flex flex-wrap items-center gap-3">
              {settings.jobPreferences.expectedSalaryAnnual ? (
                <span className="rounded-lg bg-[#F8FAFC] px-3 py-1.5 text-sm font-semibold text-[#0F2942] dark:bg-slate-800 dark:text-slate-100">
                  {settings.jobPreferences.salaryCurrency}{" "}
                  {settings.jobPreferences.expectedSalaryAnnual} / year
                </span>
              ) : null}
              <button
                type="button"
                onClick={() => {
                  setSalaryInput(settings.jobPreferences.expectedSalaryAnnual);
                  setCurrencyInput(settings.jobPreferences.salaryCurrency);
                  setEditingSalary(true);
                }}
                className="text-sm font-semibold text-[#2563EB] hover:underline dark:text-blue-400"
              >
                {settings.jobPreferences.expectedSalaryAnnual
                  ? "Edit Salary"
                  : "Add Salary"}
              </button>
            </div>
          ) : (
            <form
              onSubmit={saveSalary}
              className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center"
            >
              <select
                value={currencyInput}
                onChange={(e) =>
                  setCurrencyInput(
                    e.target.value as CandidateSettings["jobPreferences"]["salaryCurrency"]
                  )
                }
                className="rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm font-medium text-[#0F2942] focus:border-[#2563EB] focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              >
                <option value="USD">USD ($)</option>
                <option value="INR">INR (₹)</option>
                <option value="EUR">EUR (€)</option>
                <option value="GBP">GBP (£)</option>
              </select>
              <input
                type="text"
                value={salaryInput}
                onChange={(e) => setSalaryInput(e.target.value)}
                placeholder="e.g. 165,000 or 18,00,000"
                className="flex-1 rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm text-[#0F2942] focus:border-[#2563EB] focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
              <div className="flex gap-2">
                <button
                  type="submit"
                  className="rounded-lg bg-[#2563EB] px-4 py-2 text-sm font-semibold text-white hover:bg-[#1D4ED8]"
                >
                  Save
                </button>
                <button
                  type="button"
                  onClick={() => setEditingSalary(false)}
                  className="rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm font-semibold text-[#475569] dark:border-slate-700 dark:text-slate-300"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}
        </div>

        {/* Work Modes & Notice Period */}
        <div className="grid grid-cols-1 gap-5 border-t border-[#E2E8F0] pt-5 sm:grid-cols-2 dark:border-slate-800">
          <div>
            <div className="text-sm font-bold text-[#0F2942] dark:text-white">
              Preferred Work Mode
            </div>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {WORK_MODE_OPTIONS.map((mode) => {
                const active = settings.jobPreferences.workModes.includes(mode);
                return (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => toggleWorkMode(mode)}
                    className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                      active
                        ? "border-[#2563EB] bg-[#EFF6FF] text-[#1D4ED8] dark:border-blue-500 dark:bg-blue-950/60 dark:text-blue-300"
                        : "border-[#E2E8F0] bg-white text-[#475569] hover:bg-[#F8FAFC] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                    }`}
                  >
                    {mode}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label
              htmlFor="notice-period-select"
              className="block text-sm font-bold text-[#0F2942] dark:text-white"
            >
              Notice Period / Availability
            </label>
            <select
              id="notice-period-select"
              value={settings.jobPreferences.noticePeriod}
              onChange={(e) => {
                onUpdate({
                  jobPreferences: {
                    ...settings.jobPreferences,
                    noticePeriod: e.target.value,
                  },
                });
                onNotify(`Notice period updated to ${e.target.value}`);
              }}
              className="mt-2.5 w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm text-[#0F2942] focus:border-[#2563EB] focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            >
              {NOTICE_PERIOD_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>
    </SettingsCard>
  );
}

export function BlockCompaniesSection({
  settings,
  onUpdate,
  onNotify,
}: {
  settings: CandidateSettings;
  onUpdate: (patch: Partial<CandidateSettings>) => void;
  onNotify: (msg: string) => void;
}) {
  const [query, setQuery] = useState("");
  const [draftBlockedOverride, setDraftBlockedOverride] = useState<string[] | null>(
    null
  );
  const [draftHideOverride, setDraftHideOverride] = useState<boolean | null>(null);

  const draftBlocked = draftBlockedOverride ?? settings.blockedCompanies;
  const draftHideCurrent = draftHideOverride ?? settings.hideFromCurrentCompany;

  const trimmed = query.trim();
  const filteredSuggestions = KNOWN_COMPANIES.filter(
    (company) =>
      !draftBlocked.some((b) => b.toLowerCase() === company.toLowerCase()) &&
      (trimmed === "" || company.toLowerCase().includes(trimmed.toLowerCase()))
  );

  const addBlocked = (name: string) => {
    const clean = name.trim();
    if (!clean) return;
    if (draftBlocked.some((b) => b.toLowerCase() === clean.toLowerCase())) return;
    setDraftBlockedOverride([...draftBlocked, clean]);
    setQuery("");
  };

  const removeBlocked = (name: string) => {
    setDraftBlockedOverride(draftBlocked.filter((b) => b !== name));
  };

  const hasChanges =
    JSON.stringify(draftBlocked) !== JSON.stringify(settings.blockedCompanies) ||
    draftHideCurrent !== settings.hideFromCurrentCompany;

  const handleCancel = () => {
    setDraftBlockedOverride(null);
    setDraftHideOverride(null);
    setQuery("");
    onNotify("Changes discarded");
  };

  const handleSave = () => {
    onUpdate({
      blockedCompanies: draftBlocked,
      hideFromCurrentCompany: draftHideCurrent,
    });
    setDraftBlockedOverride(null);
    setDraftHideOverride(null);
    onNotify("Blocked companies list saved");
  };

  return (
    <SettingsCard>
      <h2 className="text-xl font-bold text-[#0F2942] dark:text-white">
        Block Companies
      </h2>
      <p className="mt-1 text-sm text-[#64748B] dark:text-slate-400">
        Recruiters from companies blocked by you will not be able to see your
        profile on Recruitment 360.
      </p>

      {/* Search Input */}
      <div className="mt-5 max-w-[460px]">
        <div className="relative flex items-center">
          <Search className="pointer-events-none absolute left-3.5 h-4 w-4 text-[#94A3B8]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && trimmed) {
                e.preventDefault();
                addBlocked(trimmed);
              }
            }}
            placeholder="Search companies you want to block"
            className="w-full rounded-lg border border-[#E2E8F0] bg-white py-2.5 pl-10 pr-20 text-sm text-[#0F2942] placeholder:text-[#94A3B8] focus:border-[#2563EB] focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          />
          {trimmed && (
            <button
              type="button"
              onClick={() => addBlocked(trimmed)}
              className="absolute right-2 rounded-md bg-[#2563EB] px-2.5 py-1 text-xs font-semibold text-white hover:bg-[#1D4ED8]"
            >
              Block
            </button>
          )}
        </div>

        {/* Matching Suggestions */}
        {trimmed && filteredSuggestions.length > 0 && (
          <div className="mt-1.5 rounded-lg border border-[#E2E8F0] bg-white p-1 shadow-md dark:border-slate-700 dark:bg-slate-800">
            {filteredSuggestions.slice(0, 5).map((company) => (
              <button
                key={company}
                type="button"
                onClick={() => addBlocked(company)}
                className="flex w-full items-center justify-between rounded-md px-3 py-2 text-left text-sm text-[#0F2942] hover:bg-[#F8FAFC] dark:text-slate-200 dark:hover:bg-slate-700"
              >
                <span className="flex items-center gap-2">
                  <Building2 className="h-3.5 w-3.5 text-[#64748B]" />
                  {company}
                </span>
                <span className="text-xs font-semibold text-[#2563EB] dark:text-blue-400">
                  + Block
                </span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Blocked Companies Chips */}
      <div className="mt-4">
        <div className="text-xs font-semibold uppercase tracking-wide text-[#64748B] dark:text-slate-400">
          Blocked companies ({draftBlocked.length})
        </div>
        {draftBlocked.length === 0 ? (
          <p className="mt-2 text-xs text-[#64748B] dark:text-slate-400">
            No companies blocked yet. Search above to hide your profile from a
            specific company.
          </p>
        ) : (
          <div className="mt-2.5 flex flex-wrap gap-2">
            {draftBlocked.map((company) => (
              <span
                key={company}
                className="inline-flex items-center gap-2 rounded-full border border-rose-200 bg-rose-50 px-3 py-1 text-xs font-semibold text-rose-800 dark:border-rose-900/60 dark:bg-rose-950/50 dark:text-rose-200"
              >
                <Building2 className="h-3.5 w-3.5" />
                {company}
                <button
                  type="button"
                  onClick={() => removeBlocked(company)}
                  aria-label={`Unblock ${company}`}
                  className="rounded-full p-0.5 hover:bg-rose-200/70 dark:hover:bg-rose-900"
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Current company default note (Naukri Image 5) */}
      <div className="mt-5 flex items-start justify-between gap-4 rounded-xl bg-[#F8FAFC] p-4 dark:bg-slate-800/60">
        <p className="text-xs leading-relaxed text-[#475569] dark:text-slate-300">
          Profiles are hidden from current companies by default so that they
          don&apos;t know when candidates search for a job.
        </p>
        <ToggleSwitch
          checked={draftHideCurrent}
          ariaLabel="Hide profile from current company"
          onChange={setDraftHideOverride}
        />
      </div>

      {/* Cancel / Save */}
      <div className="mt-6 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={handleCancel}
          className="px-4 py-2 text-xs font-bold uppercase tracking-wide text-[#2563EB] hover:underline dark:text-blue-400"
        >
          CANCEL
        </button>
        <button
          type="button"
          onClick={handleSave}
          className={`rounded-md px-6 py-2.5 text-xs font-bold uppercase tracking-wide text-white transition-colors ${
            hasChanges
              ? "bg-[#2563EB] hover:bg-[#1D4ED8]"
              : "bg-[#2563EB]/85 hover:bg-[#2563EB]"
          }`}
        >
          SAVE
        </button>
      </div>
    </SettingsCard>
  );
}
