"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Bot,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  Mail,
  ShieldAlert,
  TrendingUp,
  User,
} from "lucide-react";
import type { ChatMessage, GmailDraftData } from "@/lib/chatbotEngine";
import { buildGoogleGmailComposeUrl } from "./GmailComposeModal";

function renderFormattedText(text: string): React.ReactNode {
  const lines = text.split("\n");
  return lines.map((line, lineIdx) => {
    const parts = line.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
    return (
      <React.Fragment key={lineIdx}>
        {parts.map((part, partIdx) => {
          if (part.startsWith("**") && part.endsWith("**")) {
            return (
              <strong key={partIdx} className="font-semibold text-[#0F2942]">
                {part.slice(2, -2)}
              </strong>
            );
          }
          if (part.startsWith("`") && part.endsWith("`")) {
            return (
              <code
                key={partIdx}
                className="rounded bg-[#E2E8F0]/70 px-1.5 py-0.5 text-[11px] font-semibold text-[#0D7A6F]"
              >
                {part.slice(1, -1)}
              </code>
            );
          }
          return <React.Fragment key={partIdx}>{part}</React.Fragment>;
        })}
        {lineIdx < lines.length - 1 && <br />}
      </React.Fragment>
    );
  });
}

/**
 * Renders an individual user or AI assistant chat message with rich Prediction, Gmail, and Update cards.
 */
