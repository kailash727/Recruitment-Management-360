"use client";

import React, { useEffect, useState } from "react";
import {
  Bell,
  Building2,
  Check,
  CreditCard,
  GitBranch,
  Link2,
  Mail,
  Plus,
  Search,
  ShieldCheck,
  Sliders,
  Trash2,
  Users,
} from "lucide-react";
import { HrShell } from "@/components/hr/HrShell";

type SettingsTab =
  | "general"
  | "company"
  | "users"
  | "workflow"
  | "notifications"
  | "integrations"
  | "templates"
  | "security"
  | "billing";

interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: "Admin" | "Recruiter" | "Hiring Manager" | "Interviewer";
  active: boolean;
}

interface PipelineStageSetting {
  id: string;
  name: string;
  slaDays: number;
  enabled: boolean;
}

interface IntegrationItem {
  id: string;
  name: string;
  category: string;
  description: string;
  connected: boolean;
}

interface EmailTemplateItem {
  id: string;
  name: string;
  subject: string;
  body: string;
}

interface HrSettingsState {
  // General (Image 4)
  timeZone: string;
  defaultLanguage: string;
  dateFormat: string;
  currency: string;
  defaultInterviewDuration: string;
  defaultHiringPipeline: string;
  autoArchiveInactiveJobs: boolean;
  // Company Profile
  workspaceName: string;
  industry: string;
  companyWebsite: string;
  careersUrl: string;
  hqLocation: string;
  offerSignatoryName: string;
  offerSignatoryTitle: string;
  // User & Roles
  teamMembers: TeamMember[];
  // Hiring Workflow
  pipelineStages: PipelineStageSetting[];
  autoShortlistThreshold: number;
  requireScorecardBeforeOffer: boolean;
  // Notifications
  notifyHighMatch: boolean;
  notifyFeedbackOverdue: boolean;
  notifyOfferApproval: boolean;
  notifyOfferResponse: boolean;
  notifyDocReminders: boolean;
  digestFrequency: string;
  slackChannel: string;
  // Integrations
  integrations: IntegrationItem[];
  // Email Templates
  templates: EmailTemplateItem[];
  // Security
  enforce2FA: boolean;
  allowGoogleSso: boolean;
  maskSensitiveFields: boolean;
  sessionTimeout: string;
  // Billing
  seatLimit: number;
  videoCredits: number;
}

const HR_SETTINGS_STORAGE_KEY = "rm360_hr_settings_v1";

const PIPELINE_OPTIONS = [
  {
    name: "ATS Default Pipeline",
    preview: "Applied → Shortlisted → Interview Scheduled",
  },
  {
    name: "Fast-Track Tech Pipeline",
    preview: "Applied → Technical Screen → Final Panel → Offer",
  },
  {
    name: "Executive Hiring Pipeline",
    preview: "Sourced → Hiring Manager → Leadership Panel → Offer",
  },
  {
    name: "Campus & Internship Pipeline",
    preview: "Applied → Assessment → Group Interview → Offer",
  },
];

const DEFAULT_HR_SETTINGS: HrSettingsState = {
  timeZone: "(GMT + 5:30) India Standard Time",
  defaultLanguage: "English (US)",
  dateFormat: "DD - MM - YYYY",
  currency: "USD - U. S. Dollar",
  defaultInterviewDuration: "30 Minutes",
  defaultHiringPipeline: "ATS Default Pipeline",
  autoArchiveInactiveJobs: true,

  workspaceName: "Acme Talent",
  industry: "Technology & SaaS Recruiting",
  companyWebsite: "https://acmetalent.example",
  careersUrl: "https://careers.acmetalent.example",
  hqLocation: "Bengaluru, India · San Francisco, US",
  offerSignatoryName: "Alex Morgan",
  offerSignatoryTitle: "HR Manager",

  teamMembers: [
    {
      id: "tm-1",
      name: "Alex Morgan",
      email: "alex.morgan@acmetalent.com",
      role: "Admin",
      active: true,
    },
    {
      id: "tm-2",
      name: "Kailash N",
      email: "kailash.n@acmetalent.com",
      role: "Recruiter",
      active: true,
    },
    {
      id: "tm-3",
      name: "Taylor Brooks",
      email: "taylor.brooks@acmetalent.com",
      role: "Hiring Manager",
      active: true,
    },
    {
      id: "tm-4",
      name: "Jordan Lee",
      email: "jordan.lee@acmetalent.com",
      role: "Interviewer",
      active: true,
    },
  ],

  pipelineStages: [
    { id: "st-1", name: "Applied", slaDays: 2, enabled: true },
    { id: "st-2", name: "Screening", slaDays: 3, enabled: true },
    { id: "st-3", name: "Shortlisted", slaDays: 4, enabled: true },
    { id: "st-4", name: "Interview Scheduled", slaDays: 5, enabled: true },
    { id: "st-5", name: "Offer & Onboarding", slaDays: 3, enabled: true },
  ],
  autoShortlistThreshold: 85,
  requireScorecardBeforeOffer: true,

  notifyHighMatch: true,
  notifyFeedbackOverdue: true,
  notifyOfferApproval: true,
  notifyOfferResponse: true,
  notifyDocReminders: true,
  digestFrequency: "Daily at 9:00 AM",
  slackChannel: "#hiring-updates",

  integrations: [
    {
      id: "int-gcal",
      name: "Google Calendar & Meet",
      category: "Calendar & Video",
      description: "Auto-sync interviewer availability and create Meet links.",
      connected: true,
    },
    {
      id: "int-teams",
      name: "Microsoft Teams",
      category: "Video Conferencing",
      description: "Schedule live video interviews directly from HR Interviews.",
      connected: false,
    },
    {
      id: "int-slack",
      name: "Slack Recruiting Alerts",
      category: "Team Messaging",
      description: "Send instant candidate, scorecard, and offer alerts.",
      connected: true,
    },
    {
      id: "int-linkedin",
      name: "LinkedIn Recruiter",
      category: "Sourcing",
      description: "Import candidate profiles and track InMail responses.",
      connected: true,
    },
    {
      id: "int-docusign",
      name: "DocuSign E-Signature",
      category: "Offers & Onboarding",
      description: "Track signed offer letters and onboarding documents.",
      connected: false,
    },
  ],

  templates: [
    {
      id: "tpl-interview",
      name: "Interview Invitation",
      subject: "Interview Invitation: {{job_title}} at {{company_name}}",
      body: "Hi {{candidate_name}},\n\nThank you for applying for the {{job_title}} role at {{company_name}}. We would love to invite you for an interview on {{interview_date}}.\n\nBest regards,\n{{company_name}} Recruiting Team",
    },
    {
      id: "tpl-offer",
      name: "Offer Letter Cover Email",
      subject: "Congratulations! Offer of Employment from {{company_name}}",
      body: "Dear {{candidate_name}},\n\nWe are excited to extend an offer for the {{job_title}} position! Please review the attached offer letter and complete your onboarding documents at your earliest convenience.\n\nWarm regards,\n{{company_name}} HR Team",
    },
    {
      id: "tpl-docs",
      name: "Document Submission Reminder",
      subject: "Action Needed: Complete your onboarding documents",
      body: "Hi {{candidate_name}},\n\nThis is a friendly reminder to upload your pending onboarding verification documents ahead of your start date.\n\nThank you,\n{{company_name}} People Ops",
    },
    {
      id: "tpl-reject",
      name: "Candidate Rejection (Respectful)",
      subject: "Update on your {{job_title}} application at {{company_name}}",
      body: "Hi {{candidate_name}},\n\nThank you for taking the time to speak with our team about the {{job_title}} role. While we won't be moving forward at this stage, we'll keep your profile in mind for future openings.\n\nWishing you the best,\n{{company_name}} Recruiting",
    },
  ],

  enforce2FA: true,
  allowGoogleSso: true,
  maskSensitiveFields: false,
  sessionTimeout: "8 hours",

  seatLimit: 10,
  videoCredits: 5,
};

