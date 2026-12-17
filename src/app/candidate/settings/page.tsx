"use client";

import React, { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ChevronRight, Mail, User } from "lucide-react";
import { CandidateShell } from "@/components/candidate/CandidateShell";
import { AccountSection } from "@/components/candidate/settings/AccountSecuritySections";
import { CommunicationPrivacySection } from "@/components/candidate/settings/CommunicationPrivacySection";
import { SettingsToast } from "@/components/candidate/settings/SettingsPrimitives";
import {
  usePreferences,
  type TranslationKey,
} from "@/context/PreferencesContext";
import {
  useCandidateSettings,
  useUpdateCandidateProfile,
  useUpdateCandidateSettings,
} from "@/hooks/useRecruitmentQueries";
import type { CandidateSettings } from "@/types/recruitment";

type SettingsTabId = "communication" | "account";

interface NavItem {
  id: SettingsTabId;
  titleKey: TranslationKey;
  descKey: TranslationKey;
  icon: React.ComponentType<{ className?: string }>;
}

const NAV_ITEMS: NavItem[] = [
  {
    id: "communication",
    titleKey: "tab_comm_privacy",
    descKey: "tab_comm_privacy_desc",
    icon: Mail,
  },
  {
    id: "account",
    titleKey: "tab_account",
    descKey: "tab_account_desc",
    icon: User,
  },
];

function CandidateSettingsContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { t } = usePreferences();
  const { data: settings } = useCandidateSettings();
  const updateSettings = useUpdateCandidateSettings();
  const updateProfile = useUpdateCandidateProfile();

  const paramTab = searchParams.get("tab") as SettingsTabId | null;
  const activeTab: SettingsTabId =
    paramTab && NAV_ITEMS.some((item) => item.id === paramTab)
      ? paramTab
      : "communication";

  const selectTab = (tabId: SettingsTabId) => {
    router.replace(`/candidate/settings?tab=${tabId}`, { scroll: false });
  };

  const [toast, setToast] = useState<string | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(null), 2800);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  const handleUpdate = useCallback(
    (patch: Partial<CandidateSettings>) => {
      updateSettings.mutate(patch);
      if (patch.communicationChannels) {
        updateProfile.mutate({
          visibleToRecruiters: patch.communicationChannels.profileVisibleToAll,
        });
      }
    },
    [updateSettings, updateProfile]
  );

  if (!settings) return null;

  return (
    <CandidateShell>
      {/* Top Banner */}
      <div className="overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white shadow-2xs dark:border-slate-800 dark:bg-slate-900">
        <div className="bg-gradient-to-r from-[#0F2942] via-[#133A5C] to-[#0D7A6F] px-5 py-5 text-white sm:px-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h1 className="text-2xl font-bold tracking-tight sm:text-[28px]">
              {t("settings_title")}
            </h1>
            <span
              className={`rounded-full px-3 py-1 text-xs font-semibold ${
                settings.accountStatus === "active"
                  ? "bg-emerald-400/20 text-emerald-100"
                  : "bg-amber-400/25 text-amber-100"
              }`}
            >
              {settings.accountStatus === "active"
                ? "Account Active"
                : "Deactivated"}
            </span>
          </div>
        </div>
        <div className="px-5 py-4 text-sm leading-relaxed text-[#475569] sm:px-7 dark:text-slate-300">
          Manage your communication preferences, recruiter visibility, and
          account contact details.
        </div>
      </div>

      {/* Mobile & Tablet Horizontal Tab Bar */}
      <div className="mt-5 lg:hidden">
        <div
          role="tablist"
          aria-label="Settings sections"
          className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-2"
        >
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => selectTab(item.id)}
                className={`inline-flex shrink-0 items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold transition-colors ${
                  active
                    ? "border-[#2563EB] bg-[#2563EB] text-white shadow-xs"
                    : "border-[#E2E8F0] bg-white text-[#475569] hover:bg-[#F8FAFC] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{t(item.titleKey)}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Desktop 2-Column Layout */}
      <div className="mt-4 grid grid-cols-1 items-start gap-6 lg:mt-6 lg:grid-cols-[300px_1fr]">
        {/* Left Navigation Sidebar (Desktop) */}
        <aside className="hidden overflow-hidden rounded-xl border border-[#E2E8F0] bg-white shadow-2xs lg:sticky lg:top-20 lg:block dark:border-slate-800 dark:bg-slate-900">
          <nav
            aria-label="Settings navigation"
            className="divide-y divide-[#F1F5F9] dark:divide-slate-800"
          >
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => selectTab(item.id)}
                  className={`flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left transition-colors ${
                    active
                      ? "bg-[#2563EB] text-white"
                      : "text-[#0F2942] hover:bg-[#F8FAFC] dark:text-slate-100 dark:hover:bg-slate-800/70"
                  }`}
                >
                  <div className="flex min-w-0 items-start gap-3">
                    <Icon
                      className={`mt-0.5 h-4 w-4 shrink-0 ${
                        active
                          ? "text-white"
                          : "text-[#475569] dark:text-slate-400"
                      }`}
                    />
                    <div className="min-w-0">
                      <span className="block truncate text-sm font-semibold">
                        {t(item.titleKey)}
                      </span>
                      <div
                        className={`mt-0.5 truncate text-xs ${
                          active
                            ? "text-blue-100"
                            : "text-[#64748B] dark:text-slate-400"
                        }`}
                      >
                        {t(item.descKey)}
                      </div>
                    </div>
                  </div>
                  <ChevronRight
                    className={`h-4 w-4 shrink-0 ${
                      active ? "text-white" : "text-[#94A3B8]"
                    }`}
                  />
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Right Content Pane */}
        <section className="min-w-0">
          {activeTab === "communication" && (
            <CommunicationPrivacySection
              settings={settings}
              onUpdate={handleUpdate}
              onNotify={showToast}
            />
          )}
          {activeTab === "account" && (
            <AccountSection
              settings={settings}
              onUpdate={handleUpdate}
              onNotify={showToast}
            />
          )}
        </section>
      </div>

      <SettingsToast message={toast} />
    </CandidateShell>
  );
}

export default function CandidateSettingsPage() {
  return (
    <Suspense
      fallback={<div className="min-h-screen bg-[#F8FAFC] dark:bg-slate-950" />}
    >
      <CandidateSettingsContent />
    </Suspense>
  );
}
