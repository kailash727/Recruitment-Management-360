"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  Bot,
  Briefcase,
  ExternalLink,
  Mail,
  PlusCircle,
  RotateCcw,
  Send,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  UserCheck,
  Users,
} from "lucide-react";
import { HrShell } from "@/components/hr/HrShell";
import { ChatMessageCard } from "@/components/hr/chatbot/ChatMessageCard";
import {
  buildGoogleGmailComposeUrl,
  GmailComposeModal,
  type SentGmailItem,
} from "@/components/hr/chatbot/GmailComposeModal";
import { AddUpdateWorkspaceModal } from "@/components/hr/chatbot/AddUpdateWorkspaceModal";
import {
  generateChatbotReply,
  type AppliedUpdateCardData,
  type ChatMessage,
  type ChatScope,
  type GmailDraftData,
  type WorkspaceMutationAction,
  type WorkspaceSnapshot,
} from "@/lib/chatbotEngine";
import {
  useAddHrCandidate,
  useCandidateApplications,
  useCandidateJobs,
  useCandidatePosts,
  useCandidateProfile,
  useCandidateProfileAnalytics,
  useCandidateSettings,
  useCompleteApplicationAction,
  useCreateHrInterview,
  useCreateHrJob,
  useHrCandidates,
  useHrInterviews,
  useHrJobs,
  useHrOffers,
  useJobTemplates,
  useToggleSavedJob,
  useUpdateCandidateProfile,
  useUpdateHrCandidate,
  useUpdateHrJobStatus,
  useUpdateOfferStatus,
} from "@/hooks/useRecruitmentQueries";
import {
  CANDIDATE_PROFILE,
  CANDIDATE_PROFILE_ANALYTICS,
  DEFAULT_CANDIDATE_SETTINGS,
} from "@/data/mockData";

const CHAT_STORAGE_KEY = "rm360_ai_chatbot_messages_v1";
const GMAIL_LOG_STORAGE_KEY = "rm360_ai_chatbot_gmails_v1";
const HR_PROFILE_STORAGE_KEY = "rm360_hr_profile_v1";

let chatIdCounter = 0;
function createUniqueId(prefix: string): string {
  chatIdCounter += 1;
  return `${prefix}-${chatIdCounter}`;
}