export function ChatMessageCard({
  message,
  onSelectFollowUp,
  onOpenGmailModal,
}: {
  message: ChatMessage;
  onSelectFollowUp: (prompt: string) => void;
  onOpenGmailModal: (draft: GmailDraftData) => void;
}) {
  const [copiedMail, setCopiedMail] = useState(false);

  if (message.role === "user") {
    return (
      <div className="flex justify-end gap-2.5">
        <div className="max-w-[82%] rounded-2xl rounded-tr-sm bg-[#0F2942] px-4 py-3 text-xs leading-relaxed text-white shadow-xs sm:text-[13px]">
          <div>{message.text}</div>
          <div className="mt-1 text-right text-[10px] text-slate-300">
            {message.timestamp}
          </div>
        </div>
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#E2E8F0] text-[#0F2942]">
          <User className="h-4 w-4" />
        </div>
      </div>
    );
  }

  const predToneStyles = {
    emerald: {
      border: "border-[#A7F3D0]",
      bg: "bg-[#ECFDF5]/60",
      badge: "bg-[#D1FAE5] text-[#047857]",
      bar: "bg-[#0D7A6F]",
    },
    blue: {
      border: "border-[#BFDBFE]",
      bg: "bg-[#EFF6FF]/60",
      badge: "bg-[#DBEAFE] text-[#1D4ED8]",
      bar: "bg-[#2563EB]",
    },
    amber: {
      border: "border-[#FDE68A]",
      bg: "bg-[#FFFBEB]/60",
      badge: "bg-[#FEF3C7] text-[#B45309]",
      bar: "bg-[#D97706]",
    },
  };

  const handleCopyDraft = (draft: GmailDraftData) => {
    const content = `To: ${draft.toEmail}\nSubject: ${draft.subject}\n\n${draft.body}`;
    navigator.clipboard?.writeText(content).catch(() => {});
    setCopiedMail(true);
    setTimeout(() => setCopiedMail(false), 1800);
  };

  return (
    <div className="flex items-start gap-2.5">
      <div
        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
          message.outOfScope
            ? "bg-[#FEF2F2] text-[#DC2626]"
            : "bg-[#E6F4F1] text-[#0D7A6F]"
        }`}
      >
        {message.outOfScope ? (
          <ShieldAlert className="h-4 w-4" />
        ) : (
          <Bot className="h-4 w-4" />
        )}
      </div>

      <div className="max-w-[88%] flex-1 space-y-3">
        <div
          className={`rounded-2xl rounded-tl-sm border px-4 py-3 text-xs leading-relaxed shadow-2xs sm:text-[13px] ${
            message.outOfScope
              ? "border-[#FECACA] bg-[#FEF2F2]/60 text-[#7F1D1D]"
              : "border-[#E2E8F0] bg-[#F8FAFC] text-[#334155]"
          }`}
        >
          <div>{renderFormattedText(message.text)}</div>
          <div className="mt-1.5 text-[10px] text-[#94A3B8]">
            {message.timestamp} · Grounded in HR &amp; Candidate Pages
          </div>
        </div>

        {/* Prediction Card */}
        {message.prediction && (
          <div
            className={`rounded-xl border p-4 ${
              predToneStyles[message.prediction.tone].border
            } ${predToneStyles[message.prediction.tone].bg}`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-[#0D7A6F]" />
                <div>
                  <div className="text-xs font-bold text-[#0F2942]">
                    {message.prediction.title}
                  </div>
                  <div className="text-[11px] text-[#64748B]">
                    {message.prediction.subject}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                    predToneStyles[message.prediction.tone].badge
                  }`}
                >
                  {message.prediction.badgeLabel}
                </span>
                <span className="text-lg font-extrabold text-[#0F2942]">
                  {message.prediction.scorePercent}%
                </span>
              </div>
            </div>

            <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-white/80">
              <div
                className={`h-full rounded-full ${
                  predToneStyles[message.prediction.tone].bar
                }`}
                style={{ width: `${message.prediction.scorePercent}%` }}
              />
            </div>

            <p className="mt-2.5 text-xs text-[#334155]">
              {message.prediction.summary}
            </p>

            <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-lg bg-white/80 p-2.5">
                <div className="text-[11px] font-bold text-[#047857]">
                  Positive Signals
                </div>
                <ul className="mt-1 space-y-1 text-[11px] text-[#334155]">
                  {message.prediction.positiveDrivers.map((d) => (
                    <li key={d}>• {d}</li>
                  ))}
                </ul>
              </div>
              <div className="rounded-lg bg-white/80 p-2.5">
                <div className="text-[11px] font-bold text-[#B45309]">
                  Watchouts / Risks
                </div>
                <ul className="mt-1 space-y-1 text-[11px] text-[#334155]">
                  {message.prediction.risks.map((r) => (
                    <li key={r}>• {r}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="mt-2.5 text-[11.5px] font-semibold text-[#0F2942]">
              Recommended next step:{" "}
              <span className="font-normal text-[#475569]">
                {message.prediction.nextStep}
              </span>
            </div>
          </div>
        )}

        {/* Google Gmail Preview Card */}
        {message.emailDraft && (
          <div className="overflow-hidden rounded-xl border border-[#CBD5E1] bg-white shadow-xs">
            <div className="flex items-center justify-between border-b border-[#E2E8F0] bg-[#F2F6FC] px-3.5 py-2.5">
              <div className="flex items-center gap-2">
                <span className="flex h-6 w-6 items-center justify-center rounded-md bg-[#EA4335] text-white">
                  <Mail className="h-3.5 w-3.5" />
                </span>
                <div>
                  <div className="text-xs font-bold text-[#0F2942]">
                    Gmail Draft · {message.emailDraft.category}
                  </div>
                  <div className="text-[10.5px] text-[#64748B]">
                    From {message.emailDraft.fromEmail} → To{" "}
                    {message.emailDraft.toEmail}
                  </div>
                </div>
              </div>
              <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-semibold text-[#475569] border border-[#E2E8F0]">
                Tone: {message.emailDraft.tone}
              </span>
            </div>

            <div className="space-y-2 p-3.5 text-xs">
              <div className="font-bold text-[#0F2942]">
                Subject: {message.emailDraft.subject}
              </div>
              <div className="whitespace-pre-line rounded-lg bg-[#F8FAFC] p-3 text-[11.5px] leading-relaxed text-[#334155]">
                {message.emailDraft.body}
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-1">
                <a
                  href={buildGoogleGmailComposeUrl({
                    to: message.emailDraft.toEmail,
                    subject: message.emailDraft.subject,
                    body: message.emailDraft.body,
                  })}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#0B57D0] px-3.5 py-1.5 text-[11.5px] font-semibold text-white hover:bg-[#0842A0]"
                >
                  <ExternalLink className="h-3 w-3" />
                  Open in Google Gmail
                </a>
                <button
                  type="button"
                  onClick={() => onOpenGmailModal(message.emailDraft!)}
                  className="inline-flex items-center gap-1 rounded-full border border-[#CBD5E1] bg-white px-3 py-1.5 text-[11.5px] font-semibold text-[#0F2942] hover:bg-[#F8FAFC]"
                >
                  Edit in Gmail Composer
                </button>
                <button
                  type="button"
                  onClick={() => handleCopyDraft(message.emailDraft!)}
                  className="inline-flex items-center gap-1 rounded-full border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-1.5 text-[11.5px] font-semibold text-[#475569] hover:text-[#0F2942]"
                >
                  {copiedMail ? (
                    <>
                      <Check className="h-3 w-3 text-[#0D7A6F]" /> Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3 w-3" /> Copy
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Applied Add / Update Confirmation Card */}
        {message.appliedUpdate && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#A7F3D0] bg-[#ECFDF5] px-4 py-3">
            <div className="flex items-start gap-2.5">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#0D7A6F]" />
              <div>
                <div className="flex items-center gap-2 text-xs font-bold text-[#0F2942]">
                  {message.appliedUpdate.title}
                  <span className="rounded-full bg-[#D1FAE5] px-2 py-0.5 text-[10px] font-bold text-[#047857]">
                    {message.appliedUpdate.badge}
                  </span>
                </div>
                <p className="mt-0.5 text-[11.5px] text-[#334155]">
                  {message.appliedUpdate.description}
                </p>
              </div>
            </div>
            <Link
              href={message.appliedUpdate.href}
              className="inline-flex items-center gap-1 rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-[#0D7A6F] border border-[#A7F3D0] hover:bg-[#F0FDF4]"
            >
              {message.appliedUpdate.hrefLabel}{" "}
              <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
        )}

        {/* Navigation Links */}
        {message.links && message.links.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {message.links.map((lnk) => (
              <Link
                key={lnk.href}
                href={lnk.href}
                className="inline-flex items-center gap-1 rounded-lg border border-[#E2E8F0] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#0D7A6F] hover:border-[#0D7A6F] hover:bg-[#E6F4F1]/40"
              >
                {lnk.label} <ArrowRight className="h-3 w-3" />
              </Link>
            ))}
          </div>
        )}

        {/* Follow-up Suggestion Chips */}
        {message.followUps && message.followUps.length > 0 && (
          <div className="flex flex-wrap gap-1.5 pt-0.5">
            {message.followUps.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => onSelectFollowUp(q)}
                className="rounded-full border border-[#CBD5E1] bg-white px-3 py-1 text-[11px] font-medium text-[#334155] transition-colors hover:border-[#0D7A6F] hover:bg-[#E6F4F1]/50 hover:text-[#0D7A6F]"
              >
                {q}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
