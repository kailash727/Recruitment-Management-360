"use client";

import React, { useState } from "react";
import {
  AlertTriangle,
  Check,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Mail,
  Trash2,
  X,
} from "lucide-react";
import { Modal } from "@/components/Modal";
import {
  SettingsCard,
  ToggleSwitch,
} from "@/components/candidate/settings/SettingsPrimitives";
import type { CandidateSettings, JobSearchUrgency } from "@/types/recruitment";

const IMMEDIATELY_DEFAULTS: CandidateSettings["communicationChannels"] = {
  jobRecommendations: true,
  jobStatusUpdates: true,
  promotionalMails: true,
  recruiterMessages: true,
  profileViews: true,
  profileVisibleToAll: true,
};

const OPEN_DEFAULTS: CandidateSettings["communicationChannels"] = {
  jobRecommendations: true,
  jobStatusUpdates: true,
  promotionalMails: false,
  recruiterMessages: false,
  profileViews: true,
  profileVisibleToAll: false,
};

const CHANNEL_LABELS: {
  key: keyof CandidateSettings["communicationChannels"];
  label: string;
}[] = [
  { key: "jobRecommendations", label: "Job recommendations" },
  { key: "recruiterMessages", label: "Jobs & messages from recruiters" },
  { key: "jobStatusUpdates", label: "Job status updates" },
  { key: "profileViews", label: "Who viewed my profile" },
  { key: "promotionalMails", label: "Promotional mails" },
  { key: "profileVisibleToAll", label: "Profile visible to all recruiters" },
];

