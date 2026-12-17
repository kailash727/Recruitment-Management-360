"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  FileCheck2,
  HelpCircle,
  Lightbulb,
  Mail,
  Scale,
  Search,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { HrShell } from "@/components/hr/HrShell";
import { Modal } from "@/components/Modal";

type HelpTab = "all" | "tips" | "terms" | "guides" | "faqs";

interface TipItem {
  id: string;
  tag: string;
  title: string;
  summary: string;
  bullets: string[];
  actionLabel: string;
  actionHref: string;
}

interface TermSection {
  id: string;
  number: string;
  title: string;
  summary: string;
  clauses: string[];
}

interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

const IMPORTANT_TIPS: TipItem[] = [
  {
    id: "tip-job-brief",
    tag: "Job Postings",
    title: "Write clear, structured job briefs for better AI matches",
    summary:
      "Specific required skills, transparent salary bands, and realistic experience ranges improve candidate quality and reduce screening time.",
    bullets: [
      "Include 4–7 concrete core skills in Required Skills so AI matching ranks applicants accurately.",
      "Use Job Templates in Create Job Opening to keep formatting consistent across departments.",
      "Enable Remote Job only when the role is genuinely location-flexible to avoid mismatched applicants.",
    ],
    actionLabel: "Create a job opening",
    actionHref: "/hr/jobs/new",
  },
  {
    id: "tip-ai-human",
    tag: "AI Matching",
    title: "Treat AI match scores as advisory—always apply human review",
    summary:
      "AI match percentages highlight overlapping skills and role experience, but recruiters make the final shortlisting decision.",
    bullets: [
      "Review candidate portfolios, summary context, and eligibility notes before advancing stages.",
      "Use the AI Assistant Chatbot on the AI Assistant page to ask HR or Candidate questions, predict outcomes, draft Gmail emails, and update records.",
      "Recalibrate job requirements if high-fit candidates are missing a non-essential keyword.",
    ],
    actionLabel: "Open AI Chatbot",
    actionHref: "/hr/ai-assistant",
  },
  {
    id: "tip-interviews",
    tag: "Interviews",
    title: "Keep feedback loops under 24 hours to prevent candidate drop-off",
    summary:
      "Fast, predictable interview scheduling and prompt feedback directly improve offer acceptance rates.",
    bullets: [
      "Confirm interviewer availability and meeting format before sending candidate invitations.",
      "Submit structured feedback immediately after each conversation while impressions are fresh.",
      "Monitor upcoming and overdue stages in the Operations Hub under Analytics.",
    ],
    actionLabel: "Go to Interviews",
    actionHref: "/hr/interviews",
  },
  {
    id: "tip-offers",
    tag: "Offers & Pipeline",
    title: "Clear offer approvals early and track pipeline bottlenecks",
    summary:
      "Pending offer approvals and stalled screening stages are the top drivers of increased time-to-hire.",
    bullets: [
      "Verify compensation band, start date, and signatory details before routing an offer for approval.",
      "Review Blueprint pending actions in Analytics to catch draft jobs or stalled candidates early.",
      "Update job statuses to Paused or Closed promptly once positions are filled.",
    ],
    actionLabel: "Review Offers",
    actionHref: "/hr/offers",
  },
];

