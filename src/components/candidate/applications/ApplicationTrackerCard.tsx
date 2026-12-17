"use client";

import React from "react";
import {
  AlertCircle,
  BarChart3,
  Briefcase,
  Check,
  Clock,
  Monitor,
} from "lucide-react";
import type { CandidateApplication } from "@/types/recruitment";

export function ApplicationTrackerCard({
  application,
  selected,
  onSelect,
  onViewDetails,
  onCompleteAction,
}: {
  application: CandidateApplication;
  selected: boolean;
  onSelect: () => void;
  onViewDetails: () => void;
  onCompleteAction: () => void;
}) {
  const step = application.currentStep;

  const isSentDone = true;
  const isConfirmedDone =
    step === "confirmed" ||
    step === "reviewed" ||
    step === "action_needed" ||
    step === "interview" ||
    step === "offer";
  const isActionNeeded = step === "action_needed";
  const isReviewedDone =
    step === "reviewed" || step === "interview" || step === "offer";
  const isInterviewActive = step === "interview";
  const isInterviewDone = step === "offer";
  const isOfferActive = step === "offer";

  const steps = [
    {
      key: "sent",
      label: "Sent",
      state: isSentDone ? ("done" as const) : ("upcoming" as const),
      icon: "check" as const,
    },
    {
      key: "confirmed",
      label: "Confirmed",
      state: isConfirmedDone ? ("done" as const) : ("upcoming" as const),
      icon: "check" as const,
    },
    {
      key: "reviewed",
      label: isActionNeeded ? "Action needed" : "Reviewed",
      state: isActionNeeded
        ? ("warning" as const)
        : isReviewedDone
        ? ("done" as const)
        : ("upcoming" as const),
      icon: isActionNeeded ? ("alert" as const) : ("check" as const),
    },
    {
      key: "interview",
      label: "Interview",
      state: isInterviewDone
        ? ("done" as const)
        : isInterviewActive
        ? ("active" as const)
        : ("upcoming" as const),
      icon: isActionNeeded ? ("monitor" as const) : ("briefcase" as const),
    },
    {
      key: "offer",
      label: "Offer",
      state: isOfferActive ? ("active" as const) : ("upcoming" as const),
      icon: "clock" as const,
    },
  ];

  const getCircleClass = (state: (typeof steps)[number]["state"]) => {
    if (state === "done") return "bg-[#1D63D6] text-white";
    if (state === "active") return "bg-[#15803D] text-white";
    if (state === "warning") return "bg-[#EA580C] text-white";
    return "bg-[#E2E8F0] text-[#64748B] dark:bg-slate-800 dark:text-slate-400";
  };

  const getBarClass = (state: (typeof steps)[number]["state"]) => {
    if (state === "done") return "bg-[#1D63D6]";
    if (state === "active") return "bg-[#15803D]";
    if (state === "warning") return "bg-[#EA580C]";
    return "bg-[#E2E8F0] dark:bg-slate-800";
  };

  const renderIcon = (
    icon: (typeof steps)[number]["icon"],
    state: (typeof steps)[number]["state"]
  ) => {
    if (icon === "check" && state === "done") {
      return <Check className="h-3.5 w-3.5 stroke-[2.5]" />;
    }
    if (icon === "alert") {
      return <AlertCircle className="h-3.5 w-3.5 stroke-[2.2]" />;
    }
    if (icon === "briefcase") {
      return <Briefcase className="h-3.5 w-3.5" />;
    }
    if (icon === "monitor") {
      return <Monitor className="h-3.5 w-3.5" />;
    }
    return <Clock className="h-3.5 w-3.5" />;
  };

  return (
    <div
      onClick={onSelect}
      className={`cursor-pointer rounded-2xl border bg-white p-4 transition-all sm:p-5 dark:bg-slate-900 ${
        selected
          ? "border-[#2563EB] ring-2 ring-[#2563EB]/15 dark:border-blue-500"
          : "border-[#E2E8F0] hover:border-[#CBD5E1] dark:border-slate-800 dark:hover:border-slate-700"
      }`}
    >
      {/* Top Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-3.5">
          <div
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-sm font-bold text-white shadow-2xs"
            style={{ backgroundColor: application.companyColor }}
          >
            {application.companyInitials}
          </div>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-[15.5px] font-bold text-[#0F2942] dark:text-white">
                {application.jobTitle}
              </h2>
              <span
                className={`rounded-md px-2 py-0.5 text-[11px] font-semibold ${
                  application.applyType === "Easy Apply"
                    ? "bg-[#EFF6FF] text-[#1D4ED8] dark:bg-blue-950/60 dark:text-blue-300"
                    : "bg-[#F3E8FF] text-[#6D28D9] dark:bg-purple-950/60 dark:text-purple-300"
                }`}
              >
                {application.applyType}
              </span>
            </div>
            <div className="mt-0.5 text-xs text-[#64748B] dark:text-slate-400">
              {application.company} · {application.location}
            </div>
          </div>
        </div>

        <span className="shrink-0 text-xs font-medium text-[#64748B] dark:text-slate-400">
          {application.shortDate}
        </span>
      </div>

      {/* 5-Step Progress Stepper (Image 2) */}
      <div className="mt-5 grid grid-cols-5 gap-1.5 sm:gap-2.5">
        {steps.map((s, idx) => {
          const connectorBlue =
            idx < steps.length - 1 &&
            s.state === "done" &&
            steps[idx + 1].state !== "upcoming";
          return (
            <div key={s.key} className="relative flex flex-col items-center">
              {/* Connector dash between steps */}
              {idx < steps.length - 1 && (
                <div
                  aria-hidden="true"
                  className={`absolute left-[calc(50%+18px)] right-[calc(-50%+18px)] top-3.5 hidden h-[2px] sm:block ${
                    connectorBlue
                      ? "bg-[#1D63D6]"
                      : "bg-[#E2E8F0] dark:bg-slate-700"
                  }`}
                />
              )}

              <div
                className={`relative z-10 flex h-7 w-7 items-center justify-center rounded-full transition-colors ${getCircleClass(
                  s.state
                )}`}
              >
                {renderIcon(s.icon, s.state)}
              </div>

              <div
                className={`mt-2 h-[2.5px] w-full rounded-full ${getBarClass(
                  s.state
                )}`}
              />

              <span
                className={`mt-1.5 text-center text-[10.5px] font-medium leading-tight sm:text-[11.5px] ${
                  s.state === "warning"
                    ? "font-semibold text-[#C2410C] dark:text-orange-400"
                    : s.state === "active"
                    ? "font-semibold text-[#15803D] dark:text-emerald-400"
                    : s.state === "done"
                    ? "text-[#334155] dark:text-slate-200"
                    : "text-[#64748B] dark:text-slate-400"
                }`}
              >
                {s.label}
              </span>
            </div>
          );
        })}
      </div>

      {/* Action Needed Amber Banner (Image 2 - Google card) */}
      {application.actionNeededText && (
        <div className="mt-4 flex flex-col justify-between gap-2 rounded-xl border border-amber-300 bg-[#FEF9E7] px-3.5 py-2.5 sm:flex-row sm:items-center dark:border-amber-800/70 dark:bg-amber-950/40">
          <div className="flex items-center gap-2 text-xs font-medium text-[#B45309] dark:text-amber-200">
            <span className="h-2 w-2 shrink-0 rounded-full bg-[#EA580C]" />
            <span>{application.actionNeededText}</span>
          </div>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onCompleteAction();
            }}
            className="self-start rounded-lg bg-[#EA580C] px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-[#C2410C] sm:self-auto"
          >
            Complete task
          </button>
        </div>
      )}

      {/* Card Footer */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#F1F5F9] pt-3 dark:border-slate-800">
        <div className="text-xs text-[#64748B] dark:text-slate-400">
          <span className="font-semibold text-[#0F2942] dark:text-slate-200">
            {application.interviewTitle}
          </span>
          <span className="mx-1.5">·</span>
          <span>{application.interviewTime}</span>
        </div>

        <div className="flex items-center gap-2">
          <span
            className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-semibold ${
              selected
                ? "bg-[#EFF6FF] text-[#1D4ED8] dark:bg-blue-950/60 dark:text-blue-300"
                : "text-[#64748B] dark:text-slate-400"
            }`}
          >
            <BarChart3 className="h-3.5 w-3.5" />
            {selected ? "Showing insights" : "View insights"}
          </span>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onViewDetails();
            }}
            className="rounded-lg border border-[#E2E8F0] bg-white px-3 py-1.5 text-xs font-semibold text-[#0F2942] hover:bg-[#F8FAFC] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
          >
            Details
          </button>
        </div>
      </div>
    </div>
  );
}
