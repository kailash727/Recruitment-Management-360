"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Briefcase,
  ChevronDown,
  FileText,
  Globe,
  HelpCircle,
  Home,
  LineChart,
  LogOut,
  MapPin,
  Menu,
  Monitor,
  Moon,
  Search,
  Settings,
  Sun,
  User,
  X,
} from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { Modal } from "@/components/Modal";
import { NotificationsPopover } from "@/components/NotificationsPopover";
import { LANGUAGE_OPTIONS, usePreferences } from "@/context/PreferencesContext";

export const JOB_TITLE_OPTIONS = [
  "All job titles",
  "Senior Product Designer",
  "Product Designer",
  "Design Systems Lead",
  "AI/ML Developer Intern",
  "Senior Security Compliance Program Manager",
  "Senior Frontend Engineer",
  "Product Manager",
  "Data Analyst",
  "Head of Corporate Legal",
];

const QUICK_FILTERS = ["Remote", "Hybrid", "On-site", "Full-time", "Internship"];

export function CandidateShell({
  children,
  searchValue = "",
  onSearchChange,
  selectedTitle = "All job titles",
  onSelectedTitleChange,
  locationValue = "",
  onLocationChange,
  activeFilter = null,
  onActiveFilterChange,
  onSearchSubmit,
}: {
  children: React.ReactNode;
  searchValue?: string;
  onSearchChange?: (val: string) => void;
  selectedTitle?: string;
  onSelectedTitleChange?: (val: string) => void;
  locationValue?: string;
  onLocationChange?: (val: string) => void;
  activeFilter?: string | null;
  onActiveFilterChange?: (val: string | null) => void;
  onSearchSubmit?: () => void;
}) {
  const pathname = usePathname();
  const isDashboard = pathname === "/candidate";
  const showSearch = isDashboard;
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchExpanded, setSearchExpanded] = useState(false);
  const [profileDrawerOpen, setProfileDrawerOpen] = useState(false);
  const [faqsOpen, setFaqsOpen] = useState(false);

  const { theme, setTheme, language, setLanguage, t } = usePreferences();

  const activeSearchParts = [
    selectedTitle !== "All job titles" ? selectedTitle : "",
    searchValue.trim(),
    locationValue.trim(),
    activeFilter ?? "",
  ].filter(Boolean);
  const collapsedSearchLabel =
    activeSearchParts.length > 0
      ? activeSearchParts.join(" · ")
      : t("search_placeholder");

  const handleSearchSubmit = () => {
    onSearchSubmit?.();
    setSearchExpanded(false);
  };

  const cycleTheme = () => {
    const order = ["light", "dark", "system"] as const;
    const next = order[(order.indexOf(theme) + 1) % order.length];
    setTheme(next);
  };

  const cycleLanguage = () => {
    const idx = LANGUAGE_OPTIONS.findIndex((l) => l.code === language);
    const next = LANGUAGE_OPTIONS[(idx + 1) % LANGUAGE_OPTIONS.length];
    setLanguage(next.code);
  };

  const isActive = (href: string) => {
    if (href === "/candidate") return pathname === "/candidate";
    if (href === "/candidate/jobs") return pathname === "/candidate/jobs";
    return pathname.startsWith(href);
  };

  const navLinkClass = (active: boolean) =>
    `flex items-center gap-2.5 rounded-lg px-3 py-2 text-[13.5px] font-medium transition-colors ${
      active
        ? "bg-[#E6F4F1] text-[#0D7A6F] dark:bg-teal-950/70 dark:text-teal-300"
        : "text-[#475569] hover:bg-[#F8FAFC] hover:text-[#0F2942] dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
    }`;

  const iconClass = (active: boolean) =>
    `h-4 w-4 ${
      active
        ? "text-[#0D7A6F] dark:text-teal-300"
        : "text-[#64748B] dark:text-slate-400"
    }`;

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-white px-3 py-4 dark:bg-slate-900">
      <div>
        <div className="mb-6 px-2">
          <Link href="/candidate" onClick={() => setMobileOpen(false)}>
            <BrandLogo />
          </Link>
        </div>

        <nav className="space-y-1">
          <Link
            href="/candidate"
            onClick={() => setMobileOpen(false)}
            className={navLinkClass(isActive("/candidate"))}
          >
            <Home className={iconClass(isActive("/candidate"))} />
            {t("nav_overview")}
          </Link>

          <Link
            href="/candidate/jobs"
            onClick={() => setMobileOpen(false)}
            className={navLinkClass(isActive("/candidate/jobs"))}
          >
            <Briefcase className={iconClass(isActive("/candidate/jobs"))} />
            {t("nav_browse_jobs")}
          </Link>

          <Link
            href="/candidate/applications"
            onClick={() => setMobileOpen(false)}
            className={navLinkClass(isActive("/candidate/applications"))}
          >
            <FileText
              className={iconClass(isActive("/candidate/applications"))}
            />
            {t("nav_applications")}
          </Link>

          <Link
            href="/candidate/profile"
            onClick={() => setMobileOpen(false)}
            className={navLinkClass(isActive("/candidate/profile"))}
          >
            <User className={iconClass(isActive("/candidate/profile"))} />
            {t("nav_profile")}
          </Link>

          <Link
            href="/candidate/insights"
            onClick={() => setMobileOpen(false)}
            className={navLinkClass(isActive("/candidate/insights"))}
          >
            <LineChart className={iconClass(isActive("/candidate/insights"))} />
            {t("nav_insights")}
          </Link>

          <Link
            href="/candidate/settings"
            onClick={() => setMobileOpen(false)}
            className={navLinkClass(isActive("/candidate/settings"))}
          >
            <Settings className={iconClass(isActive("/candidate/settings"))} />
            {t("nav_settings")}
          </Link>
        </nav>
      </div>

      <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3 dark:border-slate-800 dark:bg-slate-800/70">
        <div className="text-[12.5px] font-semibold text-[#0F2942] dark:text-slate-100">
          {t("workspace_title")}
        </div>
        <div className="text-[11.5px] text-[#64748B] dark:text-slate-400">
          {t("workspace_subtitle")}
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#F8FAFC] transition-colors dark:bg-slate-950">
      <aside className="hidden w-[228px] shrink-0 border-r border-[#E2E8F0] bg-white lg:block dark:border-slate-800 dark:bg-slate-900">
        <div className="sticky top-0 h-screen">{sidebarContent}</div>
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-[#0F2942]/30 backdrop-blur-[1px]"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative z-10 w-[240px] border-r border-[#E2E8F0] bg-white dark:border-slate-800 dark:bg-slate-900">
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              className="absolute right-3 top-4 rounded-lg p-1 text-[#64748B] hover:bg-[#F1F5F9] dark:text-slate-400 dark:hover:bg-slate-800"
              aria-label="Close navigation"
            >
              <X className="h-5 w-5" />
            </button>
            {sidebarContent}
          </div>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 border-b border-[#E2E8F0] bg-white px-4 py-2.5 sm:px-8 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between gap-3">
            <div className="flex flex-1 items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                className="rounded-lg p-2 text-[#475569] hover:bg-[#F1F5F9] lg:hidden dark:text-slate-300 dark:hover:bg-slate-800"
                aria-label="Open navigation"
              >
                <Menu className="h-5 w-5" />
              </button>

              {/* Search box visible on Dashboard (/candidate) and Browse Jobs (/candidate/jobs) */}
              {showSearch ? (
                !searchExpanded ? (
                  <button
                    type="button"
                    onClick={() => setSearchExpanded(true)}
                    className="flex w-full max-w-[340px] items-center justify-between rounded-full border border-[#E2E8F0] bg-white py-1 pl-5 pr-1 shadow-xs transition-all hover:border-[#0D7A6F] dark:border-slate-700 dark:bg-slate-800"
                  >
                    <span className="truncate text-sm text-[#64748B] dark:text-slate-400">
                      {collapsedSearchLabel}
                    </span>
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#2563EB] text-white">
                      <Search className="h-4 w-4" />
                    </span>
                  </button>
                ) : (
                  <div className="text-xs font-semibold text-[#0D7A6F] dark:text-teal-400">
                    Search jobs &amp; filters
                  </div>
                )
              ) : (
                <div className="text-xs font-semibold tracking-wider text-[#64748B] uppercase dark:text-slate-400">
                  {t("workspace_badge")}
                </div>
              )}
            </div>

            <div className="flex items-center gap-2 sm:gap-3">
              <button
                type="button"
                onClick={cycleTheme}
                title={`Theme: ${theme} (click to switch)`}
                aria-label={`Current theme ${theme}. Click to cycle theme`}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] px-2.5 py-2 text-xs font-medium text-[#475569] hover:bg-[#F8FAFC] dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                {theme === "light" && <Sun className="h-4 w-4 text-amber-500" />}
                {theme === "dark" && <Moon className="h-4 w-4 text-blue-400" />}
                {theme === "system" && <Monitor className="h-4 w-4 text-[#0D7A6F]" />}
                <span className="hidden capitalize md:inline">{theme}</span>
              </button>

              <button
                type="button"
                onClick={cycleLanguage}
                title="Switch language"
                aria-label={`Current language ${language}. Click to switch language`}
                className="inline-flex items-center gap-1 rounded-lg border border-[#E2E8F0] px-2.5 py-2 text-xs font-semibold uppercase text-[#475569] hover:bg-[#F8FAFC] dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                <Globe className="h-4 w-4 text-[#0D7A6F]" />
                <span className="hidden sm:inline">{language}</span>
              </button>

              <NotificationsPopover variant="candidate" />
              <button
                type="button"
                onClick={() => setProfileDrawerOpen(true)}
                className="flex items-center gap-2 rounded-lg px-1.5 py-1 hover:bg-[#F8FAFC] dark:hover:bg-slate-800"
                aria-label="Open profile menu"
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#0F2942] text-xs font-semibold text-white dark:bg-[#0D7A6F]">
                  SC
                </span>
                <span className="hidden text-[13px] font-medium text-[#0F2942] sm:inline dark:text-slate-100">
                  Sophia Chen
                </span>
                <ChevronDown className="hidden h-3.5 w-3.5 text-[#64748B] sm:inline dark:text-slate-400" />
              </button>
            </div>
          </div>

          {/* Expanded Multi-Field Search Bar on Dashboard and Browse Jobs */}
          {showSearch && searchExpanded && (
            <div className="mt-3 rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-3 dark:border-slate-800 dark:bg-slate-800/70">
              <div className="flex flex-col items-stretch gap-2 rounded-xl bg-white p-2 shadow-xs lg:flex-row lg:items-center dark:bg-slate-900">
                <div className="relative flex items-center border-b border-[#E2E8F0] pb-2 lg:w-[220px] lg:border-b-0 lg:border-r lg:pb-0 lg:pr-3 dark:border-slate-700">
                  <select
                    value={selectedTitle}
                    onChange={(e) => onSelectedTitleChange?.(e.target.value)}
                    className="w-full appearance-none bg-transparent py-1.5 pl-2 pr-7 text-sm font-medium text-[#0F2942] focus:outline-none dark:text-slate-100"
                  >
                    {JOB_TITLE_OPTIONS.map((title) => (
                      <option key={title} value={title} className="dark:bg-slate-900">
                        {title}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-3 h-4 w-4 text-[#64748B]" />
                </div>

                <div className="flex-1 border-b border-[#E2E8F0] pb-2 lg:border-b-0 lg:border-r lg:pb-0 lg:px-3 dark:border-slate-700">
                  <input
                    type="text"
                    value={searchValue}
                    onChange={(e) => onSearchChange?.(e.target.value)}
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
                    value={locationValue}
                    onChange={(e) => onLocationChange?.(e.target.value)}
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

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleSearchSubmit}
                    className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#2563EB] px-5 py-2 text-sm font-semibold text-white hover:bg-[#1D4ED8]"
                  >
                    <Search className="h-4 w-4" />
                    Search
                  </button>
                  <button
                    type="button"
                    onClick={() => setSearchExpanded(false)}
                    className="rounded-full p-1.5 text-[#64748B] hover:bg-[#F1F5F9] dark:hover:bg-slate-800"
                    aria-label="Close search"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="mt-2.5 flex flex-wrap items-center gap-2">
                <span className="text-xs font-medium text-[#64748B] dark:text-slate-400">
                  Filters:
                </span>
                {QUICK_FILTERS.map((filter) => {
                  const active = activeFilter === filter;
                  return (
                    <button
                      key={filter}
                      type="button"
                      onClick={() =>
                        onActiveFilterChange?.(active ? null : filter)
                      }
                      className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                        active
                          ? "border-[#2563EB] bg-[#EFF6FF] text-[#1D4ED8] dark:border-blue-500 dark:bg-blue-950/60 dark:text-blue-300"
                          : "border-[#E2E8F0] bg-white text-[#475569] hover:bg-[#F8FAFC] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
                      }`}
                    >
                      {filter}
                    </button>
                  );
                })}
                {(selectedTitle !== "All job titles" ||
                  searchValue ||
                  locationValue ||
                  activeFilter) && (
                  <button
                    type="button"
                    onClick={() => {
                      onSelectedTitleChange?.("All job titles");
                      onSearchChange?.("");
                      onLocationChange?.("");
                      onActiveFilterChange?.(null);
                    }}
                    className="ml-auto text-xs font-semibold text-[#0D7A6F] hover:underline dark:text-teal-400"
                  >
                    Clear filters
                  </button>
                )}
              </div>
            </div>
          )}
        </header>

        <main className="candidate-content mx-auto w-full max-w-[1212px] flex-1 px-4 py-6 sm:px-8">
          {children}
        </main>
      </div>

      {/* Profile Drawer (Image 2 without Career guidance) */}
      {profileDrawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div
            className="fixed inset-0 bg-[#0F2942]/30 backdrop-blur-[1px]"
            onClick={() => setProfileDrawerOpen(false)}
          />
          <div className="relative z-10 flex h-full w-full max-w-[380px] flex-col overflow-y-auto bg-white p-6 shadow-2xl dark:bg-slate-900">
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setProfileDrawerOpen(false)}
                className="rounded-lg p-1.5 text-[#64748B] hover:bg-[#F1F5F9] dark:text-slate-400 dark:hover:bg-slate-800"
                aria-label="Close profile drawer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Avatar Ring + Profile Summary */}
            <div className="mt-2 flex items-start gap-4 border-b border-[#E2E8F0] pb-6 dark:border-slate-800">
              <div className="relative flex h-16 w-16 shrink-0 items-center justify-center">
                <svg className="h-16 w-16 -rotate-90" viewBox="0 0 64 64">
                  <circle
                    cx="32"
                    cy="32"
                    r="28"
                    fill="none"
                    stroke="#E2E8F0"
                    strokeWidth="4"
                  />
                  <circle
                    cx="32"
                    cy="32"
                    r="28"
                    fill="none"
                    stroke="#EF4444"
                    strokeWidth="4"
                    strokeDasharray={`${2 * Math.PI * 28}`}
                    strokeDashoffset={`${2 * Math.PI * 28 * (1 - 0.82)}`}
                    strokeLinecap="round"
                  />
                </svg>
                <span className="absolute flex h-11 w-11 items-center justify-center rounded-full bg-[#F1F5F9] text-sm font-bold text-[#0F2942] dark:bg-slate-800 dark:text-white">
                  SC
                </span>
                <span className="absolute -bottom-1.5 rounded-full bg-white px-1.5 py-0.5 text-[10px] font-bold text-[#EF4444] shadow-xs dark:bg-slate-900">
                  82%
                </span>
              </div>

              <div className="min-w-0 flex-1">
                <h2 className="text-lg font-bold tracking-tight text-[#0F2942] dark:text-white">
                  Sophia Chen
                </h2>
                <p className="mt-0.5 line-clamp-2 text-xs leading-relaxed text-[#64748B] dark:text-slate-400">
                  Senior Product Designer · San Francisco, CA
                </p>
                <Link
                  href="/candidate/profile"
                  onClick={() => setProfileDrawerOpen(false)}
                  className="mt-2 inline-block text-xs font-semibold text-[#2563EB] hover:underline dark:text-blue-400"
                >
                  View &amp; Update Profile
                </Link>
              </div>
            </div>

            {/* Your profile performance */}
            <div className="mt-5">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-[#0F2942] dark:text-white">
                  Your profile performance
                </h3>
                <span className="text-[11px] text-[#94A3B8]">
                  Last 90 days
                </span>
              </div>

              <div className="mt-3 grid grid-cols-2 divide-x divide-[#E2E8F0] rounded-2xl bg-[#F8FAFC] py-4 dark:divide-slate-700 dark:bg-slate-800/70">
                <div className="flex flex-col items-center px-3 text-center">
                  <div className="text-2xl font-bold text-[#0F2942] dark:text-white">
                    64
                  </div>
                  <div className="mt-1 text-xs font-medium text-[#475569] dark:text-slate-300">
                    Search Appearances
                  </div>
                  <Link
                    href="/candidate/insights"
                    onClick={() => setProfileDrawerOpen(false)}
                    className="mt-1.5 text-xs font-semibold text-[#2563EB] hover:underline dark:text-blue-400"
                  >
                    View all
                  </Link>
                </div>

                <div className="flex flex-col items-center px-3 text-center">
                  <div className="relative text-2xl font-bold text-[#0F2942] dark:text-white">
                    1
                    <span className="absolute -right-2.5 top-1 h-2 w-2 rounded-full bg-[#EF4444]" />
                  </div>
                  <div className="mt-1 text-xs font-medium text-[#475569] dark:text-slate-300">
                    Recruiter Actions
                  </div>
                  <Link
                    href="/candidate/applications"
                    onClick={() => setProfileDrawerOpen(false)}
                    className="mt-1.5 text-xs font-semibold text-[#2563EB] hover:underline dark:text-blue-400"
                  >
                    View all
                  </Link>
                </div>
              </div>
            </div>

            {/* Menu Items (Settings, FAQs, Logout — Career guidance omitted) */}
            <div className="mt-6 space-y-1">
              <Link
                href="/candidate/settings"
                onClick={() => setProfileDrawerOpen(false)}
                className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-[#334155] transition-colors hover:bg-[#F8FAFC] dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <Settings className="h-4 w-4 text-[#64748B]" />
                Settings
              </Link>

              <button
                type="button"
                onClick={() => {
                  setProfileDrawerOpen(false);
                  setFaqsOpen(true);
                }}
                className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-[#334155] transition-colors hover:bg-[#F8FAFC] dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <HelpCircle className="h-4 w-4 text-[#64748B]" />
                FAQs
              </button>

              <Link
                href="/"
                onClick={() => setProfileDrawerOpen(false)}
                className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-[#334155] transition-colors hover:bg-[#F8FAFC] dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <LogOut className="h-4 w-4 text-[#64748B]" />
                Logout
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* FAQs Modal */}
      <Modal
        open={faqsOpen}
        onClose={() => setFaqsOpen(false)}
        maxWidth="max-w-[480px]"
      >
        <h2 className="text-xl font-bold text-[#0F2942] dark:text-white">
          Frequently asked questions
        </h2>
        <div className="mt-4 space-y-3 text-xs">
          <div className="rounded-xl bg-[#F8FAFC] p-3.5 dark:bg-slate-800">
            <div className="font-bold text-[#0F2942] dark:text-white">
              How do I update my resume and skills?
            </div>
            <p className="mt-1 text-[#64748B] dark:text-slate-400">
              Open View &amp; Update Profile to edit your experience, portfolio
              links, and skills.
            </p>
          </div>
          <div className="rounded-xl bg-[#F8FAFC] p-3.5 dark:bg-slate-800">
            <div className="font-bold text-[#0F2942] dark:text-white">
              How do I track interview schedules?
            </div>
            <p className="mt-1 text-[#64748B] dark:text-slate-400">
              Visit My Applications or check the Upcoming Events panel on your
              Overview page.
            </p>
          </div>
        </div>
        <div className="mt-5 flex justify-end">
          <button
            type="button"
            onClick={() => setFaqsOpen(false)}
            className="rounded-lg bg-[#0D7A6F] px-5 py-2 text-sm font-semibold text-white hover:bg-[#0A635A]"
          >
            Close
          </button>
        </div>
      </Modal>
    </div>
  );
}