const TERMS_SECTIONS: TermSection[] = [
  {
    id: "term-fair-hiring",
    number: "01",
    title: "Acceptable Use & Fair Hiring Compliance",
    summary:
      "Recruiters and hiring managers must evaluate applicants strictly on job-related skills, qualifications, and merit.",
    clauses: [
      "You agree to comply with applicable equal employment opportunity (EEO), anti-discrimination, and labor regulations in every jurisdiction where you publish openings.",
      "Automated AI match scores and copilot summaries are decision-support indicators only and must never be used as the sole basis for adverse hiring decisions without human review.",
      "Workspace members may not upload discriminatory criteria, misleading role titles, or unauthorized third-party content.",
    ],
  },
  {
    id: "term-data-privacy",
    number: "02",
    title: "Candidate Data Privacy & Confidentiality",
    summary:
      "Applicant resumes, contact details, interview notes, and compensation records are confidential workspace data.",
    clauses: [
      "Candidate personal data may only be accessed and processed for legitimate recruiting, evaluation, and onboarding purposes within Recruitment Management 360.",
      "Do not export, share, or distribute candidate resumes or evaluation notes to unauthorized external parties.",
      "Upon a verified candidate deletion or privacy request, workspace administrators must remove or anonymize the corresponding applicant records in accordance with local data protection laws.",
    ],
  },
  {
    id: "term-job-publishing",
    number: "03",
    title: "Job Publishing & Distribution Terms",
    summary:
      "Openings published to the Career Site or external job boards must represent active, authorized hiring needs.",
    clauses: [
      "When choosing 'Save and publish' (On Career Site, On Job Boards, or Career Site and Free Job Boards), you confirm that compensation, location, and employment type details are accurate.",
      "Draft openings remain internal to the HR workspace until explicitly published or changed to an active status.",
      "Closed, filled, or cancelled openings should be updated promptly so candidates are not misled by expired listings.",
    ],
  },
  {
    id: "term-offers-security",
    number: "04",
    title: "Offer Authorization, Security & Audit Responsibility",
    summary:
      "Workspace administrators are responsible for managing user roles, approval controls, and credential security.",
    clauses: [
      "Only authorized HR managers or designated signatories may approve and issue formal employment offers.",
      "Users must protect their account credentials, enable multi-factor authentication where configured in Settings, and report suspected unauthorized access immediately.",
      "All workspace configuration changes, pipeline updates, and job publications are subject to internal audit logging.",
    ],
  },
];

const WORKFLOW_GUIDES = [
  {
    title: "Posting & customizing job openings",
    description:
      "Use Job Templates, Client Lookup, Forecast Details, and Edit Page Layout to tailor every job form.",
    href: "/hr/jobs/new",
    linkText: "Open Create Job Opening",
  },
  {
    title: "Customizing job form sections & fields",
    description:
      "Add custom fields (Pick List, Currency, Date, Checkbox, URL) or hide optional fields into Unused Fields.",
    href: "/hr/jobs/layout",
    linkText: "Open Page Layout Editor",
  },
  {
    title: "Tracking pipeline & turnaround metrics",
    description:
      "Monitor Hiring Pipeline stages, Time-to-fill, Time-to-hire, All Activities, and Blueprint pending actions.",
    href: "/hr/analytics",
    linkText: "Open Recruitment Analytics",
  },
  {
    title: "Configuring workspace & approval defaults",
    description:
      "Manage company profile, team roles, hiring pipelines, notification rules, and email templates.",
    href: "/hr/settings",
    linkText: "Open HR Settings",
  },
];

const FAQS: FaqItem[] = [
  {
    id: "faq-1",
    question: "Where do jobs appear when I click 'Save and publish'?",
    answer:
      "Published jobs are added to your Active Jobs list (/hr/jobs) and, when published to Career Site or Job Boards, also sync automatically to the Candidate job board (/candidate/jobs) so applicants can discover them right away.",
  },
  {
    id: "faq-2",
    question: "What is the difference between 'Save' and 'Save as Draft'?",
    answer:
      "'Save' stores the job with your selected Job Opening Status inside the HR workspace without pushing it to external job boards, while 'Save as Draft' marks the opening as Draft so you can refine details before publishing.",
  },
  {
    id: "faq-3",
    question: "How do I add custom fields to the Create Job Opening form?",
    answer:
      "Click 'Edit Page Layout' at the top of the Create Job Opening page (or 'Page layout' on Active Jobs), choose any field type from New Fields or add a New Section, and click Save Layout.",
  },
  {
    id: "faq-4",
    question: "Can I preview a job posting before publishing it?",
    answer:
      "Yes. In the Description Information section of Create Job Opening, click 'Preview' to inspect the formatted title, location, salary, description, requirements, and benefits before saving or publishing.",
  },
];

const POLICY_ACK_KEY = "rm360_hr_terms_ack_v1";

