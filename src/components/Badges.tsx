import React from "react";

const VARIANT_STYLES: Record<string, string> = {
  Shortlisted: "bg-[#FEF3C7] text-[#92400E]",
  "Awaiting approval": "bg-[#FEF3C7] text-[#92400E]",
  "Pending Approval": "bg-[#FEF3C7] text-[#92400E]",
  High: "bg-[#FEF3C7] text-[#92400E]",
  Paused: "bg-[#FEF3C7] text-[#92400E]",

  Screening: "bg-[#EEF2FF] text-[#4338CA]",
  Applied: "bg-[#EFF6FF] text-[#1D4ED8]",
  "Offer sent": "bg-[#EFF6FF] text-[#1D4ED8]",
  Sent: "bg-[#EFF6FF] text-[#1D4ED8]",

  Interview: "bg-[#F3E8FF] text-[#7E22CE]",
  Interviewing: "bg-[#F3E8FF] text-[#7E22CE]",
  "In negotiation": "bg-[#F3E8FF] text-[#7E22CE]",
  "Interview scheduled": "bg-[#F3E8FF] text-[#7E22CE]",
  Closed: "bg-[#F3E8FF] text-[#7E22CE]",

  "Offer stage": "bg-[#ECFDF5] text-[#047857]",
  Hired: "bg-[#ECFDF5] text-[#047857]",
  Published: "bg-[#ECFDF5] text-[#047857]",
  Active: "bg-[#ECFDF5] text-[#047857]",
  "In-progress": "bg-[#EFF6FF] text-[#1D4ED8]",
  "Waiting for approval": "bg-[#FEF3C7] text-[#92400E]",
  "On-hold": "bg-[#FEF3C7] text-[#92400E]",
  Filled: "bg-[#ECFDF5] text-[#047857]",
  Upcoming: "bg-[#ECFDF5] text-[#047857]",
  Accepted: "bg-[#ECFDF5] text-[#047857]",
  Open: "bg-[#ECFDF5] text-[#047857]",

  Medium: "bg-[#F1F5F9] text-[#475569]",
  Draft: "bg-[#F1F5F9] text-[#475569]",
  Completed: "bg-[#F1F5F9] text-[#475569]",

  Cancelled: "bg-[#FEF2F2] text-[#B91C1C]",
  Declined: "bg-[#FEF2F2] text-[#B91C1C]",
};

export function StatusPill({
  label,
  className = "",
}: {
  label: string;
  className?: string;
}) {
  const style = VARIANT_STYLES[label] ?? "bg-[#F1F5F9] text-[#475569]";
  return (
    <span
      className={`inline-flex items-center rounded-md px-2.5 py-1 text-xs font-medium whitespace-nowrap ${style} ${className}`}
    >
      {label}
    </span>
  );
}

export function AiMatchPill({ score }: { score: number }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-md bg-[#E6F4F1] px-2.5 py-1 text-xs font-semibold text-[#0D7A6F] whitespace-nowrap">
      <span aria-hidden="true">✧</span>
      {score}%
    </span>
  );
}
