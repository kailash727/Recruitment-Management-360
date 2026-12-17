"use client";

import React, { useMemo, useRef, useState } from "react";
import {
  Calendar,
  Check,
  Clock,
  Copy,
  Download,
  Eye,
  FileText,
  Lightbulb,
  Paperclip,
  Plus,
  RefreshCw,
  Share2,
  Sparkles,
  X,
} from "lucide-react";
import { Modal } from "@/components/Modal";
import type { HrCandidate, HrOffer } from "@/types/recruitment";

interface OfferDraftCandidate {
  id: string;
  name: string;
  email: string;
  address: string;
  initials: string;
  jobPosition: string;
  jobType: string;
  currency: "USD" | "INR" | "EUR" | "GBP";
  salary: string;
  joiningDate: string;
  expireDate: string;
  toneVariant: number;
  attachmentName: string;
}

const CURRENCY_SYMBOL: Record<OfferDraftCandidate["currency"], string> = {
  USD: "$",
  INR: "₹",
  EUR: "€",
  GBP: "£",
};

function getInitials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");
}

function candidateToDraft(c: HrCandidate): OfferDraftCandidate {
  const cleanSalary = (c.expectedSalary ?? "$125,000")
    .replace(/[^0-9.,]/g, "")
    .trim();
  const formattedSalary = cleanSalary.includes(".")
    ? cleanSalary
    : `${cleanSalary || "125,000"}.00`;
  return {
    id: c.id,
    name: c.name,
    email: c.email,
    address: c.location,
    initials: getInitials(c.name),
    jobPosition: c.role,
    jobType: "Full Time",
    currency: "USD",
    salary: formattedSalary,
    joiningDate: "01 Jul, 2026",
    expireDate: "28 Jun, 2026",
    toneVariant: 0,
    attachmentName: "Benefits_Handbook_2026.pdf",
  };
}

function buildLetterBody(draft: OfferDraftCandidate): string[] {
  const sym = CURRENCY_SYMBOL[draft.currency];
  const firstName = draft.name.split(" ")[0] || draft.name;
  const intro =
    draft.toneVariant % 2 === 0
      ? `With great pleasure, we would like to extend the following employment offer to you:`
      : `We are thrilled to formally invite you to join Acme Talent in the role below. Your skills and experience stood out to our hiring panel:`;

  const benefitsParagraph =
    draft.toneVariant % 2 === 0
      ? `As a ${draft.jobType.toLowerCase()} employee, you will be eligible for our comprehensive benefits package, which includes health insurance, dental, retirement plans, paid time off, and performance bonuses. Additional benefits and company policies will be provided in your employee handbook upon joining.`
      : `In addition to base compensation, our ${draft.jobType.toLowerCase()} package includes full medical & dental coverage, flexible PTO, annual learning stipend, and 401(k) matching as detailed in the attached handbook.`;

  return [
    `Dear ${firstName},`,
    intro,
    `Position: ${draft.jobPosition}\nStart Date: ${draft.joiningDate}\nSalary: ${sym}${draft.salary} (${draft.currency})\nWorking hours: 9:00 a.m. to 5:00 p.m., Monday to Friday`,
    benefitsParagraph,
    `This offer is contingent upon successful completion of a background check and verification of your eligibility to work.`,
    `Please confirm your acceptance of this offer by ${draft.expireDate}. If you have any questions, please don't hesitate to contact us.`,
    `We look forward to welcoming you to our team!`,
  ];
}