export default function HrHelpPage() {
  const [activeTab, setActiveTab] = useState<HelpTab>("all");
  const [search, setSearch] = useState("");
  const [openFaqId, setOpenFaqId] = useState<string>("faq-1");
  const [termsAckDate, setTermsAckDate] = useState<string | null>(null);
  const [supportOpen, setSupportOpen] = useState(false);
  const [supportSubject, setSupportSubject] = useState("");
  const [supportDetails, setSupportDetails] = useState("");
  const [supportSentToast, setSupportSentToast] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(POLICY_ACK_KEY);
      if (saved) setTermsAckDate(saved);
    } catch {
      // Ignore storage errors
    }
  }, []);

  const handleAcknowledgeTerms = () => {
    const today = "Dec 16, 2026";
    setTermsAckDate(today);
    try {
      localStorage.setItem(POLICY_ACK_KEY, today);
    } catch {
      // Ignore storage errors
    }
  };

  const query = search.trim().toLowerCase();

  const filteredTips = useMemo(
    () =>
      IMPORTANT_TIPS.filter(
        (t) =>
          !query ||
          `${t.title} ${t.summary} ${t.tag} ${t.bullets.join(" ")}`
            .toLowerCase()
            .includes(query)
      ),
    [query]
  );

  const filteredTerms = useMemo(
    () =>
      TERMS_SECTIONS.filter(
        (sec) =>
          !query ||
          `${sec.title} ${sec.summary} ${sec.clauses.join(" ")}`
            .toLowerCase()
            .includes(query)
      ),
    [query]
  );

  const filteredGuides = useMemo(
    () =>
      WORKFLOW_GUIDES.filter(
        (g) =>
          !query ||
          `${g.title} ${g.description}`.toLowerCase().includes(query)
      ),
    [query]
  );

  const filteredFaqs = useMemo(
    () =>
      FAQS.filter(
        (f) =>
          !query ||
          `${f.question} ${f.answer}`.toLowerCase().includes(query)
      ),
    [query]
  );

  const handleSendSupport = (e: React.FormEvent) => {
    e.preventDefault();
    if (!supportSubject.trim()) return;
    setSupportOpen(false);
    setSupportSubject("");
    setSupportDetails("");
    setSupportSentToast(true);
    setTimeout(() => setSupportSentToast(false), 3200);
  };

  const showTips = activeTab === "all" || activeTab === "tips";
  const showTerms = activeTab === "all" || activeTab === "terms";
  const showGuides = activeTab === "all" || activeTab === "guides";
  const showFaqs = activeTab === "all" || activeTab === "faqs";

  return (
    <HrShell>
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="text-[11px] font-semibold tracking-wider text-[#0D7A6F] uppercase">
            WORKSPACE KNOWLEDGE BASE &amp; POLICIES
          </div>
          <h1 className="mt-1 text-[28px] font-bold tracking-tight text-[#0F2942]">
            Help &amp; resources
          </h1>
          <p className="mt-0.5 text-[14px] text-[#64748B]">
            Important recruiting tips, workflow guides, FAQs, and workspace
            terms &amp; conditions.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 self-start sm:self-auto">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#D1FAE5] bg-[#ECFDF5] px-3.5 py-1.5 text-xs font-semibold text-[#047857]">
            <span className="h-2 w-2 rounded-full bg-[#10B981]" />
            All systems operational
          </div>
          <button
            type="button"
            onClick={() => setSupportOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#0D7A6F] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0A635A]"
          >
            <Mail className="h-3.5 w-3.5" />
            Contact support
          </button>
        </div>
      </div>

      {supportSentToast && (
        <div className="mt-4 flex items-center gap-2 rounded-xl border border-[#D1FAE5] bg-[#ECFDF5] px-4 py-2.5 text-xs font-semibold text-[#047857]">
          <CheckCircle2 className="h-4 w-4" />
          Support request logged for your workspace administrator.
        </div>
      )}

      {/* Search + Category Filter Bar */}
      <div className="mt-6 flex flex-col justify-between gap-3 rounded-xl border border-[#E2E8F0] bg-white p-4 sm:flex-row sm:items-center">
        <div className="relative w-full sm:max-w-[340px]">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94A3B8]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search tips, terms, policies, or FAQs..."
            className="w-full rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] py-2 pl-9 pr-3 text-xs text-[#0F2942] placeholder:text-[#94A3B8] focus:border-[#0D7A6F] focus:bg-white focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {[
            { key: "all", label: "All resources" },
            { key: "tips", label: "Important Tips" },
            { key: "terms", label: "Terms & Conditions" },
            { key: "guides", label: "Guides" },
            { key: "faqs", label: "FAQs" },
          ].map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key as HelpTab)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                activeTab === tab.key
                  ? "bg-[#0D7A6F] text-white"
                  : "bg-[#F8FAFC] text-[#475569] hover:bg-[#F1F5F9] hover:text-[#0F2942]"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-6 space-y-8 pb-10">
        {/* Section 1: Important Recruiting Tips */}
        {showTips && (
          <section>
            <div className="flex items-center gap-2">
              <Lightbulb className="h-5 w-5 text-[#0D7A6F]" />
              <h2 className="text-lg font-bold text-[#0F2942]">
                Important recruiting tips &amp; best practices
              </h2>
            </div>
            <p className="mt-0.5 text-xs text-[#64748B]">
              Practical guidelines to improve match quality, speed up hiring,
              and keep candidate communication consistent.
            </p>

            {filteredTips.length === 0 ? (
              <div className="mt-4 rounded-xl border border-[#E2E8F0] bg-white p-6 text-center text-xs text-[#64748B]">
                No tips match &ldquo;{search}&rdquo;.
              </div>
            ) : (
              <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
                {filteredTips.map((tip) => (
                  <div
                    key={tip.id}
                    className="flex flex-col justify-between rounded-xl border border-[#E2E8F0] bg-white p-5"
                  >
                    <div>
                      <span className="inline-flex rounded-md bg-[#E6F4F1] px-2.5 py-0.5 text-[11px] font-semibold text-[#0D7A6F]">
                        {tip.tag}
                      </span>
                      <h3 className="mt-2.5 text-[15px] font-bold text-[#0F2942]">
                        {tip.title}
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-[#64748B]">
                        {tip.summary}
                      </p>
                      <ul className="mt-3 space-y-1.5 text-xs text-[#334155]">
                        {tip.bullets.map((b) => (
                          <li key={b} className="flex items-start gap-2">
                            <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0D7A6F]" />
                            <span>{b}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="mt-4 border-t border-[#F1F5F9] pt-3">
                      <Link
                        href={tip.actionHref}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#0D7A6F] hover:underline"
                      >
                        {tip.actionLabel} <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {/* Section 2: Terms & Conditions */}
        {showTerms && (
          <section className="rounded-2xl border border-[#E2E8F0] bg-white p-6">
            <div className="flex flex-col justify-between gap-4 border-b border-[#E2E8F0] pb-4 sm:flex-row sm:items-center">
              <div>
                <div className="flex items-center gap-2">
                  <Scale className="h-5 w-5 text-[#0F2942]" />
                  <h2 className="text-lg font-bold text-[#0F2942]">
                    Terms &amp; Conditions and Workspace Policies
                  </h2>
                </div>
                <p className="mt-1 text-xs text-[#64748B]">
                  Effective Date: June 1, 2026 · Applies to all recruiters,
                  hiring managers, and workspace administrators using Recruitment
                  Management 360.
                </p>
              </div>

              {termsAckDate ? (
                <span className="inline-flex items-center gap-1.5 self-start rounded-lg border border-[#D1FAE5] bg-[#ECFDF5] px-3 py-1.5 text-xs font-semibold text-[#047857] sm:self-auto">
                  <FileCheck2 className="h-4 w-4" />
                  Acknowledged ({termsAckDate})
                </span>
              ) : (
                <button
                  type="button"
                  onClick={handleAcknowledgeTerms}
                  className="inline-flex items-center gap-1.5 self-start rounded-lg bg-[#0F2942] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1E3A5F] sm:self-auto"
                >
                  <ShieldCheck className="h-4 w-4" />
                  Acknowledge terms
                </button>
              )}
            </div>

            {filteredTerms.length === 0 ? (
              <div className="py-8 text-center text-xs text-[#64748B]">
                No terms sections match &ldquo;{search}&rdquo;.
              </div>
            ) : (
              <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-2">
                {filteredTerms.map((sec) => (
                  <div
                    key={sec.id}
                    className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC]/70 p-4"
                  >
                    <div className="flex items-center gap-2">
                      <span className="rounded bg-[#0F2942] px-2 py-0.5 text-[11px] font-bold text-white">
                        {sec.number}
                      </span>
                      <h3 className="text-sm font-bold text-[#0F2942]">
                        {sec.title}
                      </h3>
                    </div>
                    <p className="mt-2 text-xs font-medium text-[#475569]">
                      {sec.summary}
                    </p>
                    <ul className="mt-2.5 list-disc space-y-1.5 pl-4 text-xs leading-relaxed text-[#64748B]">
                      {sec.clauses.map((clause) => (
                        <li key={clause}>{clause}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {/* Section 3: Quick Workflow Guides */}
        {showGuides && (
          <section>
            <div className="flex items-center gap-2">
              <BookOpen className="h-5 w-5 text-[#0D7A6F]" />
              <h2 className="text-lg font-bold text-[#0F2942]">
                Workspace workflow guides
              </h2>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              {filteredGuides.map((guide) => (
                <Link
                  key={guide.href}
                  href={guide.href}
                  className="group rounded-xl border border-[#E2E8F0] bg-white p-5 transition-colors hover:border-[#0D7A6F]"
                >
                  <div className="text-sm font-bold text-[#0F2942] group-hover:text-[#0D7A6F]">
                    {guide.title}
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-[#64748B]">
                    {guide.description}
                  </p>
                  <div className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[#0D7A6F]">
                    {guide.linkText} <ArrowRight className="h-3.5 w-3.5" />
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* Section 4: FAQs */}
        {showFaqs && (
          <section className="rounded-xl border border-[#E2E8F0] bg-white p-6">
            <div className="flex items-center gap-2">
              <HelpCircle className="h-5 w-5 text-[#0D7A6F]" />
              <h2 className="text-lg font-bold text-[#0F2942]">
                Frequently asked questions
              </h2>
            </div>

            <div className="mt-4 divide-y divide-[#E2E8F0]">
              {filteredFaqs.map((faq) => {
                const isOpen = openFaqId === faq.id;
                return (
                  <div key={faq.id} className="py-3 first:pt-1 last:pb-1">
                    <button
                      type="button"
                      onClick={() => setOpenFaqId(isOpen ? "" : faq.id)}
                      className="flex w-full items-center justify-between gap-3 text-left text-sm font-semibold text-[#0F2942] hover:text-[#0D7A6F]"
                    >
                      <span>{faq.question}</span>
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 text-[#64748B] transition-transform ${
                          isOpen ? "rotate-180 text-[#0D7A6F]" : ""
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <p className="mt-2 text-xs leading-relaxed text-[#64748B]">
                        {faq.answer}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        )}
      </div>

      {/* Contact Support Modal */}
      <Modal
        open={supportOpen}
        onClose={() => setSupportOpen(false)}
        maxWidth="max-w-[460px]"
      >
        <h2 className="text-lg font-bold text-[#0F2942]">
          Contact workspace support
        </h2>
        <p className="mt-1 text-xs text-[#64748B]">
          Send a question about permissions, job distribution, or compliance
          policies to your workspace admin.
        </p>
        <form onSubmit={handleSendSupport} className="mt-4 space-y-3">
          <div>
            <label className="text-xs font-semibold text-[#0F2942]">
              Subject *
            </label>
            <input
              type="text"
              required
              value={supportSubject}
              onChange={(e) => setSupportSubject(e.target.value)}
              placeholder="e.g. Request access for new hiring manager"
              className="mt-1 w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-xs text-[#0F2942] focus:border-[#0D7A6F] focus:outline-none"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-[#0F2942]">
              Details
            </label>
            <textarea
              rows={3}
              value={supportDetails}
              onChange={(e) => setSupportDetails(e.target.value)}
              placeholder="Describe what you need help with..."
              className="mt-1 w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-xs text-[#0F2942] focus:border-[#0D7A6F] focus:outline-none"
            />
          </div>
          <div className="flex justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={() => setSupportOpen(false)}
              className="rounded-lg border border-[#E2E8F0] px-4 py-2 text-xs font-semibold text-[#0F2942]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-[#0D7A6F] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0A635A]"
            >
              Send request
            </button>
          </div>
        </form>
      </Modal>
    </HrShell>
  );
}