const TABS: { key: SettingsTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { key: "general", label: "General", icon: Sliders },
  { key: "company", label: "Company Profile", icon: Building2 },
  { key: "users", label: "User & Roles", icon: Users },
  { key: "workflow", label: "Hiring Workflow", icon: GitBranch },
  { key: "notifications", label: "Notifications", icon: Bell },
  { key: "integrations", label: "Integrations", icon: Link2 },
  { key: "templates", label: "Email Templates", icon: Mail },
  { key: "security", label: "Security", icon: ShieldCheck },
  { key: "billing", label: "Billing & Subscription", icon: CreditCard },
];

function ToggleSwitch({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${
        checked ? "bg-[#2563EB]" : "bg-[#CBD5E1]"
      }`}
    >
      <span
        className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-xs transition-transform ${
          checked ? "translate-x-6" : "translate-x-1"
        }`}
      />
    </button>
  );
}

export default function HrSettingsPage() {
  const [activeTab, setActiveTab] = useState<SettingsTab>("general");
  const [settings, setSettings] = useState<HrSettingsState>(DEFAULT_HR_SETTINGS);
  const [tabSearch, setTabSearch] = useState("");
  const [savedToast, setSavedToast] = useState<string | null>(null);

  // Team invite inline state
  const [inviteOpen, setInviteOpen] = useState(false);
  const [inviteName, setInviteName] = useState("");
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState<TeamMember["role"]>("Recruiter");

  // New pipeline stage input
  const [newStageName, setNewStageName] = useState("");

  // Selected Email Template
  const [selectedTemplateId, setSelectedTemplateId] = useState("tpl-interview");

  useEffect(() => {
    try {
      const raw = localStorage.getItem(HR_SETTINGS_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<HrSettingsState>;
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setSettings((prev) => ({ ...prev, ...parsed }));
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  const persistSettings = (next: HrSettingsState, msg = "Settings saved successfully.") => {
    setSettings(next);
    try {
      localStorage.setItem(HR_SETTINGS_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage errors
    }
    setSavedToast(msg);
  };

  const handleSave = (e?: React.FormEvent) => {
    e?.preventDefault();
    persistSettings(settings);
  };

  const filteredTabs = TABS.filter((tab) =>
    tab.label.toLowerCase().includes(tabSearch.trim().toLowerCase())
  );

  const selectedPipelineMeta =
    PIPELINE_OPTIONS.find((p) => p.name === settings.defaultHiringPipeline) ??
    PIPELINE_OPTIONS[0];

  const activeTemplate =
    settings.templates.find((t) => t.id === selectedTemplateId) ??
    settings.templates[0];

  const handleInviteMember = () => {
    if (!inviteName.trim() || !inviteEmail.trim()) return;
    const newMember: TeamMember = {
      id: `tm-${Date.now()}`,
      name: inviteName.trim(),
      email: inviteEmail.trim(),
      role: inviteRole,
      active: true,
    };
    const next = {
      ...settings,
      teamMembers: [...settings.teamMembers, newMember],
    };
    persistSettings(next, `Invited ${newMember.name} (${newMember.role}).`);
    setInviteName("");
    setInviteEmail("");
    setInviteOpen(false);
  };

  return (
    <HrShell>
      {/* Top Bar (Image 4 layout) */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-[28px] font-bold tracking-tight text-[#0F2942]">
            Settings
          </h1>
          <p className="mt-0.5 text-[13.5px] text-[#64748B]">
            {settings.workspaceName} · Configure workspace defaults, hiring
            workflows, team access, and templates.
          </p>
        </div>

        <div className="relative w-full sm:w-[240px]">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94A3B8]" />
          <input
            type="text"
            value={tabSearch}
            onChange={(e) => setTabSearch(e.target.value)}
            placeholder="Filter settings..."
            className="w-full rounded-full border border-[#E2E8F0] bg-white py-2 pl-9 pr-4 text-xs text-[#0F2942] placeholder:text-[#94A3B8] shadow-2xs focus:border-[#3B5BDB] focus:outline-none"
          />
        </div>
      </div>

      {savedToast && (
        <div className="mt-4 flex items-center justify-between rounded-xl border border-[#BBF7D0] bg-[#ECFDF5] px-4 py-2.5 text-xs font-medium text-[#15803D]">
          <span className="flex items-center gap-2">
            <Check className="h-4 w-4" />
            {savedToast}
          </span>
          <button
            type="button"
            onClick={() => setSavedToast(null)}
            className="font-semibold hover:underline"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* 2-Column Settings Body (Image 4) */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Vertical Menu */}
        <aside className="lg:col-span-3">
          <nav className="space-y-1">
            {filteredTabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setActiveTab(tab.key)}
                  className={`flex w-full items-center gap-2.5 rounded-xl px-4 py-2.5 text-left text-[13.5px] font-medium transition-colors ${
                    isActive
                      ? "bg-[#3B5BDB] font-semibold text-white shadow-xs"
                      : "text-[#334155] hover:bg-white hover:text-[#0F2942]"
                  }`}
                >
                  <Icon
                    className={`h-4 w-4 ${
                      isActive ? "text-white" : "text-[#64748B]"
                    }`}
                  />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Right Panel Card */}
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-2xs lg:col-span-9">
          {/* TAB 1: GENERAL (Image 4) */}
          {activeTab === "general" && (
            <form onSubmit={handleSave} className="space-y-6">
              <h2 className="text-[18px] font-bold text-[#0F2942]">General</h2>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-[#334155]">
                    Time Zone
                  </label>
                  <select
                    value={settings.timeZone}
                    onChange={(e) =>
                      setSettings({ ...settings, timeZone: e.target.value })
                    }
                    className="mt-1.5 w-full rounded-lg border border-[#E2E8F0] bg-white px-3.5 py-2.5 text-[13px] font-medium text-[#0F2942] focus:border-[#3B5BDB] focus:outline-none"
                  >
                    <option value="(GMT + 5:30) India Standard Time">
                      (GMT + 5:30) India Standard Time
                    </option>
                    <option value="(GMT - 5:00) Eastern Time (US & Canada)">
                      (GMT - 5:00) Eastern Time (US &amp; Canada)
                    </option>
                    <option value="(GMT - 8:00) Pacific Time (US & Canada)">
                      (GMT - 8:00) Pacific Time (US &amp; Canada)
                    </option>
                    <option value="(GMT + 0:00) UTC">
                      (GMT + 0:00) UTC
                    </option>
                    <option value="(GMT + 1:00) Central European Time">
                      (GMT + 1:00) Central European Time
                    </option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#334155]">
                    Default Language
                  </label>
                  <select
                    value={settings.defaultLanguage}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        defaultLanguage: e.target.value,
                      })
                    }
                    className="mt-1.5 w-full rounded-lg border border-[#E2E8F0] bg-white px-3.5 py-2.5 text-[13px] font-medium text-[#0F2942] focus:border-[#3B5BDB] focus:outline-none"
                  >
                    <option value="English (US)">English (US)</option>
                    <option value="English (UK)">English (UK)</option>
                    <option value="Hindi">Hindi</option>
                    <option value="Tamil">Tamil</option>
                    <option value="Spanish">Spanish</option>
                    <option value="French">French</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#334155]">
                    Date Format
                  </label>
                  <select
                    value={settings.dateFormat}
                    onChange={(e) =>
                      setSettings({ ...settings, dateFormat: e.target.value })
                    }
                    className="mt-1.5 w-full rounded-lg border border-[#E2E8F0] bg-white px-3.5 py-2.5 text-[13px] font-medium text-[#0F2942] focus:border-[#3B5BDB] focus:outline-none"
                  >
                    <option value="DD - MM - YYYY">DD - MM - YYYY</option>
                    <option value="MM / DD / YYYY">MM / DD / YYYY</option>
                    <option value="YYYY - MM - DD">YYYY - MM - DD</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#334155]">
                    Currency
                  </label>
                  <select
                    value={settings.currency}
                    onChange={(e) =>
                      setSettings({ ...settings, currency: e.target.value })
                    }
                    className="mt-1.5 w-full rounded-lg border border-[#E2E8F0] bg-white px-3.5 py-2.5 text-[13px] font-medium text-[#0F2942] focus:border-[#3B5BDB] focus:outline-none"
                  >
                    <option value="USD - U. S. Dollar">
                      USD - U. S. Dollar
                    </option>
                    <option value="INR - Indian Rupee">
                      INR - Indian Rupee
                    </option>
                    <option value="EUR - Euro">EUR - Euro</option>
                    <option value="GBP - British Pound">
                      GBP - British Pound
                    </option>
                  </select>
                </div>
              </div>

              <div className="max-w-[340px]">
                <label className="block text-xs font-semibold text-[#334155]">
                  Default Interview Duration
                </label>
                <select
                  value={settings.defaultInterviewDuration}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      defaultInterviewDuration: e.target.value,
                    })
                  }
                  className="mt-1.5 w-full rounded-lg border border-[#E2E8F0] bg-white px-3.5 py-2.5 text-[13px] font-medium text-[#0F2942] focus:border-[#3B5BDB] focus:outline-none"
                >
                  <option value="15 Minutes">15 Minutes</option>
                  <option value="30 Minutes">30 Minutes</option>
                  <option value="45 Minutes">45 Minutes</option>
                  <option value="60 Minutes">60 Minutes</option>
                  <option value="90 Minutes">90 Minutes</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#334155]">
                  Default Hiring Pipeline
                </label>
                <div className="mt-1.5 rounded-xl border border-[#E2E8F0] bg-white p-3">
                  <select
                    value={settings.defaultHiringPipeline}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        defaultHiringPipeline: e.target.value,
                      })
                    }
                    className="w-full bg-transparent text-[13.5px] font-semibold text-[#0F2942] focus:outline-none"
                  >
                    {PIPELINE_OPTIONS.map((p) => (
                      <option key={p.name} value={p.name}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                  <div className="mt-1 text-xs text-[#64748B]">
                    {selectedPipelineMeta.preview}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <span className="text-[13.5px] font-semibold text-[#0F2942]">
                  Auto-archive inactive jobs
                </span>
                <ToggleSwitch
                  checked={settings.autoArchiveInactiveJobs}
                  onChange={(val) =>
                    setSettings({ ...settings, autoArchiveInactiveJobs: val })
                  }
                  label="Auto-archive inactive jobs"
                />
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  className="rounded-lg bg-[#10B981] px-5 py-2.5 text-xs font-bold text-white shadow-xs hover:bg-[#059669]"
                >
                  Save Changes
                </button>
              </div>
            </form>
          )}

          {/* TAB 2: COMPANY PROFILE */}
          {activeTab === "company" && (
            <form onSubmit={handleSave} className="space-y-5">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-[18px] font-bold text-[#0F2942]">
                    Company Profile
                  </h2>
                  <p className="mt-0.5 text-xs text-[#64748B]">
                    Displayed on job postings, career site, and offer letters.
                  </p>
                </div>
                <span className="rounded-full bg-[#E6F4F1] px-3 py-1 text-xs font-semibold text-[#0D7A6F]">
                  Professional workspace
                </span>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-[#334155]">
                    Workspace / Company Name
                  </label>
                  <input
                    type="text"
                    value={settings.workspaceName}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        workspaceName: e.target.value,
                      })
                    }
                    className="mt-1.5 w-full rounded-lg border border-[#E2E8F0] px-3.5 py-2 text-[13px] text-[#0F2942] focus:border-[#3B5BDB] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#334155]">
                    Industry
                  </label>
                  <input
                    type="text"
                    value={settings.industry}
                    onChange={(e) =>
                      setSettings({ ...settings, industry: e.target.value })
                    }
                    className="mt-1.5 w-full rounded-lg border border-[#E2E8F0] px-3.5 py-2 text-[13px] text-[#0F2942] focus:border-[#3B5BDB] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#334155]">
                    Company Website
                  </label>
                  <input
                    type="url"
                    value={settings.companyWebsite}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        companyWebsite: e.target.value,
                      })
                    }
                    className="mt-1.5 w-full rounded-lg border border-[#E2E8F0] px-3.5 py-2 text-[13px] text-[#0F2942] focus:border-[#3B5BDB] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#334155]">
                    Careers Site URL
                  </label>
                  <input
                    type="url"
                    value={settings.careersUrl}
                    onChange={(e) =>
                      setSettings({ ...settings, careersUrl: e.target.value })
                    }
                    className="mt-1.5 w-full rounded-lg border border-[#E2E8F0] px-3.5 py-2 text-[13px] text-[#0F2942] focus:border-[#3B5BDB] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#334155]">
                    Offer Letter Signatory Name
                  </label>
                  <input
                    type="text"
                    value={settings.offerSignatoryName}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        offerSignatoryName: e.target.value,
                      })
                    }
                    className="mt-1.5 w-full rounded-lg border border-[#E2E8F0] px-3.5 py-2 text-[13px] text-[#0F2942] focus:border-[#3B5BDB] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#334155]">
                    Signatory Title
                  </label>
                  <input
                    type="text"
                    value={settings.offerSignatoryTitle}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        offerSignatoryTitle: e.target.value,
                      })
                    }
                    className="mt-1.5 w-full rounded-lg border border-[#E2E8F0] px-3.5 py-2 text-[13px] text-[#0F2942] focus:border-[#3B5BDB] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#334155]">
                  Office Locations
                </label>
                <input
                  type="text"
                  value={settings.hqLocation}
                  onChange={(e) =>
                    setSettings({ ...settings, hqLocation: e.target.value })
                  }
                  className="mt-1.5 w-full rounded-lg border border-[#E2E8F0] px-3.5 py-2 text-[13px] text-[#0F2942] focus:border-[#3B5BDB] focus:outline-none"
                />
              </div>

              <button
                type="submit"
                className="rounded-lg bg-[#10B981] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#059669]"
              >
                Save Changes
              </button>
            </form>
          )}

          {/* TAB 3: USER & ROLES */}
          {activeTab === "users" && (
            <div className="space-y-5">
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <div>
                  <h2 className="text-[18px] font-bold text-[#0F2942]">
                    User &amp; Roles
                  </h2>
                  <p className="mt-0.5 text-xs text-[#64748B]">
                    Manage permissions for recruiters, hiring managers, and
                    interviewers.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setInviteOpen((v) => !v)}
                  className="inline-flex items-center gap-1.5 self-start rounded-lg bg-[#3B5BDB] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#2F4BC4]"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Invite member
                </button>
              </div>

              {inviteOpen && (
                <div className="grid grid-cols-1 gap-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 sm:grid-cols-4">
                  <input
                    type="text"
                    value={inviteName}
                    onChange={(e) => setInviteName(e.target.value)}
                    placeholder="Full name"
                    className="rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-xs text-[#0F2942] focus:outline-none"
                  />
                  <input
                    type="email"
                    value={inviteEmail}
                    onChange={(e) => setInviteEmail(e.target.value)}
                    placeholder="Email address"
                    className="rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-xs text-[#0F2942] focus:outline-none"
                  />
                  <select
                    value={inviteRole}
                    onChange={(e) =>
                      setInviteRole(e.target.value as TeamMember["role"])
                    }
                    className="rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-xs text-[#0F2942] focus:outline-none"
                  >
                    <option value="Recruiter">Recruiter</option>
                    <option value="Hiring Manager">Hiring Manager</option>
                    <option value="Interviewer">Interviewer</option>
                    <option value="Admin">Admin</option>
                  </select>
                  <button
                    type="button"
                    onClick={handleInviteMember}
                    className="rounded-lg bg-[#10B981] px-4 py-2 text-xs font-bold text-white hover:bg-[#059669]"
                  >
                    Send Invite
                  </button>
                </div>
              )}

              <div className="divide-y divide-[#F1F5F9] rounded-xl border border-[#E2E8F0]">
                {settings.teamMembers.map((member) => (
                  <div
                    key={member.id}
                    className="flex flex-col justify-between gap-3 px-4 py-3 sm:flex-row sm:items-center"
                  >
                    <div>
                      <div className="text-sm font-bold text-[#0F2942]">
                        {member.name}
                      </div>
                      <div className="text-xs text-[#64748B]">
                        {member.email}
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <select
                        value={member.role}
                        onChange={(e) => {
                          const next = {
                            ...settings,
                            teamMembers: settings.teamMembers.map((m) =>
                              m.id === member.id
                                ? {
                                    ...m,
                                    role: e.target.value as TeamMember["role"],
                                  }
                                : m
                            ),
                          };
                          persistSettings(
                            next,
                            `Updated ${member.name}'s role.`
                          );
                        }}
                        className="rounded-lg border border-[#E2E8F0] bg-white px-2.5 py-1.5 text-xs font-medium text-[#0F2942] focus:outline-none"
                      >
                        <option value="Admin">Admin</option>
                        <option value="Recruiter">Recruiter</option>
                        <option value="Hiring Manager">Hiring Manager</option>
                        <option value="Interviewer">Interviewer</option>
                      </select>
                      <ToggleSwitch
                        checked={member.active}
                        onChange={(val) => {
                          const next = {
                            ...settings,
                            teamMembers: settings.teamMembers.map((m) =>
                              m.id === member.id ? { ...m, active: val } : m
                            ),
                          };
                          persistSettings(
                            next,
                            `${member.name} ${val ? "activated" : "paused"}.`
                          );
                        }}
                        label={`Toggle access for ${member.name}`}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 4: HIRING WORKFLOW */}
          {activeTab === "workflow" && (
            <form onSubmit={handleSave} className="space-y-5">
              <div>
                <h2 className="text-[18px] font-bold text-[#0F2942]">
                  Hiring Workflow
                </h2>
                <p className="mt-0.5 text-xs text-[#64748B]">
                  Configure ATS pipeline stages, target turnaround SLAs, and
                  offer guardrails.
                </p>
              </div>

              <div className="space-y-2.5">
                {settings.pipelineStages.map((stage, idx) => (
                  <div
                    key={stage.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E2E8F0] px-4 py-3"
                  >
                    <div className="flex items-center gap-3">
                      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#EFF6FF] text-xs font-bold text-[#3B5BDB]">
                        {idx + 1}
                      </span>
                      <span className="text-sm font-semibold text-[#0F2942]">
                        {stage.name}
                      </span>
                    </div>
                    <div className="flex items-center gap-3">
                      <label className="flex items-center gap-1.5 text-xs text-[#64748B]">
                        SLA:
                        <input
                          type="number"
                          min={1}
                          max={30}
                          value={stage.slaDays}
                          onChange={(e) =>
                            setSettings({
                              ...settings,
                              pipelineStages: settings.pipelineStages.map((s) =>
                                s.id === stage.id
                                  ? { ...s, slaDays: Number(e.target.value) || 1 }
                                  : s
                              ),
                            })
                          }
                          className="w-14 rounded-md border border-[#E2E8F0] px-2 py-1 text-center text-xs font-semibold text-[#0F2942]"
                        />
                        days
                      </label>
                      <ToggleSwitch
                        checked={stage.enabled}
                        onChange={(val) =>
                          setSettings({
                            ...settings,
                            pipelineStages: settings.pipelineStages.map((s) =>
                              s.id === stage.id ? { ...s, enabled: val } : s
                            ),
                          })
                        }
                        label={`Enable ${stage.name}`}
                      />
                      {settings.pipelineStages.length > 2 && (
                        <button
                          type="button"
                          onClick={() =>
                            setSettings({
                              ...settings,
                              pipelineStages: settings.pipelineStages.filter(
                                (s) => s.id !== stage.id
                              ),
                            })
                          }
                          aria-label={`Remove ${stage.name}`}
                          className="text-[#94A3B8] hover:text-[#EF4444]"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex gap-2">
                <input
                  type="text"
                  value={newStageName}
                  onChange={(e) => setNewStageName(e.target.value)}
                  placeholder="Add custom stage (e.g. Case Study)"
                  className="flex-1 rounded-lg border border-[#E2E8F0] px-3 py-2 text-xs text-[#0F2942] focus:border-[#3B5BDB] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (!newStageName.trim()) return;
                    setSettings({
                      ...settings,
                      pipelineStages: [
                        ...settings.pipelineStages,
                        {
                          id: `st-${Date.now()}`,
                          name: newStageName.trim(),
                          slaDays: 3,
                          enabled: true,
                        },
                      ],
                    });
                    setNewStageName("");
                  }}
                  className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-4 py-2 text-xs font-semibold text-[#0F2942] hover:bg-[#F1F5F9]"
                >
                  + Add Stage
                </button>
              </div>

              <div className="grid grid-cols-1 gap-4 rounded-xl bg-[#F8FAFC] p-4 sm:grid-cols-2">
                <div>
                  <div className="flex items-center justify-between text-xs font-semibold text-[#0F2942]">
                    <span>AI Match Auto-Shortlist Threshold</span>
                    <span className="text-[#3B5BDB]">
                      {settings.autoShortlistThreshold}%+
                    </span>
                  </div>
                  <input
                    type="range"
                    min={60}
                    max={95}
                    step={5}
                    value={settings.autoShortlistThreshold}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        autoShortlistThreshold: Number(e.target.value),
                      })
                    }
                    className="mt-2 w-full accent-[#3B5BDB]"
                  />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-xs font-semibold text-[#0F2942]">
                      Require Scorecard Before Offer
                    </div>
                    <div className="text-[11px] text-[#64748B]">
                      Prevents generating offers without logged feedback.
                    </div>
                  </div>
                  <ToggleSwitch
                    checked={settings.requireScorecardBeforeOffer}
                    onChange={(val) =>
                      setSettings({
                        ...settings,
                        requireScorecardBeforeOffer: val,
                      })
                    }
                    label="Require Scorecard Before Offer"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="rounded-lg bg-[#10B981] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#059669]"
              >
                Save Changes
              </button>
            </form>
          )}

          {/* TAB 5: NOTIFICATIONS */}
          {activeTab === "notifications" && (
            <form onSubmit={handleSave} className="space-y-5">
              <div>
                <h2 className="text-[18px] font-bold text-[#0F2942]">
                  Notifications
                </h2>
                <p className="mt-0.5 text-xs text-[#64748B]">
                  Keep the recruiting team synced without alert fatigue.
                </p>
              </div>

              <div className="divide-y divide-[#F1F5F9] rounded-xl border border-[#E2E8F0]">
                {[
                  {
                    key: "notifyHighMatch" as const,
                    title: "High-match applicant alerts",
                    desc: "Notify recruiters when an applicant scores 85%+ AI match.",
                  },
                  {
                    key: "notifyFeedbackOverdue" as const,
                    title: "Interview scorecard reminders",
                    desc: "Remind interviewers if feedback is pending 24h after session.",
                  },
                  {
                    key: "notifyOfferApproval" as const,
                    title: "Offer approval requests",
                    desc: "Ping hiring managers when an offer draft needs sign-off.",
                  },
                  {
                    key: "notifyOfferResponse" as const,
                    title: "Candidate offer status updates",
                    desc: "Instant alert when a candidate views, accepts, or negotiates.",
                  },
                  {
                    key: "notifyDocReminders" as const,
                    title: "Onboarding document alerts",
                    desc: "Alert HR ops when onboarding files are uploaded or overdue.",
                  },
                ].map((item) => (
                  <div
                    key={item.key}
                    className="flex items-center justify-between gap-4 px-4 py-3.5"
                  >
                    <div>
                      <div className="text-sm font-semibold text-[#0F2942]">
                        {item.title}
                      </div>
                      <div className="text-xs text-[#64748B]">{item.desc}</div>
                    </div>
                    <ToggleSwitch
                      checked={settings[item.key]}
                      onChange={(val) =>
                        setSettings({ ...settings, [item.key]: val })
                      }
                      label={item.title}
                    />
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-[#334155]">
                    Team Digest Schedule
                  </label>
                  <select
                    value={settings.digestFrequency}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        digestFrequency: e.target.value,
                      })
                    }
                    className="mt-1.5 w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-xs font-medium text-[#0F2942]"
                  >
                    <option value="Daily at 9:00 AM">Daily at 9:00 AM</option>
                    <option value="Twice Daily (9 AM & 4 PM)">
                      Twice Daily (9 AM &amp; 4 PM)
                    </option>
                    <option value="Weekly Monday Summary">
                      Weekly Monday Summary
                    </option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#334155]">
                    Default Slack Notification Channel
                  </label>
                  <input
                    type="text"
                    value={settings.slackChannel}
                    onChange={(e) =>
                      setSettings({ ...settings, slackChannel: e.target.value })
                    }
                    className="mt-1.5 w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-xs text-[#0F2942]"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="rounded-lg bg-[#10B981] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#059669]"
              >
                Save Changes
              </button>
            </form>
          )}

          {/* TAB 6: INTEGRATIONS */}
          {activeTab === "integrations" && (
            <div className="space-y-5">
              <div>
                <h2 className="text-[18px] font-bold text-[#0F2942]">
                  Integrations
                </h2>
                <p className="mt-0.5 text-xs text-[#64748B]">
                  Connect calendars, video interviewing, Slack, and e-signature
                  tools.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {settings.integrations.map((item) => (
                  <div
                    key={item.id}
                    className="flex flex-col justify-between rounded-xl border border-[#E2E8F0] p-4"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-bold text-[#0F2942]">
                          {item.name}
                        </span>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[10.5px] font-semibold ${
                            item.connected
                              ? "bg-[#ECFDF5] text-[#0D7A6F]"
                              : "bg-[#F1F5F9] text-[#64748B]"
                          }`}
                        >
                          {item.connected ? "Connected" : "Not connected"}
                        </span>
                      </div>
                      <div className="mt-0.5 text-[11px] font-medium text-[#3B5BDB]">
                        {item.category}
                      </div>
                      <p className="mt-2 text-xs text-[#64748B]">
                        {item.description}
                      </p>
                    </div>

                    <div className="mt-4">
                      <button
                        type="button"
                        onClick={() => {
                          const next = {
                            ...settings,
                            integrations: settings.integrations.map((ig) =>
                              ig.id === item.id
                                ? { ...ig, connected: !ig.connected }
                                : ig
                            ),
                          };
                          persistSettings(
                            next,
                            `${item.name} ${!item.connected ? "connected" : "disconnected"}.`
                          );
                        }}
                        className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                          item.connected
                            ? "border border-[#E2E8F0] bg-white text-[#475569] hover:bg-[#F8FAFC]"
                            : "bg-[#3B5BDB] text-white hover:bg-[#2F4BC4]"
                        }`}
                      >
                        {item.connected ? "Disconnect" : "Connect"}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 7: EMAIL TEMPLATES */}
          {activeTab === "templates" && activeTemplate && (
            <form onSubmit={handleSave} className="space-y-5">
              <div>
                <h2 className="text-[18px] font-bold text-[#0F2942]">
                  Email Templates
                </h2>
                <p className="mt-0.5 text-xs text-[#64748B]">
                  Standardize candidate outreach for interviews, offers, and
                  onboarding reminders.
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                {settings.templates.map((tpl) => (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => setSelectedTemplateId(tpl.id)}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                      tpl.id === activeTemplate.id
                        ? "border-[#3B5BDB] bg-[#EFF6FF] text-[#3B5BDB]"
                        : "border-[#E2E8F0] bg-white text-[#475569] hover:bg-[#F8FAFC]"
                    }`}
                  >
                    {tpl.name}
                  </button>
                ))}
              </div>

              <div className="space-y-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
                <div>
                  <label className="block text-xs font-semibold text-[#334155]">
                    Subject Line
                  </label>
                  <input
                    type="text"
                    value={activeTemplate.subject}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        templates: settings.templates.map((t) =>
                          t.id === activeTemplate.id
                            ? { ...t, subject: e.target.value }
                            : t
                        ),
                      })
                    }
                    className="mt-1.5 w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-xs font-medium text-[#0F2942] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#334155]">
                    Email Body
                  </label>
                  <textarea
                    rows={6}
                    value={activeTemplate.body}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        templates: settings.templates.map((t) =>
                          t.id === activeTemplate.id
                            ? { ...t, body: e.target.value }
                            : t
                        ),
                      })
                    }
                    className="mt-1.5 w-full rounded-lg border border-[#E2E8F0] bg-white p-3 text-xs leading-relaxed text-[#0F2942] focus:outline-none"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-[#64748B]">
                  <span>Insert variable:</span>
                  {[
                    "{{candidate_name}}",
                    "{{job_title}}",
                    "{{company_name}}",
                    "{{interview_date}}",
                  ].map((token) => (
                    <button
                      key={token}
                      type="button"
                      onClick={() =>
                        setSettings({
                          ...settings,
                          templates: settings.templates.map((t) =>
                            t.id === activeTemplate.id
                              ? { ...t, body: `${t.body} ${token}` }
                              : t
                          ),
                        })
                      }
                      className="rounded-md border border-[#E2E8F0] bg-white px-2 py-0.5 font-mono text-[11px] text-[#3B5BDB] hover:bg-[#EFF6FF]"
                    >
                      {token}
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="submit"
                className="rounded-lg bg-[#10B981] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#059669]"
              >
                Save Changes
              </button>
            </form>
          )}

          {/* TAB 8: SECURITY */}
          {activeTab === "security" && (
            <form onSubmit={handleSave} className="space-y-5">
              <div>
                <h2 className="text-[18px] font-bold text-[#0F2942]">
                  Security
                </h2>
                <p className="mt-0.5 text-xs text-[#64748B]">
                  Protect candidate PII, compensation records, and HR workspace
                  sessions.
                </p>
              </div>

              <div className="divide-y divide-[#F1F5F9] rounded-xl border border-[#E2E8F0]">
                <div className="flex items-center justify-between gap-4 px-4 py-3.5">
                  <div>
                    <div className="text-sm font-semibold text-[#0F2942]">
                      Enforce 2FA for HR team
                    </div>
                    <div className="text-xs text-[#64748B]">
                      Require authenticator verification on new devices.
                    </div>
                  </div>
                  <ToggleSwitch
                    checked={settings.enforce2FA}
                    onChange={(val) =>
                      setSettings({ ...settings, enforce2FA: val })
                    }
                    label="Enforce 2FA"
                  />
                </div>
                <div className="flex items-center justify-between gap-4 px-4 py-3.5">
                  <div>
                    <div className="text-sm font-semibold text-[#0F2942]">
                      Google Workspace SSO
                    </div>
                    <div className="text-xs text-[#64748B]">
                      Allow verified @acmetalent.com team login via SSO.
                    </div>
                  </div>
                  <ToggleSwitch
                    checked={settings.allowGoogleSso}
                    onChange={(val) =>
                      setSettings({ ...settings, allowGoogleSso: val })
                    }
                    label="Google Workspace SSO"
                  />
                </div>
                <div className="flex items-center justify-between gap-4 px-4 py-3.5">
                  <div>
                    <div className="text-sm font-semibold text-[#0F2942]">
                      Mask candidate phone &amp; expected salary in shared links
                    </div>
                    <div className="text-xs text-[#64748B]">
                      Redacts sensitive fields when sharing profiles externally.
                    </div>
                  </div>
                  <ToggleSwitch
                    checked={settings.maskSensitiveFields}
                    onChange={(val) =>
                      setSettings({ ...settings, maskSensitiveFields: val })
                    }
                    label="Mask sensitive fields"
                  />
                </div>
              </div>

              <div className="max-w-[260px]">
                <label className="block text-xs font-semibold text-[#334155]">
                  Auto Sign-Out Session Timeout
                </label>
                <select
                  value={settings.sessionTimeout}
                  onChange={(e) =>
                    setSettings({ ...settings, sessionTimeout: e.target.value })
                  }
                  className="mt-1.5 w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-xs font-medium text-[#0F2942]"
                >
                  <option value="30 minutes">30 minutes</option>
                  <option value="2 hours">2 hours</option>
                  <option value="8 hours">8 hours</option>
                  <option value="24 hours">24 hours</option>
                </select>
              </div>

              <button
                type="submit"
                className="rounded-lg bg-[#10B981] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#059669]"
              >
                Save Changes
              </button>
            </form>
          )}

          {/* TAB 9: BILLING & SUBSCRIPTION */}
          {activeTab === "billing" && (
            <div className="space-y-5">
              <div>
                <h2 className="text-[18px] font-bold text-[#0F2942]">
                  Billing &amp; Subscription
                </h2>
                <p className="mt-0.5 text-xs text-[#64748B]">
                  Manage your HR workspace plan, recruiter seats, and video
                  interview credits.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-[#64748B]">
                      CURRENT PLAN
                    </span>
                    <span className="rounded-full bg-[#E6F4F1] px-2.5 py-0.5 text-[11px] font-bold text-[#0D7A6F]">
                      Active
                    </span>
                  </div>
                  <div className="mt-1.5 text-lg font-bold text-[#0F2942]">
                    Professional Workspace
                  </div>
                  <div className="mt-1 text-xs text-[#64748B]">
                    $149 / month · Billed monthly · Renews Jul 01, 2026
                  </div>
                  <div className="mt-3 text-xs font-medium text-[#0F2942]">
                    Team seats: {settings.teamMembers.length} /{" "}
                    {settings.seatLimit} used
                  </div>
                  <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-[#E2E8F0]">
                    <div
                      style={{
                        width: `${Math.min(
                          100,
                          (settings.teamMembers.length / settings.seatLimit) *
                            100
                        )}%`,
                      }}
                      className="h-full rounded-full bg-[#3B5BDB]"
                    />
                  </div>
                </div>

                <div className="flex flex-col justify-between rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
                  <div>
                    <div className="text-xs font-semibold text-[#64748B]">
                      VIDEO INTERVIEW CREDITS
                    </div>
                    <div className="mt-1.5 text-2xl font-bold text-[#0F2942]">
                      {settings.videoCredits} Credits Available
                    </div>
                    <div className="mt-1 text-xs text-[#64748B]">
                      Used for Live &amp; Recorded video interviews.
                    </div>
                  </div>
                  <div className="mt-4 flex gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        persistSettings(
                          {
                            ...settings,
                            videoCredits: settings.videoCredits + 5,
                          },
                          "Added +5 video interview credits."
                        )
                      }
                      className="rounded-lg bg-[#3B5BDB] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#2F4BC4]"
                    >
                      + Buy 5 Credits
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        persistSettings(
                          { ...settings, seatLimit: settings.seatLimit + 5 },
                          "Seat limit increased by +5."
                        )
                      }
                      className="rounded-lg border border-[#E2E8F0] bg-white px-3.5 py-2 text-xs font-semibold text-[#0F2942] hover:bg-[#F8FAFC]"
                    >
                      + Add 5 Seats
                    </button>
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-[#E2E8F0]">
                <div className="border-b border-[#E2E8F0] bg-[#F8FAFC] px-4 py-2.5 text-xs font-bold text-[#0F2942]">
                  Recent Invoices
                </div>
                <div className="divide-y divide-[#F1F5F9] text-xs">
                  {[
                    {
                      id: "INV-2026-06",
                      date: "Jun 01, 2026",
                      amount: "$149.00",
                      status: "Paid",
                    },
                    {
                      id: "INV-2026-05",
                      date: "May 01, 2026",
                      amount: "$149.00",
                      status: "Paid",
                    },
                  ].map((inv) => (
                    <div
                      key={inv.id}
                      className="flex items-center justify-between px-4 py-3"
                    >
                      <span className="font-semibold text-[#0F2942]">
                        {inv.id}
                      </span>
                      <span className="text-[#64748B]">{inv.date}</span>
                      <span className="font-semibold text-[#0F2942]">
                        {inv.amount}
                      </span>
                      <span className="rounded-full bg-[#ECFDF5] px-2.5 py-0.5 font-semibold text-[#0D7A6F]">
                        {inv.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </HrShell>
  );
}
