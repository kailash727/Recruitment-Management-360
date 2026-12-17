"use client";

import React, { useState } from "react";
import {
  Check,
  Download,
  Globe,
  Laptop,
  LogOut,
  Monitor,
  Moon,
  Smartphone,
  Sun,
} from "lucide-react";
import { Modal } from "@/components/Modal";
import {
  SettingsCard,
  ToggleSwitch,
} from "@/components/candidate/settings/SettingsPrimitives";
import {
  LANGUAGE_OPTIONS,
  usePreferences,
  type ThemeMode,
} from "@/context/PreferencesContext";
import type { CandidateProfile, CandidateSettings } from "@/types/recruitment";

export function DevicesSection({
  settings,
  onUpdate,
  onNotify,
}: {
  settings: CandidateSettings;
  onUpdate: (patch: Partial<CandidateSettings>) => void;
  onNotify: (msg: string) => void;
}) {
  const otherDevicesCount = settings.devices.filter((d) => !d.isCurrent).length;

  const signOutDevice = (id: string) => {
    const target = settings.devices.find((d) => d.id === id);
    onUpdate({
      devices: settings.devices.filter((d) => d.id !== id),
    });
    if (target) {
      onNotify(`Signed out from ${target.browser} (${target.os})`);
    }
  };

  const signOutAllOthers = () => {
    onUpdate({
      devices: settings.devices.filter((d) => d.isCurrent),
    });
    onNotify("Signed out from all other devices");
  };

  return (
    <SettingsCard>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-[#0F2942] dark:text-white">
            Device management
          </h2>
          <p className="mt-1 text-sm text-[#64748B] dark:text-slate-400">
            You are currently signed into your Recruitment 360 account on these
            devices.
          </p>
        </div>

        {otherDevicesCount > 0 && (
          <button
            type="button"
            onClick={signOutAllOthers}
            className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100 dark:border-rose-900/60 dark:bg-rose-950/50 dark:text-rose-300 dark:hover:bg-rose-950"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign out of other devices ({otherDevicesCount})
          </button>
        )}
      </div>

      {/* Indeed-style 2-column structured device cards */}
      <div className="mt-5 space-y-4">
        {settings.devices.map((device) => (
          <div
            key={device.id}
            className="overflow-hidden rounded-xl border border-[#E2E8F0] dark:border-slate-700"
          >
            <div className="grid grid-cols-1 divide-y divide-[#E2E8F0] text-sm sm:grid-cols-[200px_1fr] sm:divide-y-0 dark:divide-slate-700">
              {/* Row 1: Device */}
              <div className="bg-[#EFEFED] px-4 py-3 font-semibold text-[#0F2942] sm:border-b sm:border-r sm:border-[#E2E8F0] dark:bg-slate-800 dark:text-slate-200 dark:sm:border-slate-700">
                Device
              </div>
              <div className="flex items-center gap-2 bg-white px-4 py-3 text-[#334155] sm:border-b sm:border-[#E2E8F0] dark:bg-slate-900 dark:text-slate-200 dark:sm:border-slate-700">
                {device.os === "Android" || device.os === "iOS" ? (
                  <Smartphone className="h-4 w-4 shrink-0 text-[#64748B]" />
                ) : (
                  <Laptop className="h-4 w-4 shrink-0 text-[#64748B]" />
                )}
                <div>
                  <div className="font-medium">{device.browser}</div>
                  <div className="text-xs text-[#64748B] dark:text-slate-400">
                    {device.os}
                  </div>
                </div>
              </div>

              {/* Row 2: Date Logged In */}
              <div className="bg-[#EFEFED] px-4 py-3 font-semibold text-[#0F2942] sm:border-b sm:border-r sm:border-[#E2E8F0] dark:bg-slate-800 dark:text-slate-200 dark:sm:border-slate-700">
                Date Logged In
              </div>
              <div className="bg-white px-4 py-3 text-[#334155] sm:border-b sm:border-[#E2E8F0] dark:bg-slate-900 dark:text-slate-300 dark:sm:border-slate-700">
                {device.dateLoggedIn}
              </div>

              {/* Row 3: IP Address */}
              <div className="bg-[#EFEFED] px-4 py-3 font-semibold text-[#0F2942] sm:border-b sm:border-r sm:border-[#E2E8F0] dark:bg-slate-800 dark:text-slate-200 dark:sm:border-slate-700">
                IP Address
              </div>
              <div className="bg-white px-4 py-3 text-[#334155] sm:border-b sm:border-[#E2E8F0] dark:bg-slate-900 dark:text-slate-300 dark:sm:border-slate-700">
                <div>{device.ipAddress}</div>
                <div className="text-xs text-[#64748B] dark:text-slate-400">
                  {device.location}
                </div>
              </div>

              {/* Row 4: Actions */}
              <div className="bg-[#EFEFED] px-4 py-3 font-semibold text-[#0F2942] sm:border-r sm:border-[#E2E8F0] dark:bg-slate-800 dark:text-slate-200 dark:sm:border-slate-700">
                Actions
              </div>
              <div className="flex items-center justify-between bg-white px-4 py-3 dark:bg-slate-900">
                {device.isCurrent ? (
                  <span className="italic text-[#475569] dark:text-slate-400">
                    This device
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => signOutDevice(device.id)}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-rose-600 hover:underline dark:text-rose-400"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    Sign out
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </SettingsCard>
  );
}

export function PrivacySection({
  settings,
  profile,
  onUpdate,
  onNotify,
}: {
  settings: CandidateSettings;
  profile?: CandidateProfile;
  onUpdate: (patch: Partial<CandidateSettings>) => void;
  onNotify: (msg: string) => void;
}) {
  const [policyModal, setPolicyModal] = useState<
    "collection" | "sharing" | "cookies" | null
  >(null);

  const downloadMyData = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      profile: profile ?? null,
      settings,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "recruitment-360-candidate-data.json";
    a.click();
    URL.revokeObjectURL(url);
    onNotify("Candidate data archive downloaded");
  };

  return (
    <div className="space-y-5">
      <SettingsCard>
        <h2 className="text-xl font-bold text-[#0F2942] dark:text-white">
          Privacy settings
        </h2>

        <div className="mt-5 space-y-6 border-t border-[#E2E8F0] pt-5 dark:border-slate-800">
          {/* Types of data collected (Indeed Image 8) */}
          <div>
            <h3 className="text-base font-bold text-[#0F2942] dark:text-white">
              Types of data collected
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#475569] dark:text-slate-300">
              We collect different types of data depending on how you interact
              with us. This includes, for example, when you&apos;re on our site,
              responding to our notifications, and using our services to help
              you find a job. For example, we collect your email address and
              resume information when you create your account, as well as the
              searches you conduct and jobs you apply to. Check out the{" "}
              <button
                type="button"
                onClick={() => setPolicyModal("collection")}
                className="font-medium text-[#2563EB] underline hover:text-[#1D4ED8] dark:text-blue-400"
              >
                &ldquo;Data collection and use&rdquo;
              </button>{" "}
              section of our Privacy Policy.
            </p>
            <div className="mt-4 flex items-center justify-between gap-4 rounded-xl bg-[#F8FAFC] p-4 dark:bg-slate-800/60">
              <div>
                <div className="text-sm font-semibold text-[#0F2942] dark:text-slate-100">
                  Personalized job matching insights
                </div>
                <div className="text-xs text-[#64748B] dark:text-slate-400">
                  Use search &amp; application history to compute AI match scores
                </div>
              </div>
              <ToggleSwitch
                checked={settings.privacy.allowPersonalizedMatching}
                ariaLabel="Personalized job matching insights"
                onChange={(next) => {
                  onUpdate({
                    privacy: {
                      ...settings.privacy,
                      allowPersonalizedMatching: next,
                    },
                  });
                  onNotify("Matching privacy preference updated");
                }}
              />
            </div>
          </div>

          {/* How my data is used and disclosed */}
          <div className="border-t border-[#E2E8F0] pt-5 dark:border-slate-800">
            <h3 className="text-base font-bold text-[#0F2942] dark:text-white">
              How my data is used and disclosed
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#475569] dark:text-slate-300">
              Recruitment 360 uses data to help people get jobs. How we use and
              disclose your data depends on how you use our site. Learn more in
              the{" "}
              <button
                type="button"
                onClick={() => setPolicyModal("collection")}
                className="font-medium text-[#2563EB] underline hover:text-[#1D4ED8] dark:text-blue-400"
              >
                &ldquo;Data collection and use&rdquo;
              </button>{" "}
              and{" "}
              <button
                type="button"
                onClick={() => setPolicyModal("sharing")}
                className="font-medium text-[#2563EB] underline hover:text-[#1D4ED8] dark:text-blue-400"
              >
                &ldquo;Who we share your data with&rdquo;
              </button>{" "}
              sections explaining our use and disclosure of your data to provide
              and improve our services.
            </p>
            <div className="mt-4 flex items-center justify-between gap-4 rounded-xl bg-[#F8FAFC] p-4 dark:bg-slate-800/60">
              <div>
                <div className="text-sm font-semibold text-[#0F2942] dark:text-slate-100">
                  Recruiter directory discovery
                </div>
                <div className="text-xs text-[#64748B] dark:text-slate-400">
                  Allow verified employers to discover your profile by skills
                </div>
              </div>
              <ToggleSwitch
                checked={settings.privacy.allowRecruiterDirectory}
                ariaLabel="Recruiter directory discovery"
                onChange={(next) => {
                  onUpdate({
                    privacy: {
                      ...settings.privacy,
                      allowRecruiterDirectory: next,
                    },
                  });
                  onNotify("Recruiter directory preference updated");
                }}
              />
            </div>
          </div>

          {/* Cookies */}
          <div className="border-t border-[#E2E8F0] pt-5 dark:border-slate-800">
            <h3 className="text-base font-bold text-[#0F2942] dark:text-white">
              Cookies
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#475569] dark:text-slate-300">
              Our Cookie Policy explains how we use cookies, web beacons and
              similar technologies to keep your session secure and personalize
              your experience.{" "}
              <button
                type="button"
                onClick={() => setPolicyModal("cookies")}
                className="font-medium text-[#2563EB] underline hover:text-[#1D4ED8] dark:text-blue-400"
              >
                Manage cookie preferences
              </button>
              .
            </p>

            <div className="mt-4 space-y-2.5 rounded-xl bg-[#F8FAFC] p-4 dark:bg-slate-800/60">
              <div className="flex items-center justify-between text-sm">
                <div>
                  <span className="font-semibold text-[#0F2942] dark:text-slate-100">
                    Essential cookies
                  </span>
                  <span className="ml-2 text-xs text-[#64748B] dark:text-slate-400">
                    Required for sign-in and preferences
                  </span>
                </div>
                <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                  Always active
                </span>
              </div>

              <div className="flex items-center justify-between pt-2">
                <div>
                  <div className="text-sm font-semibold text-[#0F2942] dark:text-slate-100">
                    Functional cookies
                  </div>
                  <div className="text-xs text-[#64748B] dark:text-slate-400">
                    Remember saved filters, language, and theme preferences
                  </div>
                </div>
                <ToggleSwitch
                  checked={settings.privacy.functionalCookies}
                  ariaLabel="Functional cookies"
                  onChange={(next) => {
                    onUpdate({
                      privacy: { ...settings.privacy, functionalCookies: next },
                    });
                    onNotify("Functional cookie setting updated");
                  }}
                />
              </div>

              <div className="flex items-center justify-between pt-2">
                <div>
                  <div className="text-sm font-semibold text-[#0F2942] dark:text-slate-100">
                    Analytics cookies
                  </div>
                  <div className="text-xs text-[#64748B] dark:text-slate-400">
                    Help us measure search relevance and page performance
                  </div>
                </div>
                <ToggleSwitch
                  checked={settings.privacy.analyticsCookies}
                  ariaLabel="Analytics cookies"
                  onChange={(next) => {
                    onUpdate({
                      privacy: { ...settings.privacy, analyticsCookies: next },
                    });
                    onNotify("Analytics cookie setting updated");
                  }}
                />
              </div>
            </div>
          </div>

          {/* Data Export */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E2E8F0] pt-5 dark:border-slate-800">
            <div>
              <div className="text-sm font-bold text-[#0F2942] dark:text-white">
                Download your data
              </div>
              <p className="text-xs text-[#64748B] dark:text-slate-400">
                Export a copy of your candidate profile and privacy settings as
                JSON.
              </p>
            </div>
            <button
              type="button"
              onClick={downloadMyData}
              className="inline-flex items-center gap-2 rounded-lg border border-[#E2E8F0] bg-white px-4 py-2 text-xs font-semibold text-[#0F2942] hover:bg-[#F8FAFC] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
            >
              <Download className="h-3.5 w-3.5" />
              Export JSON
            </button>
          </div>
        </div>
      </SettingsCard>

      {/* Policy Detail Modal */}
      <Modal
        open={policyModal !== null}
        onClose={() => setPolicyModal(null)}
        maxWidth="max-w-[500px]"
      >
        <h3 className="text-lg font-bold text-[#0F2942] dark:text-white">
          {policyModal === "collection"
            ? "Data collection and use"
            : policyModal === "sharing"
            ? "Who we share your data with"
            : "Cookie Policy Overview"}
        </h3>
        <p className="mt-3 text-sm leading-relaxed text-[#475569] dark:text-slate-300">
          {policyModal === "collection" &&
            "We collect account details (name, email, phone), resume and career profile information, job search queries, and application interactions strictly to match you with relevant roles and track interview progress."}
          {policyModal === "sharing" &&
            "Your profile and resume are shared only with employers you apply to, or verified recruiters when your profile visibility is enabled. Companies on your Block Companies list never see your profile."}
          {policyModal === "cookies" &&
            "Essential cookies keep your workspace authenticated. Functional cookies remember your chosen language and Light/Dark/System theme. Analytics cookies can be toggled off at any time above."}
        </p>
        <div className="mt-5 flex justify-end">
          <button
            type="button"
            onClick={() => setPolicyModal(null)}
            className="rounded-lg bg-[#2563EB] px-4 py-2 text-sm font-semibold text-white hover:bg-[#1D4ED8]"
          >
            Got it
          </button>
        </div>
      </Modal>
    </div>
  );
}

export function AppearanceSection({
  onNotify,
}: {
  onNotify: (msg: string) => void;
}) {
  const { theme, resolvedTheme, setTheme, language, setLanguage, t } =
    usePreferences();

  const themeCards: {
    id: ThemeMode;
    title: string;
    desc: string;
    icon: React.ReactNode;
  }[] = [
    {
      id: "light",
      title: t("theme_light"),
      desc: t("theme_light_desc"),
      icon: <Sun className="h-4 w-4" />,
    },
    {
      id: "dark",
      title: t("theme_dark"),
      desc: t("theme_dark_desc"),
      icon: <Moon className="h-4 w-4" />,
    },
    {
      id: "system",
      title: t("theme_system"),
      desc: t("theme_system_desc"),
      icon: <Monitor className="h-4 w-4" />,
    },
  ];

  return (
    <div className="space-y-5">
      {/* Theme (Light, Dark, System) */}
      <SettingsCard>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-xl font-bold text-[#0F2942] dark:text-white">
              {t("theme_heading")}
            </h2>
            <p className="mt-1 text-sm text-[#64748B] dark:text-slate-400">
              {t("theme_subheading")}
            </p>
          </div>
          {theme === "system" && (
            <span className="rounded-full bg-[#EFF6FF] px-3 py-1 text-xs font-semibold text-[#1D4ED8] dark:bg-blue-950/60 dark:text-blue-300">
              Active: {resolvedTheme === "dark" ? "Dark" : "Light"}
            </span>
          )}
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
          {themeCards.map((card) => {
            const active = theme === card.id;
            return (
              <button
                key={card.id}
                type="button"
                onClick={() => {
                  setTheme(card.id);
                  onNotify(`Theme switched to ${card.title}`);
                }}
                className={`group flex flex-col rounded-xl border p-3.5 text-left transition-all ${
                  active
                    ? "border-[#2563EB] bg-[#EFF6FF]/60 ring-2 ring-[#2563EB]/20 dark:border-blue-500 dark:bg-blue-950/30"
                    : "border-[#E2E8F0] bg-white hover:border-[#94A3B8] dark:border-slate-700 dark:bg-slate-800/60 dark:hover:border-slate-500"
                }`}
              >
                {/* Mini Theme Preview Skeleton */}
                <div className="mb-3 h-20 w-full overflow-hidden rounded-lg border border-[#E2E8F0] dark:border-slate-700">
                  {card.id === "light" && (
                    <div className="flex h-full flex-col justify-between bg-[#F8FAFC] p-2.5">
                      <div className="flex items-center gap-1.5">
                        <span className="h-2 w-2 rounded-full bg-[#2563EB]" />
                        <span className="h-2 w-14 rounded bg-[#CBD5E1]" />
                      </div>
                      <div className="space-y-1.5 rounded bg-white p-2 shadow-2xs">
                        <span className="block h-1.5 w-16 rounded bg-[#0F2942]/70" />
                        <span className="block h-1.5 w-10 rounded bg-[#94A3B8]" />
                      </div>
                    </div>
                  )}
                  {card.id === "dark" && (
                    <div className="flex h-full flex-col justify-between bg-slate-950 p-2.5">
                      <div className="flex items-center gap-1.5">
                        <span className="h-2 w-2 rounded-full bg-teal-400" />
                        <span className="h-2 w-14 rounded bg-slate-700" />
                      </div>
                      <div className="space-y-1.5 rounded bg-slate-900 p-2">
                        <span className="block h-1.5 w-16 rounded bg-slate-200/80" />
                        <span className="block h-1.5 w-10 rounded bg-slate-600" />
                      </div>
                    </div>
                  )}
                  {card.id === "system" && (
                    <div className="grid h-full grid-cols-2">
                      <div className="flex flex-col justify-between bg-[#F8FAFC] p-2">
                        <span className="h-2 w-8 rounded bg-[#CBD5E1]" />
                        <div className="space-y-1 rounded bg-white p-1.5">
                          <span className="block h-1.5 w-8 rounded bg-[#0F2942]/70" />
                          <span className="block h-1.5 w-5 rounded bg-[#94A3B8]" />
                        </div>
                      </div>
                      <div className="flex flex-col justify-between bg-slate-950 p-2">
                        <span className="h-2 w-8 rounded bg-slate-700" />
                        <div className="space-y-1 rounded bg-slate-900 p-1.5">
                          <span className="block h-1.5 w-8 rounded bg-slate-200/80" />
                          <span className="block h-1.5 w-5 rounded bg-slate-600" />
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                <div className="flex w-full items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-sm font-bold text-[#0F2942] dark:text-white">
                    {card.icon}
                    {card.title}
                  </span>
                  {active && (
                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#2563EB] text-white">
                      <Check className="h-3 w-3" />
                    </span>
                  )}
                </div>
                <p className="mt-1 text-xs text-[#64748B] dark:text-slate-400">
                  {card.desc}
                </p>
              </button>
            );
          })}
        </div>
      </SettingsCard>

      {/* Multi-Language Selection */}
      <SettingsCard>
        <div className="flex items-center gap-2.5">
          <Globe className="h-5 w-5 text-[#0D7A6F]" />
          <h2 className="text-xl font-bold text-[#0F2942] dark:text-white">
            {t("language_heading")}
          </h2>
        </div>
        <p className="mt-1 text-sm text-[#64748B] dark:text-slate-400">
          {t("language_subheading")}
        </p>

        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {LANGUAGE_OPTIONS.map((lang) => {
            const active = language === lang.code;
            return (
              <button
                key={lang.code}
                type="button"
                onClick={() => {
                  setLanguage(lang.code);
                  onNotify(`Language set to ${lang.label} (${lang.nativeLabel})`);
                }}
                className={`flex items-center justify-between rounded-xl border px-4 py-3 text-left transition-all ${
                  active
                    ? "border-[#2563EB] bg-[#EFF6FF]/70 ring-2 ring-[#2563EB]/20 dark:border-blue-500 dark:bg-blue-950/30"
                    : "border-[#E2E8F0] bg-[#F8FAFC] hover:bg-white dark:border-slate-700 dark:bg-slate-800/60 dark:hover:bg-slate-800"
                }`}
              >
                <div>
                  <div className="text-sm font-bold text-[#0F2942] dark:text-white">
                    {lang.nativeLabel}
                  </div>
                  <div className="text-xs text-[#64748B] dark:text-slate-400">
                    {lang.label} · {lang.region}
                  </div>
                </div>
                <span
                  className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                    active
                      ? "border-[#2563EB] bg-[#2563EB] text-white"
                      : "border-[#CBD5E1] dark:border-slate-600"
                  }`}
                >
                  {active && <Check className="h-3 w-3" />}
                </span>
              </button>
            );
          })}
        </div>
      </SettingsCard>
    </div>
  );
}