function formatNow(): string {
  return new Date().toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function buildWelcomeMessage(): ChatMessage {
  return {
    id: "welcome-msg",
    role: "assistant",
    timestamp: "Live workspace ready",
    text:
      `Welcome to the **HR & Candidate AI Chatbot**.\n\n` +
      `I answer strictly from your **HR Pages** and **Candidate Pages** data. Here is how I can help:\n` +
      `1. **Explain doubts & page workflows**: Ask about any live candidate, job, interview, offer, application, Competitive Intelligence, Resume Analyzer, or Page Layout.\n` +
      `2. **Predict outcomes**: Predict candidate hire likelihood, pipeline bottlenecks, or Sophia Chen's best job matches.\n` +
      `3. **Gmail-style mail**: Ask me to draft or open a Google Gmail for any candidate, offer, interview, or application follow-up.\n` +
      `4. **Add & Update**: Add jobs/candidates or update candidate stages, job statuses, offers, skills, and assessments directly.`,
    followUps: [
      "Predict hiring chance for Olivia Bennett",
      "Draft a Gmail interview invite for Ethan Williams",
      "Explain Competitive Intelligence in Candidate page",
      "Predict Sophia Chen's Candidate job chances",
    ],
  };
}

export default function HrAiAssistantPage() {
  // Live HR & Candidate React Query data
  const { data: hrJobs = [] } = useHrJobs();
  const { data: hrCandidates = [] } = useHrCandidates();
  const { data: hrInterviews = [] } = useHrInterviews();
  const { data: hrOffers = [] } = useHrOffers();
  const { data: jobTemplates = [] } = useJobTemplates();

  const { data: candidateJobs = [] } = useCandidateJobs();
  const { data: candidateApplications = [] } = useCandidateApplications();
  const { data: candidateProfile = CANDIDATE_PROFILE } = useCandidateProfile();
  const { data: candidatePosts = [] } = useCandidatePosts();
  const { data: candidateAnalytics = CANDIDATE_PROFILE_ANALYTICS } =
    useCandidateProfileAnalytics();
  const { data: candidateSettings = DEFAULT_CANDIDATE_SETTINGS } =
    useCandidateSettings();

  // Mutations for Add & Update
  const updateCandidate = useUpdateHrCandidate();
  const addCandidate = useAddHrCandidate();
  const createJob = useCreateHrJob();
  const updateJobStatus = useUpdateHrJobStatus();
  const updateOfferStatus = useUpdateOfferStatus();
  const createInterview = useCreateHrInterview();
  const updateCandidateProfile = useUpdateCandidateProfile();
  const completeApplicationAction = useCompleteApplicationAction();
  const toggleSavedJob = useToggleSavedJob();

  // HR Recruiter Identity from localStorage
  const [hrIdentity, setHrIdentity] = useState({
    name: "Alex Morgan",
    email: "alex.morgan@acmetalent.com",
    company: "Acme Talent",
  });

  useEffect(() => {
    try {
      const raw = localStorage.getItem(HR_PROFILE_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as {
          name?: string;
          email?: string;
          companyName?: string;
        };
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setHrIdentity({
          name: parsed.name || "Alex Morgan",
          email: parsed.email || "alex.morgan@acmetalent.com",
          company: parsed.companyName || "Acme Talent",
        });
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  const snapshot: WorkspaceSnapshot = useMemo(
    () => ({
      hrJobs,
      hrCandidates,
      hrInterviews,
      hrOffers,
      jobTemplates,
      candidateJobs,
      candidateApplications,
      candidateProfile,
      candidatePosts,
      candidateAnalytics,
      candidateSettings,
      hrManagerName: hrIdentity.name,
      hrManagerEmail: hrIdentity.email,
      hrCompanyName: hrIdentity.company,
    }),
    [
      hrJobs,
      hrCandidates,
      hrInterviews,
      hrOffers,
      jobTemplates,
      candidateJobs,
      candidateApplications,
      candidateProfile,
      candidatePosts,
      candidateAnalytics,
      candidateSettings,
      hrIdentity,
    ]
  );

  // Chat state
  const [scope, setScope] = useState<ChatScope>("both");
  const [messages, setMessages] = useState<ChatMessage[]>(() => [
    buildWelcomeMessage(),
  ]);
  const [input, setInput] = useState("");

  // Modals & Mail log
  const [gmailModalOpen, setGmailModalOpen] = useState(false);
  const [activeGmailDraft, setActiveGmailDraft] =
    useState<GmailDraftData | null>(null);
  const [sentGmails, setSentGmails] = useState<SentGmailItem[]>([]);
  const [addUpdateOpen, setAddUpdateOpen] = useState(false);

  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      const savedMsgs = localStorage.getItem(CHAT_STORAGE_KEY);
      if (savedMsgs) {
        const parsed = JSON.parse(savedMsgs) as ChatMessage[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          // eslint-disable-next-line react-hooks/set-state-in-effect
          setMessages(parsed);
        }
      }
      const savedGmails = localStorage.getItem(GMAIL_LOG_STORAGE_KEY);
      if (savedGmails) {
        const parsedMails = JSON.parse(savedGmails) as SentGmailItem[];
        if (Array.isArray(parsedMails)) {
          setSentGmails(parsedMails);
        }
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(CHAT_STORAGE_KEY, JSON.stringify(messages.slice(-40)));
    } catch {
      // Ignore storage errors
    }
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const executeWorkspaceMutation = (mutation: WorkspaceMutationAction) => {
    switch (mutation.type) {
      case "update_candidate_stage":
        updateCandidate.mutate({
          id: mutation.candidateId,
          patch: { stage: mutation.nextStage },
        });
        break;
      case "add_candidate":
        addCandidate.mutate(mutation.candidate);
        break;
      case "update_job_status":
        updateJobStatus.mutate({
          id: mutation.jobId,
          hiringStatus: mutation.nextStatus,
        });
        break;
      case "add_job":
        createJob.mutate(mutation.job);
        break;
      case "update_offer_status":
        updateOfferStatus.mutate({
          id: mutation.offerId,
          status: mutation.nextStatus,
        });
        break;
      case "add_interview":
        createInterview.mutate(mutation.interview);
        break;
      case "add_candidate_skill": {
        const currentSkills = candidateProfile.skills ?? [];
        if (
          !currentSkills.some(
            (s) => s.toLowerCase() === mutation.skill.toLowerCase()
          )
        ) {
          updateCandidateProfile.mutate({
            skills: [...currentSkills, mutation.skill],
            completionPercent: Math.min(
              100,
              candidateProfile.completionPercent + 4
            ),
          });
        }
        break;
      }
      case "complete_application_action":
        completeApplicationAction.mutate(mutation.applicationId);
        break;
      case "toggle_saved_job":
        toggleSavedJob.mutate(mutation.jobId);
        break;
    }
  };

  const handleSendPrompt = (promptText?: string) => {
    const text = (promptText ?? input).trim();
    if (!text) return;

    const userMsg: ChatMessage = {
      id: createUniqueId("user"),
      role: "user",
      text,
      timestamp: formatNow(),
      scopeUsed: scope,
    };

    const lastContext = [...messages]
      .reverse()
      .find((m) => m.contextEntity)?.contextEntity;

    const reply = generateChatbotReply(text, scope, snapshot, lastContext);
    if (reply.mutation) {
      executeWorkspaceMutation(reply.mutation);
    }

    const botMsg: ChatMessage = {
      id: createUniqueId("bot"),
      role: "assistant",
      timestamp: formatNow(),
      ...reply.message,
    };

    setMessages((prev) => [...prev, userMsg, botMsg]);
    if (!promptText) setInput("");
  };

  const handleApplyFromModal = (
    mutation: WorkspaceMutationAction,
    applied: AppliedUpdateCardData,
    summaryText: string
  ) => {
    executeWorkspaceMutation(mutation);
    const botMsg: ChatMessage = {
      id: createUniqueId("bot-modal"),
      role: "assistant",
      timestamp: formatNow(),
      text: summaryText,
      appliedUpdate: applied,
      links: [{ label: applied.hrefLabel, href: applied.href }],
      followUps: ["Show updated HR & Candidate summary"],
    };
    setMessages((prev) => [...prev, botMsg]);
  };

  const handleMailAction = (item: SentGmailItem) => {
    setSentGmails((prev) => {
      const next = [item, ...prev].slice(0, 12);
      try {
        localStorage.setItem(GMAIL_LOG_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });

    const botMsg: ChatMessage = {
      id: createUniqueId("bot-mail"),
      role: "assistant",
      timestamp: formatNow(),
      text:
        item.status === "Sent"
          ? `Recorded Gmail to **${item.toName}** (\`${item.toEmail}\`) with subject **"${item.subject}"**. You can also launch Google Gmail anytime from the sidebar log.`
          : `Saved Gmail draft for **${item.toName}** (\`${item.toEmail}\`).`,
      emailDraft: item,
    };
    setMessages((prev) => [...prev, botMsg]);
  };

  const handleResetChat = () => {
    const fresh = [buildWelcomeMessage()];
    setMessages(fresh);
    try {
      localStorage.setItem(CHAT_STORAGE_KEY, JSON.stringify(fresh));
    } catch {
      // Ignore storage errors
    }
  };

  const activeJobsCount = hrJobs.filter(
    (j) => !["Draft", "Closed", "Cancelled"].includes(j.hiringStatus)
  ).length;
  const upcomingInterviewsCount = hrInterviews.filter(
    (i) => i.status === "Upcoming"
  ).length;
  const pendingOffersCount = hrOffers.filter(
    (o) => o.status === "Awaiting approval" || o.status === "Draft"
  ).length;

  return (
    <HrShell>
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
        <div>
          <div className="flex items-center gap-2 text-[26px] font-bold tracking-tight text-[#0D7A6F] sm:text-[28px]">
            <Bot className="h-7 w-7" />
            AI Assistant Chatbot
          </div>
          <p className="mt-1 text-[13.5px] text-[#64748B]">
            Scoped exclusively to your <strong>HR Pages</strong> and{" "}
            <strong>Candidate Pages</strong> — explain doubts, predict
            outcomes, send Google Gmail, and add or update live records.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setActiveGmailDraft(null);
              setGmailModalOpen(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2 text-xs font-semibold text-[#0F2942] hover:bg-[#F8FAFC]"
          >
            <Mail className="h-3.5 w-3.5 text-[#EA4335]" />
            Compose Gmail
          </button>

          <button
            type="button"
            onClick={() => setAddUpdateOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#0D7A6F] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#0A635A]"
          >
            <PlusCircle className="h-3.5 w-3.5" />
            Add &amp; Update
          </button>

          <button
            type="button"
            onClick={handleResetChat}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-xs font-semibold text-[#64748B] hover:bg-[#F8FAFC] hover:text-[#0F2942]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </button>
        </div>
      </div>

      {/* Scope Guardrail + Live Data Strip */}
      <div className="mt-5 flex flex-col justify-between gap-3 rounded-xl border border-[#E2E8F0] bg-white p-3.5 sm:flex-row sm:items-center">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0F2942]">
            <ShieldCheck className="h-4 w-4 text-[#0D7A6F]" />
            Page Scope:
          </span>
          {(
            [
              { key: "both", label: "All (HR + Candidate)" },
              { key: "hr", label: "HR Pages Only" },
              { key: "candidate", label: "Candidate Pages Only" },
            ] as const
          ).map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => setScope(item.key)}
              className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                scope === item.key
                  ? "bg-[#0D7A6F] text-white"
                  : "bg-[#F1F5F9] text-[#475569] hover:bg-[#E2E8F0]"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3 text-[11.5px] font-medium text-[#64748B]">
          <span>
            <strong className="text-[#0F2942]">{activeJobsCount}</strong> HR jobs
          </span>
          <span>·</span>
          <span>
            <strong className="text-[#0F2942]">{hrCandidates.length}</strong>{" "}
            candidates
          </span>
          <span>·</span>
          <span>
            <strong className="text-[#0F2942]">
              {candidateApplications.length}
            </strong>{" "}
            apps ({candidateProfile.completionPercent}% profile)
          </span>
        </div>
      </div>

      {/* Main Chatbot Grid */}
      <div className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left 8 Cols: Chat Conversation */}
        <div className="flex h-[680px] flex-col overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white shadow-2xs lg:col-span-8">
          {/* Chat Header */}
          <div className="flex items-center justify-between border-b border-[#E2E8F0] bg-[#F8FAFC] px-4 py-3">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#E6F4F1] text-[#0D7A6F]">
                <Sparkles className="h-4 w-4" />
              </span>
              <div>
                <div className="text-xs font-bold text-[#0F2942]">
                  Recruitment 360 Workspace Assistant
                </div>
                <div className="text-[11px] text-[#64748B]">
                  Answers only from HR &amp; Candidate pages · Live React Query
                  sync
                </div>
              </div>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#ECFDF5] px-2.5 py-1 text-[11px] font-semibold text-[#047857]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#10B981]" />
              Live Data
            </span>
          </div>

          {/* Messages */}
          <div className="flex-1 space-y-4 overflow-y-auto p-4 sm:p-5">
            {messages.map((msg) => (
              <ChatMessageCard
                key={msg.id}
                message={msg}
                onSelectFollowUp={(q) => handleSendPrompt(q)}
                onOpenGmailModal={(draft) => {
                  setActiveGmailDraft(draft);
                  setGmailModalOpen(true);
                }}
              />
            ))}
            <div ref={chatEndRef} />
          </div>

          {/* Quick Prompt Bar + Input */}
          <div className="border-t border-[#E2E8F0] bg-[#F8FAFC] p-3 sm:p-4">
            <div className="mb-2.5 flex flex-wrap gap-1.5">
              {[
                "Predict pipeline bottlenecks",
                "Draft Gmail offer for Daniel Kim",
                "How does Save and publish work?",
                "Update Olivia Bennett stage to Interview",
              ].map((chip) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => handleSendPrompt(chip)}
                  className="rounded-full border border-[#E2E8F0] bg-white px-2.5 py-1 text-[11px] font-medium text-[#475569] hover:border-[#0D7A6F] hover:text-[#0D7A6F]"
                >
                  {chip}
                </button>
              ))}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendPrompt();
              }}
              className="flex items-center gap-2"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask any HR or Candidate page question, predict outcomes, draft a Gmail, or add/update..."
                className="flex-1 rounded-xl border border-[#CBD5E1] bg-white px-4 py-2.5 text-xs text-[#0F2942] placeholder:text-[#94A3B8] focus:border-[#0D7A6F] focus:outline-none sm:text-[13px]"
              />
              <button
                type="submit"
                disabled={!input.trim()}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#0D7A6F] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#0A635A] disabled:opacity-50"
              >
                <Send className="h-3.5 w-3.5" />
                Send
              </button>
            </form>
          </div>
        </div>

        {/* Right 4 Cols: Predictions, Gmail Log & Quick Workspace Controls */}
        <div className="space-y-5 lg:col-span-4">
          {/* Quick Prediction Buttons */}
          <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4">
            <div className="flex items-center gap-2 text-sm font-bold text-[#0F2942]">
              <TrendingUp className="h-4 w-4 text-[#0D7A6F]" />
              Live Predictions
            </div>
            <p className="mt-1 text-xs text-[#64748B]">
              Run instant forecasts from HR &amp; Candidate data.
            </p>
            <div className="mt-3 space-y-2">
              <button
                type="button"
                onClick={() =>
                  handleSendPrompt("Predict hiring chance for Olivia Bennett")
                }
                className="flex w-full items-center justify-between rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-left text-xs font-semibold text-[#0F2942] hover:border-[#0D7A6F] hover:bg-white"
              >
                <span>Candidate Hire Prediction (Olivia)</span>
                <span className="text-[#0D7A6F]">Run →</span>
              </button>
              <button
                type="button"
                onClick={() => handleSendPrompt("Predict pipeline bottlenecks")}
                className="flex w-full items-center justify-between rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-left text-xs font-semibold text-[#0F2942] hover:border-[#0D7A6F] hover:bg-white"
              >
                <span>HR Pipeline &amp; Time-to-Fill</span>
                <span className="text-[#0D7A6F]">Run →</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  handleSendPrompt("Predict Sophia Chen's Candidate job match")
                }
                className="flex w-full items-center justify-between rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-left text-xs font-semibold text-[#0F2942] hover:border-[#0D7A6F] hover:bg-white"
              >
                <span>Candidate Job &amp; App Success</span>
                <span className="text-[#0D7A6F]">Run →</span>
              </button>
            </div>
          </div>

          {/* Google Gmail Activity & Quick Compose */}
          <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm font-bold text-[#0F2942]">
                <Mail className="h-4 w-4 text-[#EA4335]" />
                Gmail Assistant
              </div>
              <button
                type="button"
                onClick={() => {
                  setActiveGmailDraft(null);
                  setGmailModalOpen(true);
                }}
                className="text-xs font-semibold text-[#0B57D0] hover:underline"
              >
                + New Gmail
              </button>
            </div>
            <p className="mt-1 text-xs text-[#64748B]">
              Draft emails here or launch directly in Google Gmail.
            </p>

            {sentGmails.length === 0 ? (
              <div className="mt-3 rounded-xl border border-dashed border-[#CBD5E1] bg-[#F8FAFC] p-3 text-center text-[11.5px] text-[#64748B]">
                No emails sent yet. Ask the chatbot to draft a Gmail or click{" "}
                <strong>Compose Gmail</strong>.
              </div>
            ) : (
              <div className="mt-3 space-y-2">
                {sentGmails.slice(0, 4).map((m) => (
                  <div
                    key={m.id}
                    className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-2.5 text-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate font-bold text-[#0F2942]">
                        {m.toName}
                      </span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          m.status === "Sent"
                            ? "bg-[#D1FAE5] text-[#047857]"
                            : "bg-[#FEF3C7] text-[#B45309]"
                        }`}
                      >
                        {m.status}
                      </span>
                    </div>
                    <div className="mt-0.5 truncate text-[11px] text-[#475569]">
                      {m.subject}
                    </div>
                    <div className="mt-1.5 flex items-center gap-3 text-[11px] font-semibold">
                      <a
                        href={buildGoogleGmailComposeUrl({
                          to: m.toEmail,
                          cc: m.cc,
                          subject: m.subject,
                          body: m.body,
                        })}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[#0B57D0] hover:underline"
                      >
                        <ExternalLink className="h-3 w-3" />
                        Open in Gmail
                      </a>
                      <button
                        type="button"
                        onClick={() => {
                          setActiveGmailDraft(m);
                          setGmailModalOpen(true);
                        }}
                        className="text-[#0D7A6F] hover:underline"
                      >
                        Edit
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Live HR & Candidate Quick Links + Add/Update */}
          <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm font-bold text-[#0F2942]">
                <UserCheck className="h-4 w-4 text-[#0D7A6F]" />
                HR &amp; Candidate Pages
              </div>
              <button
                type="button"
                onClick={() => setAddUpdateOpen(true)}
                className="text-xs font-semibold text-[#0D7A6F] hover:underline"
              >
                Add / Update →
              </button>
            </div>

            <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
              <Link
                href="/hr/jobs"
                className="flex items-center gap-2 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-2.5 hover:border-[#0D7A6F]"
              >
                <Briefcase className="h-3.5 w-3.5 text-[#0D7A6F]" />
                <div>
                  <div className="font-bold text-[#0F2942]">HR Jobs</div>
                  <div className="text-[10.5px] text-[#64748B]">
                    {activeJobsCount} active
                  </div>
                </div>
              </Link>
              <Link
                href="/hr/candidates"
                className="flex items-center gap-2 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-2.5 hover:border-[#0D7A6F]"
              >
                <Users className="h-3.5 w-3.5 text-[#0D7A6F]" />
                <div>
                  <div className="font-bold text-[#0F2942]">HR Candidates</div>
                  <div className="text-[10.5px] text-[#64748B]">
                    {hrCandidates.length} profiles
                  </div>
                </div>
              </Link>
              <Link
                href="/hr/offers"
                className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-2.5 hover:border-[#0D7A6F]"
              >
                <div className="font-bold text-[#0F2942]">HR Offers</div>
                <div className="text-[10.5px] text-[#64748B]">
                  {pendingOffersCount} pending · {upcomingInterviewsCount}{" "}
                  interviews
                </div>
              </Link>
              <Link
                href="/candidate"
                className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-2.5 hover:border-[#0D7A6F]"
              >
                <div className="font-bold text-[#0F2942]">Candidate Page</div>
                <div className="text-[10.5px] text-[#64748B]">
                  {candidateProfile.name} ·{" "}
                  {candidateProfile.completionPercent}%
                </div>
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Google Gmail Compose Modal */}
      <GmailComposeModal
        open={gmailModalOpen}
        onClose={() => setGmailModalOpen(false)}
        initialDraft={activeGmailDraft}
        snapshot={snapshot}
        onMailAction={handleMailAction}
      />

      {/* Add & Update Workspace Modal */}
      <AddUpdateWorkspaceModal
        open={addUpdateOpen}
        onClose={() => setAddUpdateOpen(false)}
        snapshot={snapshot}
        onApplyMutation={handleApplyFromModal}
      />
    </HrShell>
  );
}