export function CreateOfferAiModal({
  open,
  onClose,
  candidates,
  onSaveOffers,
}: {
  open: boolean;
  onClose: () => void;
  candidates: HrCandidate[];
  onSaveOffers: (offers: HrOffer[], action: "draft" | "send") => void;
}) {
  const initialDrafts = useMemo<OfferDraftCandidate[]>(() => {
    const picks = candidates.slice(0, 2);
    if (picks.length > 0) return picks.map(candidateToDraft);
    return [
      {
        id: "kathryn-murphy",
        name: "Kathryn Murphy",
        email: "kathryn12@murphy.com",
        address: "4140 Parker Rd. Allentown, New Mexico 31134",
        initials: "KM",
        jobPosition: "Senior UI/UX Designer",
        jobType: "Full Time",
        currency: "USD",
        salary: "125,000.00",
        joiningDate: "01 Jul, 2026",
        expireDate: "28 Jun, 2026",
        toneVariant: 0,
        attachmentName: "Benefits_Handbook_2026.pdf",
      },
    ];
  }, [candidates]);

  const [drafts, setDrafts] = useState<OfferDraftCandidate[]>(initialDrafts);
  const [activeId, setActiveId] = useState<string>(
    initialDrafts[0]?.id ?? ""
  );
  const [addMenuOpen, setAddMenuOpen] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [previewToast, setPreviewToast] = useState<string | null>(null);
  const [fullPreviewOpen, setFullPreviewOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const activeDraft =
    drafts.find((d) => d.id === activeId) ?? drafts[0] ?? null;

  const updateActiveDraft = (patch: Partial<OfferDraftCandidate>) => {
    if (!activeDraft) return;
    setDrafts((prev) =>
      prev.map((d) => (d.id === activeDraft.id ? { ...d, ...patch } : d))
    );
  };

  const removeCandidateTab = (id: string) => {
    if (drafts.length <= 1) return;
    const remaining = drafts.filter((d) => d.id !== id);
    setDrafts(remaining);
    if (activeId === id) {
      setActiveId(remaining[0]?.id ?? "");
    }
  };

  const addCandidateTab = (c: HrCandidate) => {
    const existing = drafts.find((d) => d.id === c.id);
    if (existing) {
      setActiveId(existing.id);
      setAddMenuOpen(false);
      return;
    }
    const nextDraft = candidateToDraft(c);
    setDrafts((prev) => [...prev, nextDraft]);
    setActiveId(nextDraft.id);
    setAddMenuOpen(false);
  };

  const handleCopyEmail = () => {
    if (!activeDraft) return;
    navigator.clipboard?.writeText(activeDraft.email).catch(() => {});
    setCopiedEmail(true);
    setTimeout(() => setCopiedEmail(false), 1800);
  };

  const handleDownloadLetter = () => {
    if (!activeDraft) return;
    const paragraphs = buildLetterBody(activeDraft);
    const fullText = [
      "Acme Talent · Offer Letter",
      "Today",
      "",
      ...paragraphs,
      "",
      "Sincerely,",
      "HR & Admin · Acme Talent",
    ].join("\n\n");
    const blob = new Blob([fullText], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${activeDraft.name.replace(/\s+/g, "_")}_Offer_Letter.txt`;
    a.click();
    URL.revokeObjectURL(url);
    setPreviewToast(`Downloaded offer letter for ${activeDraft.name}`);
  };

  const handleCommit = (action: "draft" | "send") => {
    const created: HrOffer[] = drafts.map((d, idx) => ({
      id: `off-ai-${Date.now()}-${idx}`,
      candidateName: d.name,
      role: d.jobPosition,
      annualSalary: `${CURRENCY_SYMBOL[d.currency]}${d.salary.replace(/\.00$/, "")}`,
      startDate: d.joiningDate,
      lastUpdated: "Just now",
      status: action === "draft" ? "Draft" : "Offer sent",
      employmentType: `${d.jobType} employment`,
    }));
    onSaveOffers(created, action);
    onClose();
  };

  if (!activeDraft) return null;

  const letterParagraphs = buildLetterBody(activeDraft);
  const availableToAdd = candidates.filter(
    (c) => !drafts.some((d) => d.id === c.id)
  );

  return (
    <Modal open={open} onClose={onClose} maxWidth="max-w-[1060px]">
      <div className="flex max-h-[85vh] flex-col">
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3.5">
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-[#0D7A6F]" />
            <h2 className="text-[18px] font-bold text-[#0F2942]">
              Create Offer letter by AI
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close AI offer modal"
            className="rounded-lg p-1.5 text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#0F2942]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Top Candidate Tabs Bar */}
        <div className="relative mt-3 flex flex-wrap items-center gap-2 border-b border-[#E2E8F0] pb-2.5">
          {drafts.map((d) => {
            const isActive = d.id === activeDraft.id;
            return (
              <div
                key={d.id}
                onClick={() => setActiveId(d.id)}
                className={`flex cursor-pointer items-center gap-2 rounded-t-lg border-b-2 px-3 py-1.5 text-xs font-semibold transition-colors ${
                  isActive
                    ? "border-[#0D7A6F] bg-[#F8FAFC] text-[#0F2942]"
                    : "border-transparent text-[#64748B] hover:bg-[#F8FAFC] hover:text-[#0F2942]"
                }`}
              >
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#0D7A6F]/15 text-[10px] font-bold text-[#0D7A6F]">
                  {d.initials}
                </span>
                <span>{d.name}</span>
                {drafts.length > 1 && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      removeCandidateTab(d.id);
                    }}
                    aria-label={`Remove ${d.name}`}
                    className="rounded-full p-0.5 text-[#94A3B8] hover:bg-[#E2E8F0] hover:text-[#0F2942]"
                  >
                    <X className="h-3 w-3" />
                  </button>
                )}
              </div>
            );
          })}

          <div className="relative">
            <button
              type="button"
              onClick={() => setAddMenuOpen((v) => !v)}
              className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-[#0F2942] hover:bg-[#F1F5F9]"
            >
              <Plus className="h-3.5 w-3.5" />
              New candidate
            </button>

            {addMenuOpen && (
              <div className="absolute left-0 top-[calc(100%+4px)] z-30 max-h-56 w-64 overflow-y-auto rounded-xl border border-[#E2E8F0] bg-white p-1.5 shadow-lg">
                <div className="px-2.5 py-1 text-[10px] font-semibold tracking-wider text-[#64748B] uppercase">
                  Add candidate to offer batch
                </div>
                {availableToAdd.length === 0 ? (
                  <div className="px-2.5 py-2 text-xs text-[#64748B]">
                    All available candidates added.
                  </div>
                ) : (
                  availableToAdd.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => addCandidateTab(c)}
                      className="block w-full rounded-lg px-2.5 py-1.5 text-left text-xs hover:bg-[#F8FAFC]"
                    >
                      <div className="font-semibold text-[#0F2942]">
                        {c.name}
                      </div>
                      <div className="text-[11px] text-[#64748B]">
                        {c.role} · {c.expectedSalary ?? "$130,000"}
                      </div>
                    </button>
                  ))
                )}
              </div>
            )}
          </div>
        </div>

        {/* Main Split Body */}
        <div className="mt-4 grid flex-1 grid-cols-1 gap-6 overflow-y-auto pr-1 lg:grid-cols-12">
          {/* Left Form Column */}
          <div className="space-y-4 lg:col-span-5">
            <div className="flex items-start gap-2.5 rounded-xl border border-[#99F6E4] bg-[#F0FDFA] px-3.5 py-2.5 text-xs font-medium text-[#0F766E]">
              <FileText className="mt-0.5 h-4 w-4 shrink-0" />
              <span>
                To generate a personalized offer letter, please provide the
                following information:
              </span>
            </div>

            <div className="flex items-start gap-2 text-[11.5px] leading-relaxed text-[#64748B]">
              <Lightbulb className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#F59E0B]" />
              <span>
                One offer template can be sent to multiple candidates. Switch
                candidates to review or edit details.
              </span>
            </div>

            {/* Candidate Info Card */}
            <div className="flex items-center gap-3.5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#0D7A6F] text-sm font-bold text-white">
                {activeDraft.initials}
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-[15px] font-bold text-[#0F2942]">
                  {activeDraft.name}
                </div>
                <div className="mt-0.5 flex items-center gap-1.5 text-xs text-[#64748B]">
                  <span className="truncate">{activeDraft.email}</span>
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    title="Copy email"
                    className="shrink-0 text-[#94A3B8] hover:text-[#0F2942]"
                  >
                    {copiedEmail ? (
                      <Check className="h-3.5 w-3.5 text-[#0D7A6F]" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                  </button>
                </div>
                <div className="mt-0.5 truncate text-[11.5px] text-[#64748B]">
                  {activeDraft.address}
                </div>
              </div>
            </div>

            {/* Form Inputs */}
            <div>
              <label className="block text-xs font-semibold text-[#475569]">
                Job Position
              </label>
              <input
                type="text"
                value={activeDraft.jobPosition}
                onChange={(e) =>
                  updateActiveDraft({ jobPosition: e.target.value })
                }
                className="mt-1.5 w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-[13px] font-medium text-[#0F2942] focus:border-[#0D7A6F] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#475569]">
                Type of Job
              </label>
              <select
                value={activeDraft.jobType}
                onChange={(e) => updateActiveDraft({ jobType: e.target.value })}
                className="mt-1.5 w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-[13px] font-medium text-[#0F2942] focus:border-[#0D7A6F] focus:outline-none"
              >
                <option value="Full Time">Full Time</option>
                <option value="Part Time">Part Time</option>
                <option value="Contract">Contract</option>
                <option value="Internship">Internship</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#475569]">
                Salary
              </label>
              <div className="mt-1.5 flex items-stretch rounded-lg border border-[#E2E8F0] bg-white focus-within:border-[#0D7A6F]">
                <select
                  value={activeDraft.currency}
                  onChange={(e) =>
                    updateActiveDraft({
                      currency: e.target
                        .value as OfferDraftCandidate["currency"],
                    })
                  }
                  className="border-r border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-2 text-xs font-semibold text-[#0F2942] focus:outline-none"
                >
                  <option value="USD">USD</option>
                  <option value="INR">INR</option>
                  <option value="EUR">EUR</option>
                  <option value="GBP">GBP</option>
                </select>
                <div className="flex flex-1 items-center px-3">
                  <span className="mr-1 text-xs font-semibold text-[#64748B]">
                    {CURRENCY_SYMBOL[activeDraft.currency]}
                  </span>
                  <input
                    type="text"
                    value={activeDraft.salary}
                    onChange={(e) =>
                      updateActiveDraft({ salary: e.target.value })
                    }
                    className="w-full py-2 text-[13px] font-medium text-[#0F2942] focus:outline-none"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#475569]">
                  Joining Date
                </label>
                <div className="relative mt-1.5">
                  <input
                    type="text"
                    value={activeDraft.joiningDate}
                    onChange={(e) =>
                      updateActiveDraft({ joiningDate: e.target.value })
                    }
                    className="w-full rounded-lg border border-[#E2E8F0] bg-white py-2 pl-3 pr-8 text-[13px] font-medium text-[#0F2942] focus:border-[#0D7A6F] focus:outline-none"
                  />
                  <Calendar className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#94A3B8]" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#475569]">
                  Expire Date
                </label>
                <div className="relative mt-1.5">
                  <input
                    type="text"
                    value={activeDraft.expireDate}
                    onChange={(e) =>
                      updateActiveDraft({ expireDate: e.target.value })
                    }
                    className="w-full rounded-lg border border-[#E2E8F0] bg-white py-2 pl-3 pr-8 text-[13px] font-medium text-[#0F2942] focus:border-[#0D7A6F] focus:outline-none"
                  />
                  <Calendar className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#94A3B8]" />
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                updateActiveDraft({ toneVariant: activeDraft.toneVariant + 1 });
                setPreviewToast(
                  `AI regenerated personalized letter for ${activeDraft.name}`
                );
              }}
              className="flex w-full items-center justify-center gap-2 rounded-lg border border-[#0D7A6F] bg-white px-4 py-2.5 text-xs font-semibold text-[#0D7A6F] transition-colors hover:bg-[#E6F4F1]/50"
            >
              <Sparkles className="h-4 w-4" />
              Regenerate Offer letter
            </button>
          </div>

          {/* Right Live Preview Column */}
          <div className="flex flex-col rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 lg:col-span-7">
            <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3">
              <span className="text-sm font-bold text-[#0F2942]">Preview</span>
              <div className="flex items-center gap-1.5 text-[#64748B]">
                <button
                  type="button"
                  onClick={() =>
                    setPreviewToast(
                      `Version ${activeDraft.toneVariant + 1} · Auto-saved just now`
                    )
                  }
                  title="Version history"
                  className="rounded-md p-1.5 hover:bg-white hover:text-[#0F2942]"
                >
                  <Clock className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    updateActiveDraft({
                      toneVariant: activeDraft.toneVariant + 1,
                    });
                    setPreviewToast("Offer letter refreshed");
                  }}
                  title="Refresh preview"
                  className="rounded-md p-1.5 hover:bg-white hover:text-[#0F2942]"
                >
                  <RefreshCw className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setFullPreviewOpen((v) => !v)}
                  title="Toggle compact/expanded preview"
                  className="rounded-md p-1.5 hover:bg-white hover:text-[#0F2942]"
                >
                  <Eye className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={handleDownloadLetter}
                  title="Download offer letter"
                  className="rounded-md p-1.5 hover:bg-white hover:text-[#0F2942]"
                >
                  <Download className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setPreviewToast(
                      `Shareable preview link copied for ${activeDraft.name}`
                    )
                  }
                  title="Share preview"
                  className="rounded-md p-1.5 hover:bg-white hover:text-[#0F2942]"
                >
                  <Share2 className="h-4 w-4" />
                </button>
              </div>
            </div>

            {previewToast && (
              <div className="mt-2.5 flex items-center justify-between rounded-lg bg-[#E6F4F1] px-3 py-1.5 text-[11.5px] font-medium text-[#0D7A6F]">
                <span>{previewToast}</span>
                <button
                  type="button"
                  onClick={() => setPreviewToast(null)}
                  className="ml-2 font-bold"
                >
                  ×
                </button>
              </div>
            )}

            <div
              className={`mt-3 rounded-xl border border-[#E2E8F0] bg-white p-5 text-[12.5px] leading-relaxed text-[#334155] shadow-2xs ${
                fullPreviewOpen ? "" : "max-h-[420px] overflow-y-auto"
              }`}
            >
              <div className="border-b border-[#F1F5F9] pb-3">
                <div className="font-bold text-[#0F2942]">Acme Talent</div>
                <div className="text-[11.5px] text-[#64748B]">
                  {activeDraft.address}
                </div>
                <div className="text-[11.5px] text-[#64748B]">
                  June 23, 2026
                </div>
              </div>

              <div className="mt-3 space-y-3">
                {letterParagraphs.map((para, i) => (
                  <p key={i} className="whitespace-pre-line">
                    {para.includes("Position:") ? (
                      <span className="block rounded-lg bg-[#F8FAFC] p-3 font-medium text-[#0F2942]">
                        {para}
                      </span>
                    ) : (
                      para
                    )}
                  </p>
                ))}
                <div className="pt-1">
                  <div>Sincerely,</div>
                  <div className="font-bold text-[#0F2942]">HR &amp; Admin</div>
                  <div className="text-[#64748B]">Acme Talent</div>
                </div>
              </div>

              {/* Attachment Bar */}
              <div className="mt-5 border-t border-[#E2E8F0] pt-3">
                <input
                  ref={fileInputRef}
                  type="file"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) updateActiveDraft({ attachmentName: f.name });
                    e.target.value = "";
                  }}
                />
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-medium text-[#475569]">
                    One Attachment ·{" "}
                    <span className="text-[#0D7A6F]">Scanned &amp; Verified</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-1 font-semibold text-[#2563EB] hover:underline"
                  >
                    <Paperclip className="h-3.5 w-3.5" />
                    Change Attachment
                  </button>
                </div>
                <div className="mt-2 inline-flex items-center gap-2 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-xs font-medium text-[#0F2942]">
                  <FileText className="h-4 w-4 text-[#0D7A6F]" />
                  <span>{activeDraft.attachmentName}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-4 flex flex-col justify-between gap-3 border-t border-[#E2E8F0] pt-3.5 sm:flex-row sm:items-center">
          <div className="text-xs font-semibold text-[#475569]">
            {String(drafts.length).padStart(2, "0")} Candidate
            {drafts.length === 1 ? "" : "s"} Selected
          </div>
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => handleCommit("draft")}
              className="rounded-lg border border-[#E2E8F0] bg-white px-4 py-2 text-xs font-semibold text-[#0F2942] hover:bg-[#F8FAFC]"
            >
              Save to draft
            </button>
            <button
              type="button"
              onClick={() => handleCommit("send")}
              className="rounded-lg bg-[#0D7A6F] px-5 py-2 text-xs font-semibold text-white hover:bg-[#0A635A]"
            >
              Send to all
            </button>
          </div>
        </div>
      </div>
    </Modal>
  );
}
