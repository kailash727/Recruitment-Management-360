"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Check,
  Copy,
  ExternalLink,
  Mail,
  Send,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import type { GmailDraftData, WorkspaceSnapshot } from "@/lib/chatbotEngine";
import { buildGmailDraft } from "@/lib/chatbotEngine";

export interface SentGmailItem extends GmailDraftData {
  sentAt: string;
  status: "Sent" | "Draft";
  cc?: string;
}

export function buildGoogleGmailComposeUrl(draft: {
  to: string;
  cc?: string;
  subject: string;
  body: string;
}): string {
  const params = new URLSearchParams({
    view: "cm",
    fs: "1",
    to: draft.to,
    su: draft.subject,
    body: draft.body,
  });
  if (draft.cc?.trim()) {
    params.set("cc", draft.cc.trim());
  }
  return `https://mail.google.com/mail/?${params.toString()}`;
}

/**
 * Google Gmail-style Compose Modal grounded in live HR & Candidate workspace contacts.
 */
export function GmailComposeModal({
  open,
  onClose,
  initialDraft,
  snapshot,
  onMailAction,
}: {
  open: boolean;
  onClose: () => void;
  initialDraft: GmailDraftData | null;
  snapshot: WorkspaceSnapshot;
  onMailAction: (item: SentGmailItem) => void;
}) {
  const [senderRole, setSenderRole] = useState<"hr" | "candidate">("hr");
  const [toEmail, setToEmail] = useState("");
  const [toName, setToName] = useState("");
  const [cc, setCc] = useState("");
  const [showCc, setShowCc] = useState(false);
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [tone, setTone] = useState<"warm" | "direct" | "executive">("warm");
  const [templateType, setTemplateType] = useState<
    "interview" | "offer" | "outreach" | "reject" | "candidate-followup"
  >("interview");
  const [copied, setCopied] = useState(false);

  const contactOptions = useMemo(() => {
    const hrContacts = snapshot.hrCandidates.map((c) => ({
      label: `${c.name} (${c.role} · ${c.aiMatch}%)`,
      name: c.name,
      email: c.email,
      type: "HR Candidate" as const,
    }));
    const appContacts = snapshot.candidateApplications.map((a) => ({
      label: `${a.company} Recruiting (${a.jobTitle})`,
      name: `${a.company} Recruiting Team`,
      email: `recruiting@${a.company.toLowerCase().replace(/[^a-z0-9]/g, "")}.com`,
      type: "Candidate Application" as const,
    }));
    return [
      ...hrContacts,
      ...appContacts,
      {
        label: `${snapshot.hrManagerName} (${snapshot.hrCompanyName} HR)`,
        name: snapshot.hrManagerName,
        email: snapshot.hrManagerEmail,
        type: "Recruiter" as const,
      },
    ];
  }, [snapshot]);

  useEffect(() => {
    if (!open) return;
    if (initialDraft) {
      const isCand = initialDraft.category === "Candidate Follow-up";
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setSenderRole(isCand ? "candidate" : "hr");
      setToEmail(initialDraft.toEmail);
      setToName(initialDraft.toName);
      setSubject(initialDraft.subject);
      setBody(initialDraft.body);
      setTone(initialDraft.tone);
    } else {
      const fallback = buildGmailDraft("interview invite", snapshot);
      setSenderRole("hr");
      setToEmail(fallback.toEmail);
      setToName(fallback.toName);
      setSubject(fallback.subject);
      setBody(fallback.body);
      setTone("warm");
    }
    setCc("");
    setShowCc(false);
  }, [open, initialDraft, snapshot]);

  if (!open) return null;

  const fromName =
    senderRole === "hr" ? snapshot.hrManagerName : snapshot.candidateProfile.name;
  const fromEmail =
    senderRole === "hr"
      ? snapshot.hrManagerEmail
      : snapshot.candidateProfile.email ?? "sophia.chen@example.com";

  const handleSelectContact = (email: string) => {
    const found = contactOptions.find((c) => c.email === email);
    setToEmail(email);
    if (found) setToName(found.name);
  };

  const handleAiRegenerate = () => {
    const promptWord =
      templateType === "offer"
        ? `offer mail for ${toName} ${tone}`
        : templateType === "reject"
        ? `reject mail for ${toName} ${tone}`
        : templateType === "outreach"
        ? `outreach mail for ${toName} ${tone}`
        : templateType === "candidate-followup"
        ? `as candidate follow up my application ${toName} ${tone}`
        : `interview invite mail for ${toName} ${tone}`;
    const generated = buildGmailDraft(promptWord, snapshot, toName);
    setSubject(generated.subject);
    setBody(generated.body);
  };

  const handleCopy = () => {
    const full = `To: ${toEmail}\nSubject: ${subject}\n\n${body}`;
    navigator.clipboard?.writeText(full).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleSendOrDraft = (status: "Sent" | "Draft") => {
    if (!toEmail.trim() || !subject.trim()) return;
    onMailAction({
      id: `gmail-${Date.now()}`,
      fromName,
      fromEmail,
      toName: toName || toEmail,
      toEmail: toEmail.trim(),
      cc: cc.trim() || undefined,
      subject: subject.trim(),
      body,
      tone,
      category:
        senderRole === "candidate" ? "Candidate Follow-up" : "HR Recruiting",
      sentAt: "Just now",
      status,
    });
    onClose();
  };

  const gmailUrl = buildGoogleGmailComposeUrl({
    to: toEmail,
    cc,
    subject,
    body,
  });

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#0F2942]/35 p-3 backdrop-blur-[1px] sm:items-center"
      onClick={onClose}
    >
      <div
        className="flex max-h-[90vh] w-full max-w-[640px] flex-col overflow-hidden rounded-2xl border border-[#CBD5E1] bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Gmail-style Top Title Bar */}
        <div className="flex items-center justify-between bg-[#F2F6FC] px-4 py-3 border-b border-[#E2E8F0]">
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#EA4335] text-white">
              <Mail className="h-4 w-4" />
            </span>
            <div>
              <div className="text-sm font-bold text-[#0F2942]">
                New Message · Google Gmail Composer
              </div>
              <div className="text-[11px] text-[#64748B]">
                Pre-filled from HR &amp; Candidate pages · Opens directly in Gmail
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Gmail composer"
            className="rounded-lg p-1.5 text-[#64748B] hover:bg-white hover:text-[#0F2942]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* AI Controls Strip */}
        <div className="flex flex-wrap items-center gap-2 border-b border-[#E2E8F0] bg-[#F8FAFC] px-4 py-2.5 text-xs">
          <select
            value={senderRole}
            onChange={(e) => setSenderRole(e.target.value as "hr" | "candidate")}
            aria-label="Sender portal identity"
            className="rounded-lg border border-[#CBD5E1] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#0F2942] focus:border-[#0D7A6F] focus:outline-none"
          >
            <option value="hr">From HR: {snapshot.hrManagerName}</option>
            <option value="candidate">
              From Candidate: {snapshot.candidateProfile.name}
            </option>
          </select>

          <select
            value={templateType}
            onChange={(e) =>
              setTemplateType(
                e.target.value as
                  | "interview"
                  | "offer"
                  | "outreach"
                  | "reject"
                  | "candidate-followup"
              )
            }
            aria-label="Email template type"
            className="rounded-lg border border-[#CBD5E1] bg-white px-2.5 py-1.5 text-xs font-medium text-[#0F2942] focus:border-[#0D7A6F] focus:outline-none"
          >
            <option value="interview">Template: Interview Invite</option>
            <option value="offer">Template: Offer Letter</option>
            <option value="outreach">Template: Candidate Outreach</option>
            <option value="reject">Template: Polite Update</option>
            <option value="candidate-followup">
              Template: Candidate Follow-up
            </option>
          </select>

          <select
            value={tone}
            onChange={(e) =>
              setTone(e.target.value as "warm" | "direct" | "executive")
            }
            aria-label="Email tone"
            className="rounded-lg border border-[#CBD5E1] bg-white px-2.5 py-1.5 text-xs font-medium text-[#0F2942] focus:border-[#0D7A6F] focus:outline-none"
          >
            <option value="warm">Tone: Warm</option>
            <option value="direct">Tone: Direct</option>
            <option value="executive">Tone: Executive</option>
          </select>

          <button
            type="button"
            onClick={handleAiRegenerate}
            className="ml-auto inline-flex items-center gap-1 rounded-lg bg-[#E6F4F1] px-3 py-1.5 text-xs font-semibold text-[#0D7A6F] hover:bg-[#D1FAE5]"
          >
            <Sparkles className="h-3.5 w-3.5" />
            AI Auto-Draft
          </button>
        </div>

        {/* Compose Fields */}
        <div className="flex-1 overflow-y-auto px-4 py-3 space-y-2.5">
          <div className="flex items-center gap-2 border-b border-[#F1F5F9] pb-2 text-xs">
            <span className="w-14 shrink-0 font-semibold text-[#64748B]">
              From
            </span>
            <span className="text-[#0F2942]">
              {fromName} &lt;{fromEmail}&gt;
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2 border-b border-[#F1F5F9] pb-2 text-xs">
            <span className="w-14 shrink-0 font-semibold text-[#64748B]">
              To
            </span>
            <input
              type="email"
              value={toEmail}
              onChange={(e) => setToEmail(e.target.value)}
              placeholder="recipient@example.com"
              className="min-w-[180px] flex-1 bg-transparent py-1 text-xs text-[#0F2942] focus:outline-none"
            />
            <select
              value=""
              onChange={(e) => {
                if (e.target.value) handleSelectContact(e.target.value);
              }}
              aria-label="Pick HR or Candidate contact"
              className="max-w-[210px] rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-2 py-1 text-[11px] font-medium text-[#334155]"
            >
              <option value="">Pick workspace contact...</option>
              {contactOptions.map((opt) => (
                <option key={`${opt.type}-${opt.email}`} value={opt.email}>
                  {opt.label}
                </option>
              ))}
            </select>
            {!showCc && (
              <button
                type="button"
                onClick={() => setShowCc(true)}
                className="text-[11px] font-semibold text-[#2563EB] hover:underline"
              >
                Cc
              </button>
            )}
          </div>

          {showCc && (
            <div className="flex items-center gap-2 border-b border-[#F1F5F9] pb-2 text-xs">
              <span className="w-14 shrink-0 font-semibold text-[#64748B]">
                Cc
              </span>
              <input
                type="text"
                value={cc}
                onChange={(e) => setCc(e.target.value)}
                placeholder="hiring-manager@acmetalent.com"
                className="flex-1 bg-transparent py-1 text-xs text-[#0F2942] focus:outline-none"
              />
            </div>
          )}

          <div className="flex items-center gap-2 border-b border-[#F1F5F9] pb-2 text-xs">
            <span className="w-14 shrink-0 font-semibold text-[#64748B]">
              Subject
            </span>
            <input
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Email subject"
              className="flex-1 bg-transparent py-1 text-xs font-semibold text-[#0F2942] focus:outline-none"
            />
          </div>

          <textarea
            rows={10}
            value={body}
            onChange={(e) => setBody(e.target.value)}
            className="w-full resize-y rounded-xl border border-[#E2E8F0] bg-[#F8FAFC]/50 p-3 text-xs leading-relaxed text-[#0F2942] focus:border-[#0D7A6F] focus:bg-white focus:outline-none"
          />
        </div>

        {/* Gmail-style Bottom Action Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E2E8F0] bg-[#F8FAFC] px-4 py-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => handleSendOrDraft("Sent")}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#0B57D0] px-5 py-2 text-xs font-semibold text-white hover:bg-[#0842A0]"
            >
              <Send className="h-3.5 w-3.5" />
              Send
            </button>

            <a
              href={gmailUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#CBD5E1] bg-white px-4 py-2 text-xs font-semibold text-[#0F2942] hover:bg-[#F1F5F9]"
            >
              <ExternalLink className="h-3.5 w-3.5 text-[#EA4335]" />
              Open in Google Gmail
            </a>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1 rounded-lg border border-[#E2E8F0] bg-white px-3 py-1.5 text-xs font-semibold text-[#334155] hover:bg-[#F1F5F9]"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[#0D7A6F]" /> Copied
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" /> Copy
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => handleSendOrDraft("Draft")}
              className="rounded-lg border border-[#E2E8F0] bg-white px-3 py-1.5 text-xs font-semibold text-[#334155] hover:bg-[#F1F5F9]"
            >
              Save Draft
            </button>
            <button
              type="button"
              onClick={onClose}
              title="Discard"
              className="rounded-lg p-1.5 text-[#64748B] hover:bg-[#E2E8F0]/60 hover:text-[#DC2626]"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