export function CommunicationPrivacySection({
  settings,
  onUpdate,
  onNotify,
}: {
  settings: CandidateSettings;
  onUpdate: (patch: Partial<CandidateSettings>) => void;
  onNotify: (msg: string) => void;
}) {
  const [customizeOpen, setCustomizeOpen] = useState(false);
  const [draftChannels, setDraftChannels] = useState(
    settings.communicationChannels
  );
  const [emailExpanded, setEmailExpanded] = useState(false);
  const [manageExpanded, setManageExpanded] = useState(true);
  const [deactivateModalOpen, setDeactivateModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = useState("");
  const [accountDeletedNotice, setAccountDeletedNotice] = useState(false);

  const selectUrgency = (urgency: JobSearchUrgency) => {
    const preset =
      urgency === "immediately" ? IMMEDIATELY_DEFAULTS : OPEN_DEFAULTS;
    onUpdate({
      jobSearchUrgency: urgency,
      communicationChannels: preset,
    });
    onNotify(
      urgency === "immediately"
        ? "Switched to Immediately looking for a job"
        : "Switched to Open for opportunities"
    );
  };

  const openCustomize = () => {
    setDraftChannels(settings.communicationChannels);
    setCustomizeOpen(true);
  };

  const saveCustomize = () => {
    onUpdate({ communicationChannels: draftChannels });
    setCustomizeOpen(false);
    onNotify("Communication preferences customized");
  };

  const renderChecklist = (
    items: CandidateSettings["communicationChannels"]
  ) => (
    <div className="mt-4 grid grid-cols-1 gap-x-6 gap-y-2.5 sm:grid-cols-2">
      {CHANNEL_LABELS.map(({ key, label }) => {
        const enabled = items[key];
        return (
          <div key={key} className="flex items-center gap-2 text-sm">
            {enabled ? (
              <Check className="h-4 w-4 shrink-0 text-[#0D7A6F] dark:text-emerald-400" />
            ) : (
              <X className="h-4 w-4 shrink-0 text-[#94A3B8] dark:text-slate-500" />
            )}
            <span
              className={
                enabled
                  ? "text-[#334155] dark:text-slate-200"
                  : "text-[#64748B] dark:text-slate-400"
              }
            >
              {label}
            </span>
          </div>
        );
      })}
    </div>
  );

  const isImmediate = settings.jobSearchUrgency === "immediately";
  const isOpen = settings.jobSearchUrgency === "open";

  return (
    <div className="space-y-5">
      {/* Banner Intro */}
      <SettingsCard>
        <h2 className="text-lg font-bold leading-snug text-[#0F2942] sm:text-xl dark:text-white">
          Easily personalize your email, notification and privacy settings by
          telling us how urgently are you looking for a job
        </h2>
        <p className="mt-1 text-sm text-[#64748B] dark:text-slate-400">
          Where are you in your job search?
        </p>
      </SettingsCard>

      {/* Urgency Preset 1 */}
      <div
        className={`overflow-hidden rounded-xl border transition-all ${
          isImmediate
            ? "border-[#2563EB] bg-white shadow-xs dark:border-blue-500 dark:bg-slate-900"
            : "border-[#E2E8F0] bg-white dark:border-slate-800 dark:bg-slate-900"
        }`}
      >
        <div className="p-5 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <h3 className="text-base font-bold text-[#0F2942] dark:text-white">
                Immediately looking for a job
              </h3>
              <p className="mt-1 text-sm text-[#64748B] dark:text-slate-400">
                Recommended for candidates who are actively looking for job
                opportunities.
              </p>
            </div>
            <button
              type="button"
              onClick={openCustomize}
              className="text-sm font-semibold text-[#2563EB] hover:underline dark:text-blue-400"
            >
              Customize
            </button>
          </div>
          {renderChecklist(
            isImmediate ? settings.communicationChannels : IMMEDIATELY_DEFAULTS
          )}
        </div>

        <button
          type="button"
          onClick={() => selectUrgency("immediately")}
          className={`flex w-full items-center gap-3 px-5 py-3 text-left text-sm font-semibold transition-colors ${
            isImmediate
              ? "bg-[#2563EB] text-white dark:bg-blue-600"
              : "border-t border-[#E2E8F0] bg-[#F8FAFC] text-[#2563EB] hover:bg-[#EFF6FF] dark:border-slate-800 dark:bg-slate-800/60 dark:text-blue-400 dark:hover:bg-slate-800"
          }`}
        >
          <span
            className={`flex h-4 w-4 items-center justify-center rounded-full border-2 ${
              isImmediate
                ? "border-white bg-white"
                : "border-[#2563EB] dark:border-blue-400"
            }`}
          >
            {isImmediate && (
              <span className="h-2 w-2 rounded-full bg-[#2563EB] dark:bg-blue-600" />
            )}
          </span>
          {isImmediate ? "Selected" : "Select"}
        </button>
      </div>

      {/* Urgency Preset 2 */}
      <div
        className={`overflow-hidden rounded-xl border transition-all ${
          isOpen
            ? "border-[#2563EB] bg-white shadow-xs dark:border-blue-500 dark:bg-slate-900"
            : "border-[#E2E8F0] bg-white dark:border-slate-800 dark:bg-slate-900"
        }`}
      >
        <div className="p-5 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <h3 className="text-base font-bold text-[#0F2942] dark:text-white">
                Not actively looking but open for opportunities
              </h3>
              <p className="mt-1 text-sm text-[#64748B] dark:text-slate-400">
                Recommended for candidates who are not looking for job
                opportunities right now but open to occasionally receiving
                relevant job opportunities from employers and recruiters.
              </p>
            </div>
            <button
              type="button"
              onClick={openCustomize}
              className="text-sm font-semibold text-[#2563EB] hover:underline dark:text-blue-400"
            >
              Customize
            </button>
          </div>
          {renderChecklist(
            isOpen ? settings.communicationChannels : OPEN_DEFAULTS
          )}
        </div>

        <button
          type="button"
          onClick={() => selectUrgency("open")}
          className={`flex w-full items-center gap-3 px-5 py-3 text-left text-sm font-semibold transition-colors ${
            isOpen
              ? "bg-[#2563EB] text-white dark:bg-blue-600"
              : "border-t border-[#E2E8F0] bg-[#F8FAFC] text-[#2563EB] hover:bg-[#EFF6FF] dark:border-slate-800 dark:bg-slate-800/60 dark:text-blue-400 dark:hover:bg-slate-800"
          }`}
        >
          <span
            className={`flex h-4 w-4 items-center justify-center rounded-full border-2 ${
              isOpen
                ? "border-white bg-white"
                : "border-[#2563EB] dark:border-blue-400"
            }`}
          >
            {isOpen && (
              <span className="h-2 w-2 rounded-full bg-[#2563EB] dark:bg-blue-600" />
            )}
          </span>
          {isOpen ? "Selected" : "Select"}
        </button>
      </div>

      {/* Indeed-style Communications settings */}
      <SettingsCard>
        <h3 className="text-lg font-bold text-[#0F2942] dark:text-white">
          Communications settings
        </h3>

        <div className="mt-4 divide-y divide-[#E2E8F0] dark:divide-slate-800">
          {/* Expandable Email row */}
          <div className="py-4">
            <button
              type="button"
              onClick={() => setEmailExpanded((v) => !v)}
              className="flex w-full items-center justify-between text-left"
            >
              <div className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 text-[#475569] dark:text-slate-400" />
                <span className="text-sm font-bold text-[#0F2942] dark:text-white">
                  Email
                </span>
              </div>
              {emailExpanded ? (
                <ChevronDown className="h-4 w-4 text-[#64748B]" />
              ) : (
                <ChevronRight className="h-4 w-4 text-[#64748B]" />
              )}
            </button>

            {emailExpanded && (
              <div className="mt-4 space-y-3 rounded-xl bg-[#F8FAFC] p-4 dark:bg-slate-800/60">
                {(
                  [
                    {
                      key: "jobAlerts",
                      title: "Recommended job alerts",
                      desc: "Daily matches tailored to your skills and preferences",
                    },
                    {
                      key: "applicationUpdates",
                      title: "Application & interview updates",
                      desc: "Status changes, interview invites, and offer alerts",
                    },
                    {
                      key: "recruiterOutreach",
                      title: "Recruiter messages",
                      desc: "Direct emails when hiring teams reach out",
                    },
                    {
                      key: "weeklyDigest",
                      title: "Weekly career digest",
                      desc: "Market insights, salary benchmarks, and saved job reminders",
                    },
                  ] as const
                ).map((item) => (
                  <div
                    key={item.key}
                    className="flex items-center justify-between gap-4"
                  >
                    <div>
                      <div className="text-sm font-semibold text-[#0F2942] dark:text-slate-100">
                        {item.title}
                      </div>
                      <div className="text-xs text-[#64748B] dark:text-slate-400">
                        {item.desc}
                      </div>
                    </div>
                    <ToggleSwitch
                      checked={settings.emailPreferences[item.key]}
                      ariaLabel={item.title}
                      onChange={(next) => {
                        onUpdate({
                          emailPreferences: {
                            ...settings.emailPreferences,
                            [item.key]: next,
                          },
                        });
                        onNotify(`${item.title} ${next ? "enabled" : "disabled"}`);
                      }}
                    />
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Show online status */}
          <div className="flex items-start justify-between gap-4 py-4">
            <div className="max-w-[560px]">
              <div className="text-sm font-bold text-[#0F2942] dark:text-white">
                Show online status
              </div>
              <p className="mt-1 text-xs leading-relaxed text-[#64748B] dark:text-slate-400">
                Show people you message when you are active. When this is off,
                people you message will not see your online status, and you will
                not be able to see theirs.
              </p>
            </div>
            <ToggleSwitch
              checked={settings.showOnlineStatus}
              ariaLabel="Show online status"
              onChange={(next) => {
                onUpdate({ showOnlineStatus: next });
                onNotify(
                  `Online status ${next ? "visible" : "hidden"}`
                );
              }}
            />
          </div>

          {/* Show read receipts */}
          <div className="flex items-start justify-between gap-4 pt-4">
            <div className="max-w-[560px]">
              <div className="text-sm font-bold text-[#0F2942] dark:text-white">
                Show read receipts
              </div>
              <p className="mt-1 text-xs leading-relaxed text-[#64748B] dark:text-slate-400">
                Show people when you&apos;ve read their message. When this is
                off, people won&apos;t see when you&apos;ve read their messages,
                and you won&apos;t see when they&apos;ve read yours.
              </p>
            </div>
            <ToggleSwitch
              checked={settings.showReadReceipts}
              ariaLabel="Show read receipts"
              onChange={(next) => {
                onUpdate({ showReadReceipts: next });
                onNotify(`Read receipts ${next ? "enabled" : "disabled"}`);
              }}
            />
          </div>
        </div>
      </SettingsCard>

      {/* Manage Account (Naukri Image 2) */}
      <SettingsCard>
        <button
          type="button"
          onClick={() => setManageExpanded((v) => !v)}
          className="flex w-full items-center justify-between text-left"
        >
          <div>
            <h3 className="text-base font-bold text-[#0F2942] dark:text-white">
              Manage account
            </h3>
            <p className="mt-0.5 text-sm text-[#64748B] dark:text-slate-400">
              Deactivate or permanently delete your candidate account
            </p>
          </div>
          {manageExpanded ? (
            <ChevronUp className="h-5 w-5 text-[#2563EB] dark:text-blue-400" />
          ) : (
            <ChevronDown className="h-5 w-5 text-[#2563EB] dark:text-blue-400" />
          )}
        </button>

        {manageExpanded && (
          <div className="mt-4 divide-y divide-[#E2E8F0] border-t border-[#E2E8F0] pt-2 dark:divide-slate-800 dark:border-slate-800">
            {settings.accountStatus === "deactivated" && (
              <div className="my-3 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/50 dark:text-amber-200">
                <span>
                  Your profile is currently deactivated and hidden from
                  recruiters.
                </span>
                <button
                  type="button"
                  onClick={() => {
                    onUpdate({ accountStatus: "active" });
                    onNotify("Account reactivated");
                  }}
                  className="rounded-lg bg-amber-600 px-3 py-1.5 font-semibold text-white hover:bg-amber-700"
                >
                  Reactivate now
                </button>
              </div>
            )}

            <div className="flex flex-col justify-between gap-3 py-4 sm:flex-row sm:items-center">
              <div>
                <div className="text-sm font-bold text-[#0F2942] dark:text-white">
                  Deactivate account
                </div>
                <p className="mt-0.5 text-xs text-[#64748B] dark:text-slate-400">
                  Temporarily hide your account from recruiters. Reactivate
                  anytime by logging back in.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  if (settings.accountStatus === "deactivated") {
                    onUpdate({ accountStatus: "active" });
                    onNotify("Account reactivated");
                  } else {
                    setDeactivateModalOpen(true);
                  }
                }}
                className="self-start text-sm font-semibold text-[#2563EB] hover:underline sm:self-auto dark:text-blue-400"
              >
                {settings.accountStatus === "deactivated"
                  ? "Reactivate"
                  : "Deactivate"}
              </button>
            </div>

            <div className="flex flex-col justify-between gap-3 pt-4 sm:flex-row sm:items-center">
              <div>
                <div className="text-sm font-bold text-[#0F2942] dark:text-white">
                  Delete account
                </div>
                <p className="mt-0.5 text-xs text-[#64748B] dark:text-slate-400">
                  Permanently remove your account from Recruitment 360. Once
                  deleted, it cannot be restored.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDeleteModalOpen(true)}
                aria-label="Delete account"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#F1F5F9] text-[#64748B] transition-colors hover:bg-rose-50 hover:text-rose-600 dark:bg-slate-800 dark:text-slate-400 dark:hover:bg-rose-950 dark:hover:text-rose-400"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>

            {accountDeletedNotice && (
              <div className="mt-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-800 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-200">
                Account deletion request scheduled. In this demo workspace, your
                session remains available for preview.
              </div>
            )}
          </div>
        )}
      </SettingsCard>

      {/* Customize Modal */}
      <Modal
        open={customizeOpen}
        onClose={() => setCustomizeOpen(false)}
        maxWidth="max-w-[500px]"
      >
        <h3 className="text-lg font-bold text-[#0F2942] dark:text-white">
          Customize communication &amp; visibility
        </h3>
        <p className="mt-1 text-xs text-[#64748B] dark:text-slate-400">
          Fine-tune which notifications and recruiter visibility options are
          enabled.
        </p>

        <div className="mt-4 space-y-3">
          {CHANNEL_LABELS.map(({ key, label }) => (
            <div
              key={key}
              className="flex items-center justify-between rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-4 py-3 dark:border-slate-800 dark:bg-slate-800/60"
            >
              <span className="text-sm font-medium text-[#0F2942] dark:text-slate-100">
                {label}
              </span>
              <ToggleSwitch
                checked={draftChannels[key]}
                ariaLabel={label}
                onChange={(next) =>
                  setDraftChannels((prev) => ({ ...prev, [key]: next }))
                }
              />
            </div>
          ))}
        </div>

        <div className="mt-5 flex justify-end gap-2">
          <button
            type="button"
            onClick={() => setCustomizeOpen(false)}
            className="rounded-lg border border-[#E2E8F0] px-4 py-2 text-sm font-semibold text-[#475569] hover:bg-[#F8FAFC] dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={saveCustomize}
            className="rounded-lg bg-[#2563EB] px-4 py-2 text-sm font-semibold text-white hover:bg-[#1D4ED8]"
          >
            Save changes
          </button>
        </div>
      </Modal>

      {/* Deactivate Confirmation Modal */}
      <Modal
        open={deactivateModalOpen}
        onClose={() => setDeactivateModalOpen(false)}
        maxWidth="max-w-[440px]"
      >
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-400">
            <AlertTriangle className="h-5 w-5" />
          </div>
          <h3 className="text-lg font-bold text-[#0F2942] dark:text-white">
            Deactivate account?
          </h3>
        </div>
        <p className="mt-3 text-sm text-[#64748B] dark:text-slate-400">
          Your profile will be temporarily hidden from recruiters and job
          alerts will pause until you reactivate.
        </p>
        <div className="mt-5 flex justify-end gap-2">
          <button
            type="button"
            onClick={() => setDeactivateModalOpen(false)}
            className="rounded-lg border border-[#E2E8F0] px-4 py-2 text-sm font-semibold text-[#475569] hover:bg-[#F8FAFC] dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => {
              onUpdate({ accountStatus: "deactivated" });
              setDeactivateModalOpen(false);
              onNotify("Account deactivated");
            }}
            className="rounded-lg bg-amber-600 px-4 py-2 text-sm font-semibold text-white hover:bg-amber-700"
          >
            Deactivate
          </button>
        </div>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        open={deleteModalOpen}
        onClose={() => {
          setDeleteModalOpen(false);
          setDeleteConfirmText("");
        }}
        maxWidth="max-w-[460px]"
      >
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-rose-100 text-rose-600 dark:bg-rose-950 dark:text-rose-400">
            <Trash2 className="h-5 w-5" />
          </div>
          <h3 className="text-lg font-bold text-[#0F2942] dark:text-white">
            Permanently delete account
          </h3>
        </div>
        <p className="mt-3 text-sm text-[#64748B] dark:text-slate-400">
          This action cannot be undone. Type <strong>DELETE</strong> below to
          confirm permanent removal of your candidate profile and application
          history.
        </p>
        <input
          type="text"
          value={deleteConfirmText}
          onChange={(e) => setDeleteConfirmText(e.target.value)}
          placeholder="Type DELETE to confirm"
          className="mt-3 w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm text-[#0F2942] focus:border-rose-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
        />
        <div className="mt-5 flex justify-end gap-2">
          <button
            type="button"
            onClick={() => {
              setDeleteModalOpen(false);
              setDeleteConfirmText("");
            }}
            className="rounded-lg border border-[#E2E8F0] px-4 py-2 text-sm font-semibold text-[#475569] hover:bg-[#F8FAFC] dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={deleteConfirmText.trim().toUpperCase() !== "DELETE"}
            onClick={() => {
              setDeleteModalOpen(false);
              setDeleteConfirmText("");
              setAccountDeletedNotice(true);
              onNotify("Deletion request submitted");
            }}
            className="rounded-lg bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Delete account
          </button>
        </div>
      </Modal>
    </div>
  );
}
