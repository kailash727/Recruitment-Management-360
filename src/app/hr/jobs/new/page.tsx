"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Building2,
  Calculator,
  Check,
  ChevronDown,
  Contact2,
  FileText,
  Info,
  Lock,
  Paperclip,
  Plus,
  Search,
  Sparkles,
  Upload,
  X,
} from "lucide-react";
import { HrShell } from "@/components/hr/HrShell";
import { Modal } from "@/components/Modal";
import { RichTextEditor } from "@/components/hr/job-posting/RichTextEditor";
import { ManageTemplatesModal } from "@/components/hr/job-posting/ManageTemplatesModal";
import {
  ACCOUNT_MANAGER_OPTIONS,
  CLIENT_DIRECTORY,
  COUNTRY_OPTIONS,
  HIRING_PIPELINE_OPTIONS,
  INDUSTRY_OPTIONS,
  JOB_OPENING_STATUS_OPTIONS,
  JOB_TYPE_OPTIONS,
  RECRUITER_OPTIONS,
  SALARY_RANGE_OPTIONS,
  SKILL_SUGGESTIONS,
  WORK_EXPERIENCE_OPTIONS,
  generateJobAssistContent,
  type ClientDirectoryItem,
} from "@/data/jobPostingData";
import {
  useCreateHrJob,
  useJobPageLayout,
  useJobTemplates,
  useSaveJobTemplates,
} from "@/hooks/useRecruitmentQueries";
import type {
  HrJob,
  JobAttachmentMeta,
  JobHiringStatus,
  JobLayoutField,
  JobPublishTarget,
  JobTemplate,
} from "@/types/recruitment";

const DRAFT_SESSION_KEY = "rm360_job_create_draft_v1";

interface JobFormState {
  templateId: string;
  templateName: string;
  postingTitle: string;
  clientName: string;
  contactName: string;
  accountManager: string;
  assignedRecruiters: string[];
  dateOpened: string;
  targetDate: string;
  jobType: string;
  jobOpeningStatus: JobHiringStatus;
  workExperience: string;
  industry: string;
  requiredSkills: string[];
  salaryRange: string;
  hiringPipeline: string;
  isRemote: boolean;
  city: string;
  province: string;
  country: string;
  postalCode: string;
  revenuePerPosition: string;
  numberOfPositions: string;
  jobDescription: string;
  requirements: string;
  benefits: string;
  jobSummaryAttachment: JobAttachmentMeta | null;
  otherAttachments: JobAttachmentMeta[];
  customFieldValues: Record<string, string | boolean>;
}

const INITIAL_FORM_STATE: JobFormState = {
  templateId: "",
  templateName: "",
  postingTitle: "",
  clientName: "",
  contactName: "",
  accountManager: "Kailash N",
  assignedRecruiters: ["Alex Morgan"],
  dateOpened: "2026-12-16",
  targetDate: "",
  jobType: "Full time",
  jobOpeningStatus: "In-progress",
  workExperience: "None",
  industry: "None",
  requiredSkills: [],
  salaryRange: "None",
  hiringPipeline: "Standard Pipeline",
  isRemote: false,
  city: "",
  province: "",
  country: "-None-",
  postalCode: "",
  revenuePerPosition: "",
  numberOfPositions: "1",
  jobDescription: "",
  requirements: "",
  benefits: "",
  jobSummaryAttachment: null,
  otherAttachments: [],
  customFieldValues: {},
};

function stripTags(html: string): string {
  return html.replace(/<[^>]*>/g, "").trim();
}

export default function CreateJobOpeningPage() {
  const router = useRouter();
  const createHrJob = useCreateHrJob();
  const { data: templates = [] } = useJobTemplates();
  const saveTemplates = useSaveJobTemplates();
  const { data: pageLayout } = useJobPageLayout();

  const [form, setForm] = useState<JobFormState>(INITIAL_FORM_STATE);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Dropdowns & popovers
  const [templateMenuOpen, setTemplateMenuOpen] = useState(false);
  const [templateSearch, setTemplateSearch] = useState("");
  const [manageTemplatesOpen, setManageTemplatesOpen] = useState(false);

  const [publishMenuOpen, setPublishMenuOpen] = useState(false);
  const [saveMenuOpen, setSaveMenuOpen] = useState(false);

  // Lookup & preview modals
  const [lookupModal, setLookupModal] = useState<"client" | "contact" | null>(
    null
  );
  const [lookupQuery, setLookupQuery] = useState("");
  const [previewOpen, setPreviewOpen] = useState(false);
  const [showRawValues, setShowRawValues] = useState(false);
  const [calcOpen, setCalcOpen] = useState(false);

  // Skill & recruiter input state
  const [skillInput, setSkillInput] = useState("");
  const [recruiterDropdownOpen, setRecruiterDropdownOpen] = useState(false);

  // Toast / status feedback
  const [bannerMsg, setBannerMsg] = useState<string | null>(null);

  const templateRef = useRef<HTMLDivElement>(null);
  const publishRef = useRef<HTMLDivElement>(null);
  const saveRef = useRef<HTMLDivElement>(null);

  // Restore draft if returning from Edit Page Layout
  useEffect(() => {
    try {
      const saved = sessionStorage.getItem(DRAFT_SESSION_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as Partial<JobFormState>;
        setForm((prev) => ({ ...prev, ...parsed }));
      }
    } catch {
      // Ignore sessionStorage errors
    }
  }, []);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (templateRef.current && !templateRef.current.contains(target)) {
        setTemplateMenuOpen(false);
      }
      if (publishRef.current && !publishRef.current.contains(target)) {
        setPublishMenuOpen(false);
      }
      if (saveRef.current && !saveRef.current.contains(target)) {
        setSaveMenuOpen(false);
      }
    };
    window.addEventListener("mousedown", handleOutside);
    return () => window.removeEventListener("mousedown", handleOutside);
  }, []);

  const updateField = <K extends keyof JobFormState>(
    key: K,
    val: JobFormState[K]
  ) => {
    setForm((prev) => ({ ...prev, [key]: val }));
    if (errors[key]) {
      setErrors((prev) => {
        const copy = { ...prev };
        delete copy[key];
        return copy;
      });
    }
  };

  const applyTemplate = (tpl: JobTemplate) => {
    setForm((prev) => ({
      ...prev,
      templateId: tpl.id,
      templateName: tpl.name,
      postingTitle: tpl.postingTitle,
      industry: tpl.industry,
      jobType: tpl.jobType,
      workExperience: tpl.workExperience,
      salaryRange: tpl.salaryRange,
      requiredSkills: tpl.requiredSkills,
      jobDescription: `<p>${tpl.summary}</p><p><strong>Key Responsibilities:</strong> ${tpl.responsibilities}</p>`,
      requirements: `<p>${tpl.requirements}</p>`,
      benefits: `<p>${tpl.benefits}</p>`,
    }));
    setTemplateMenuOpen(false);
    setBannerMsg(`Applied template "${tpl.name}".`);
  };

  const clearTemplate = () => {
    setForm((prev) => ({
      ...prev,
      templateId: "",
      templateName: "",
    }));
    setTemplateMenuOpen(false);
  };

  const selectClient = (client: ClientDirectoryItem) => {
    setForm((prev) => ({
      ...prev,
      clientName: client.name,
      contactName: prev.contactName || client.contactName,
      industry: prev.industry === "None" ? client.industry : prev.industry,
    }));
    setErrors((prev) => {
      const copy = { ...prev };
      delete copy.clientName;
      delete copy.industry;
      return copy;
    });
    setLookupModal(null);
    setLookupQuery("");
  };

  const handleUseClientAddress = () => {
    const match =
      CLIENT_DIRECTORY.find(
        (c) => c.name.toLowerCase() === form.clientName.trim().toLowerCase()
      ) ?? CLIENT_DIRECTORY[0];
    setForm((prev) => ({
      ...prev,
      clientName: prev.clientName || match.name,
      city: match.city,
      province: match.province,
      country: match.country,
      postalCode: match.postalCode,
    }));
    setBannerMsg(`Loaded address from ${match.name}.`);
  };

  const handleAiAssist = () => {
    const generated = generateJobAssistContent({
      postingTitle: form.postingTitle,
      clientName: form.clientName,
      industry: form.industry,
      jobType: form.jobType,
      workExperience: form.workExperience,
      skills: form.requiredSkills,
    });
    setForm((prev) => ({
      ...prev,
      jobDescription: `<p>${generated.summary}</p>`,
      requirements: generated.requirements
        .split("\n")
        .map((line) => `<p>${line}</p>`)
        .join(""),
      benefits: generated.benefits
        .split("\n")
        .map((line) => `<p>${line}</p>`)
        .join(""),
    }));
    setBannerMsg("AI Assist drafted Job Description, Requirements, and Benefits.");
  };

  const expectedRevenue = useMemo(() => {
    const rev = Number(form.revenuePerPosition) || 0;
    const pos = Math.max(1, Number(form.numberOfPositions) || 1);
    return rev * pos;
  }, [form.revenuePerPosition, form.numberOfPositions]);

  const totalDescChars = useMemo(() => {
    return (
      stripTags(form.jobDescription).length +
      stripTags(form.requirements).length +
      stripTags(form.benefits).length
    );
  }, [form.jobDescription, form.requirements, form.benefits]);

  const descOverLimit = totalDescChars > 32000;

  const isFieldVisible = (key: string) => {
    if (!pageLayout) return true;
    for (const sec of pageLayout.sections) {
      const found = sec.fields.find((f) => f.key === key);
      if (found) return found.visible;
    }
    return true;
  };

  const handleOpenEditLayout = () => {
    try {
      sessionStorage.setItem(DRAFT_SESSION_KEY, JSON.stringify(form));
    } catch {
      // Ignore storage errors
    }
    router.push("/hr/jobs/layout");
  };

  const validateForSubmit = (isDraft: boolean) => {
    const nextErrors: Record<string, string> = {};
    if (!form.postingTitle.trim()) {
      nextErrors.postingTitle = "Posting Title is required.";
    }
    if (!isDraft) {
      if (!form.clientName.trim()) {
        nextErrors.clientName = "Client Name is required.";
      }
      if (!form.targetDate.trim()) {
        nextErrors.targetDate = "Target Date is required.";
      }
      if (!form.industry || form.industry === "None") {
        nextErrors.industry = "Please select an Industry.";
      }
      if (!form.hiringPipeline.trim()) {
        nextErrors.hiringPipeline = "Hiring Pipeline is required.";
      }
    }
    if (descOverLimit) {
      nextErrors.description = "Description exceeds the 32,000 character limit.";
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const submitJob = (publishTarget: JobPublishTarget) => {
    const isDraft = publishTarget === "draft";
    if (!validateForSubmit(isDraft)) {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    const slugBase = form.postingTitle
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
    const id = `${slugBase || "job"}-${Date.now().toString().slice(-4)}`;

    const locationParts = [form.city, form.province, form.country !== "-None-" ? form.country : ""]
      .map((s) => s.trim())
      .filter(Boolean);
    const locationLabel = form.isRemote
      ? locationParts.length > 0
        ? `Remote (${locationParts.join(", ")})`
        : "Remote"
      : locationParts.join(", ") || "Bengaluru, India";

    const workMode: HrJob["workMode"] = form.isRemote ? "Remote" : "On-site";

    const finalStatus: JobHiringStatus = isDraft
      ? "Draft"
      : publishTarget !== "internal" && form.jobOpeningStatus === "Draft"
      ? "Active"
      : form.jobOpeningStatus;

    const newJob: HrJob = {
      id,
      title: form.postingTitle.trim(),
      department:
        form.industry && form.industry !== "None"
          ? form.industry.split("&")[0].trim()
          : "General",
      location: locationLabel,
      workMode,
      applicants: 0,
      hiringStatus: finalStatus,
      postedDate: "Just now",
      priority: "High",
      salaryRange:
        form.salaryRange && form.salaryRange !== "None"
          ? form.salaryRange
          : "Competitive",
      employmentType: form.jobType || "Full time",
      summary:
        stripTags(form.jobDescription) ||
        `Open role for ${form.postingTitle.trim()} at ${form.clientName || "Acme Talent"}.`,
      responsibilities:
        stripTags(form.jobDescription) ||
        "Lead core deliverables and collaborate with hiring stakeholders.",
      requirements:
        stripTags(form.requirements) ||
        (form.requiredSkills.length > 0
          ? `Key skills: ${form.requiredSkills.join(", ")}`
          : "Relevant industry experience."),
      clientName: form.clientName.trim(),
      contactName: form.contactName.trim(),
      assignedRecruiters: form.assignedRecruiters,
      targetDate: form.targetDate,
      dateOpened: form.dateOpened,
      industry: form.industry,
      hiringPipeline: form.hiringPipeline,
      accountManager: form.accountManager,
      workExperience: form.workExperience,
      requiredSkills: form.requiredSkills,
      city: form.city,
      province: form.province,
      country: form.country,
      postalCode: form.postalCode,
      isRemote: form.isRemote,
      revenuePerPosition: Number(form.revenuePerPosition) || 0,
      expectedRevenue,
      actualRevenue: 0,
      missedRevenue: 0,
      numberOfPositions: Math.max(1, Number(form.numberOfPositions) || 1),
      benefits: stripTags(form.benefits),
      jobSummaryAttachment: form.jobSummaryAttachment,
      otherAttachments: form.otherAttachments,
      publishTarget,
      templateId: form.templateId || undefined,
      customFieldValues: form.customFieldValues,
    };

    createHrJob.mutate(newJob, {
      onSuccess: () => {
        try {
          sessionStorage.removeItem(DRAFT_SESSION_KEY);
        } catch {
          // Ignore
        }
        const channelLabel =
          publishTarget === "job-boards"
            ? "published-boards"
            : publishTarget === "career-site"
            ? "published-career"
            : publishTarget === "career-and-free-boards"
            ? "published-both"
            : publishTarget === "draft"
            ? "saved-draft"
            : "saved";
        router.push(`/hr/jobs?created=${encodeURIComponent(id)}&status=${channelLabel}`);
      },
    });
  };

  const addSkill = (skill: string) => {
    const clean = skill.trim();
    if (!clean || form.requiredSkills.includes(clean)) return;
    updateField("requiredSkills", [...form.requiredSkills, clean]);
    setSkillInput("");
  };

  const toggleRecruiter = (name: string) => {
    const exists = form.assignedRecruiters.includes(name);
    updateField(
      "assignedRecruiters",
      exists
        ? form.assignedRecruiters.filter((r) => r !== name)
        : [...form.assignedRecruiters, name]
    );
  };

  const filteredTemplates = templates.filter((t) =>
    t.name.toLowerCase().includes(templateSearch.trim().toLowerCase())
  );
  const publicTemplates = filteredTemplates.filter(
    (t) => t.category === "Public Job Templates"
  );
  const customTemplates = filteredTemplates.filter(
    (t) => t.category === "Custom Templates"
  );

  const filteredDirectory = CLIENT_DIRECTORY.filter((c) => {
    const q = lookupQuery.trim().toLowerCase();
    if (!q) return true;
    return `${c.name} ${c.contactName} ${c.industry} ${c.city}`
      .toLowerCase()
      .includes(q);
  });

  const customSections = (pageLayout?.sections ?? []).filter(
    (sec) => sec.isCustom || sec.fields.some((f) => f.isCustom && f.visible)
  );

  const renderCustomFieldInput = (field: JobLayoutField) => {
    const rawVal = form.customFieldValues[field.key];
    const strVal = typeof rawVal === "string" ? rawVal : "";
    const boolVal = typeof rawVal === "boolean" ? rawVal : false;

    const setVal = (v: string | boolean) =>
      setForm((prev) => ({
        ...prev,
        customFieldValues: { ...prev.customFieldValues, [field.key]: v },
      }));

    if (field.type === "Checkbox") {
      return (
        <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-[#0F2942]">
          <input
            type="checkbox"
            checked={boolVal}
            onChange={(e) => setVal(e.target.checked)}
            className="h-4 w-4 rounded border-[#CBD5E1] text-[#0D7A6F] focus:ring-[#0D7A6F]"
          />
          <span>Yes</span>
        </label>
      );
    }

    if (field.type === "Multi-Line") {
      return (
        <textarea
          rows={2}
          value={strVal}
          onChange={(e) => setVal(e.target.value)}
          placeholder={`Enter ${field.label}`}
          className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-sm text-[#0F2942] focus:border-[#0D7A6F] focus:outline-none"
        />
      );
    }

    if (field.type === "Pick List" || field.type === "Multi-Select") {
      const opts = field.options ?? ["Option 1", "Option 2", "Option 3"];
      return (
        <select
          value={strVal}
          onChange={(e) => setVal(e.target.value)}
          className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-sm text-[#0F2942] focus:border-[#0D7A6F] focus:outline-none"
        >
          <option value="">-None-</option>
          {opts.map((o) => (
            <option key={o} value={o}>
              {o}
            </option>
          ))}
        </select>
      );
    }

    const inputType =
      field.type === "Date"
        ? "date"
        : field.type === "Date/Time"
        ? "datetime-local"
        : field.type === "Email"
        ? "email"
        : field.type === "URL"
        ? "url"
        : field.type === "Phone"
        ? "tel"
        : field.type === "Number" ||
          field.type === "Currency" ||
          field.type === "Decimal" ||
          field.type === "Percent" ||
          field.type === "Long Int"
        ? "number"
        : "text";

    return (
      <input
        type={inputType}
        value={strVal}
        onChange={(e) => setVal(e.target.value)}
        placeholder={`Enter ${field.label}`}
        className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-sm text-[#0F2942] focus:border-[#0D7A6F] focus:outline-none"
      />
    );
  };

  return (
    <HrShell>
      {/* Top Action Bar matching Image 0, 1, 2, 8 */}
      <div className="sticky top-16 z-20 -mx-4 border-b border-[#E2E8F0] bg-[#F8FAFC]/95 px-4 py-3 backdrop-blur-xs sm:-mx-8 sm:px-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              href="/hr/jobs"
              className="inline-flex items-center gap-1 rounded-lg border border-[#E2E8F0] bg-white px-2.5 py-1.5 text-xs font-medium text-[#475569] hover:bg-[#F1F5F9]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Jobs
            </Link>

            <h1 className="text-[19px] font-bold tracking-tight text-[#0F2942]">
              Create Job Opening -
            </h1>

            {/* Choose a Job Template Dropdown (Image 8) */}
            <div ref={templateRef} className="relative">
              <button
                type="button"
                onClick={() => setTemplateMenuOpen((v) => !v)}
                className="inline-flex items-center gap-2 rounded-lg border border-[#CBD5E1] bg-white px-3 py-1.5 text-[13px] font-medium text-[#0F2942] shadow-2xs hover:bg-[#F8FAFC]"
              >
                <span>
                  {form.templateName || "Choose a Job Template"}
                </span>
                <ChevronDown className="h-3.5 w-3.5 text-[#64748B]" />
              </button>

              {templateMenuOpen && (
                <div className="absolute left-0 top-10 z-40 w-[290px] overflow-hidden rounded-xl border border-[#CBD5E1] bg-white shadow-xl">
                  <div className="border-b border-[#E2E8F0] p-2.5">
                    <div className="relative">
                      <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#94A3B8]" />
                      <input
                        type="text"
                        value={templateSearch}
                        onChange={(e) => setTemplateSearch(e.target.value)}
                        placeholder="Search"
                        className="w-full rounded-lg border border-[#2563EB]/60 bg-white py-1.5 pl-8 pr-3 text-xs text-[#0F2942] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="max-h-[260px] overflow-y-auto py-1">
                    <button
                      type="button"
                      onClick={clearTemplate}
                      className={`flex w-full items-center justify-between px-3.5 py-2 text-left text-[13px] hover:bg-[#EFF6FF] ${
                        !form.templateId
                          ? "bg-[#EFF6FF] font-semibold text-[#0F2942]"
                          : "text-[#0F2942]"
                      }`}
                    >
                      <span>Choose a Job Template</span>
                      {!form.templateId && (
                        <Check className="h-3.5 w-3.5 text-[#0D7A6F]" />
                      )}
                    </button>

                    {publicTemplates.length > 0 && (
                      <div className="mt-1">
                        <div className="px-3.5 py-1.5 text-[11px] font-bold text-[#0F2942]">
                          Public Job Templates
                        </div>
                        {publicTemplates.map((tpl) => (
                          <button
                            key={tpl.id}
                            type="button"
                            onClick={() => applyTemplate(tpl)}
                            className={`flex w-full flex-col px-3.5 py-2 text-left hover:bg-[#F8FAFC] ${
                              form.templateId === tpl.id ? "bg-[#E6F4F1]/60" : ""
                            }`}
                          >
                            <span className="text-[13px] font-medium text-[#0F2942]">
                              {tpl.name}
                            </span>
                            <span className="text-[11px] text-[#64748B]">
                              {tpl.industry || "-None-"}
                            </span>
                          </button>
                        ))}
                      </div>
                    )}

                    {customTemplates.length > 0 && (
                      <div className="mt-1">
                        <div className="px-3.5 py-1.5 text-[11px] font-bold text-[#0F2942]">
                          Custom Templates
                        </div>
                        {customTemplates.map((tpl) => (
                          <button
                            key={tpl.id}
                            type="button"
                            onClick={() => applyTemplate(tpl)}
                            className={`flex w-full flex-col px-3.5 py-2 text-left hover:bg-[#F8FAFC] ${
                              form.templateId === tpl.id ? "bg-[#E6F4F1]/60" : ""
                            }`}
                          >
                            <span className="text-[13px] font-medium text-[#0F2942]">
                              {tpl.name}
                            </span>
                            <span className="text-[11px] text-[#64748B]">
                              {tpl.industry || "-None-"}
                            </span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setTemplateMenuOpen(false);
                      setManageTemplatesOpen(true);
                    }}
                    className="flex w-full items-center gap-1.5 border-t border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2.5 text-left text-[12.5px] font-semibold text-[#2563EB] hover:bg-[#EFF6FF]"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Manage Job Templates
                  </button>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={handleOpenEditLayout}
              className="text-[13px] font-medium text-[#2563EB] underline-offset-2 hover:underline"
            >
              Edit Page Layout
            </button>
          </div>

          {/* Right Action Buttons: Cancel, Save and publish v, Save v */}
          <div className="flex items-center gap-2">
            <Link
              href="/hr/jobs"
              onClick={() => {
                try {
                  sessionStorage.removeItem(DRAFT_SESSION_KEY);
                } catch {
                  // Ignore
                }
              }}
              className="rounded-lg border border-[#CBD5E1] bg-white px-4 py-1.5 text-[13px] font-semibold text-[#0F2942] hover:bg-[#F8FAFC]"
            >
              Cancel
            </Link>

            {/* Save and publish dropdown (Image 1) */}
            <div ref={publishRef} className="relative">
              <button
                type="button"
                onClick={() => setPublishMenuOpen((v) => !v)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#0D7A6F] px-4 py-1.5 text-[13px] font-semibold text-white shadow-2xs hover:bg-[#0A635A]"
              >
                <span>Save and publish</span>
                <ChevronDown className="h-3.5 w-3.5" />
              </button>

              {publishMenuOpen && (
                <div className="absolute right-0 top-10 z-40 w-[300px] overflow-hidden rounded-xl border border-[#CBD5E1] bg-white p-1.5 shadow-xl">
                  <button
                    type="button"
                    onClick={() => {
                      setPublishMenuOpen(false);
                      submitJob("job-boards");
                    }}
                    className="flex w-full flex-col rounded-lg px-3.5 py-2.5 text-left hover:bg-[#F8FAFC]"
                  >
                    <span className="text-[13.5px] font-bold text-[#0F2942]">
                      On Job Boards
                    </span>
                    <span className="mt-0.5 text-xs text-[#64748B]">
                      Post this job on free and paid external job boards
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setPublishMenuOpen(false);
                      submitJob("career-site");
                    }}
                    className="flex w-full flex-col rounded-lg px-3.5 py-2.5 text-left hover:bg-[#F8FAFC]"
                  >
                    <span className="text-[13.5px] font-bold text-[#0F2942]">
                      On Career Site
                    </span>
                    <span className="mt-0.5 text-xs text-[#64748B]">
                      Post this job only on your public career site
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setPublishMenuOpen(false);
                      submitJob("career-and-free-boards");
                    }}
                    className="flex w-full flex-col rounded-lg px-3.5 py-2.5 text-left hover:bg-[#F8FAFC]"
                  >
                    <span className="text-[13.5px] font-bold text-[#0F2942]">
                      On Career Site and Free Job Boards
                    </span>
                    <span className="mt-0.5 text-xs text-[#64748B]">
                      Post this job on your career site and free job boards
                    </span>
                  </button>
                </div>
              )}
            </div>

            {/* Save split button (Image 2) */}
            <div ref={saveRef} className="relative inline-flex">
              <button
                type="button"
                onClick={() => submitJob("internal")}
                className="rounded-l-lg bg-[#0F2942] px-4 py-1.5 text-[13px] font-semibold text-white hover:bg-[#1E3A5F]"
              >
                Save
              </button>
              <button
                type="button"
                onClick={() => setSaveMenuOpen((v) => !v)}
                aria-label="More save options"
                className="rounded-r-lg border-l border-white/25 bg-[#0F2942] px-2 py-1.5 text-white hover:bg-[#1E3A5F]"
              >
                <ChevronDown className="h-3.5 w-3.5" />
              </button>

              {saveMenuOpen && (
                <div className="absolute right-0 top-10 z-40 w-[160px] overflow-hidden rounded-xl border border-[#CBD5E1] bg-white p-1.5 shadow-xl">
                  <button
                    type="button"
                    onClick={() => {
                      setSaveMenuOpen(false);
                      submitJob("draft");
                    }}
                    className="w-full rounded-lg bg-[#F1F5F9] px-3 py-2 text-center text-[13px] font-medium text-[#0F2942] hover:bg-[#E2E8F0]"
                  >
                    Save as Draft
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Status / Validation Feedback */}
      {bannerMsg && (
        <div className="mt-4 flex items-center justify-between rounded-xl border border-[#D1FAE5] bg-[#ECFDF5] px-4 py-2.5 text-xs font-medium text-[#047857]">
          <span>{bannerMsg}</span>
          <button
            type="button"
            onClick={() => setBannerMsg(null)}
            className="text-[#047857] hover:opacity-75"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {Object.keys(errors).length > 0 && (
        <div className="mt-4 rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-xs text-[#B91C1C]">
          <div className="font-bold">Please fix the following required fields:</div>
          <ul className="mt-1 list-disc pl-4">
            {Object.values(errors).map((err) => (
              <li key={err}>{err}</li>
            ))}
          </ul>
        </div>
      )}

      <div className="mt-5 space-y-6 pb-12">
        {/* Section 1: Job Opening Information (Image 0) */}
        <section className="rounded-xl border border-[#E2E8F0] bg-white p-6">
          <h2 className="text-[15px] font-bold text-[#0F2942]">
            Job Opening Information
          </h2>

          <div className="mt-5 grid grid-cols-1 gap-x-10 gap-y-4 lg:grid-cols-2">
            {/* Left Column */}
            <div className="space-y-4">
              {isFieldVisible("postingTitle") && (
                <div className="grid grid-cols-1 items-center gap-2 sm:grid-cols-[150px_1fr]">
                  <label className="text-[13px] font-medium text-[#334155] sm:text-right">
                    Posting Title <span className="text-[#EF4444]">*</span>
                  </label>
                  <div>
                    <input
                      type="text"
                      value={form.postingTitle}
                      onChange={(e) => updateField("postingTitle", e.target.value)}
                      placeholder="e.g. Senior Product Designer"
                      className={`w-full rounded-lg border px-3 py-2 text-[13.5px] text-[#0F2942] focus:outline-none ${
                        errors.postingTitle
                          ? "border-[#EF4444] bg-[#FEF2F2]/40"
                          : "border-[#CBD5E1] bg-white focus:border-[#0D7A6F]"
                      }`}
                    />
                  </div>
                </div>
              )}

              {isFieldVisible("contactName") && (
                <div className="grid grid-cols-1 items-center gap-2 sm:grid-cols-[150px_1fr]">
                  <label className="text-[13px] font-medium text-[#334155] sm:text-right">
                    Contact Name
                  </label>
                  <div className="flex">
                    <input
                      type="text"
                      value={form.contactName}
                      onChange={(e) => updateField("contactName", e.target.value)}
                      placeholder="Select or type contact"
                      className="w-full rounded-l-lg border border-[#CBD5E1] bg-white px-3 py-2 text-[13.5px] text-[#0F2942] focus:border-[#0D7A6F] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        setLookupQuery("");
                        setLookupModal("contact");
                      }}
                      title="Lookup Contact"
                      className="inline-flex items-center justify-center rounded-r-lg border border-l-0 border-[#CBD5E1] bg-[#F8FAFC] px-2.5 text-[#475569] hover:bg-[#F1F5F9]"
                    >
                      <Contact2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              )}

              {isFieldVisible("assignedRecruiters") && (
                <div className="grid grid-cols-1 items-start gap-2 sm:grid-cols-[150px_1fr]">
                  <label className="pt-2 text-[13px] font-medium text-[#334155] sm:text-right">
                    Assigned Recruiter(s)
                  </label>
                  <div className="relative">
                    <div
                      onClick={() => setRecruiterDropdownOpen((v) => !v)}
                      className="flex min-h-[38px] cursor-pointer flex-wrap items-center gap-1.5 rounded-lg border border-[#CBD5E1] bg-white px-2.5 py-1.5"
                    >
                      {form.assignedRecruiters.length === 0 ? (
                        <span className="text-xs text-[#94A3B8]">
                          Assign recruiters...
                        </span>
                      ) : (
                        form.assignedRecruiters.map((r) => (
                          <span
                            key={r}
                            className="inline-flex items-center gap-1 rounded-md bg-[#E6F4F1] px-2 py-0.5 text-xs font-medium text-[#0D7A6F]"
                          >
                            {r}
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                toggleRecruiter(r);
                              }}
                              className="hover:text-[#0F2942]"
                            >
                              <X className="h-3 w-3" />
                            </button>
                          </span>
                        ))
                      )}
                    </div>
                    {recruiterDropdownOpen && (
                      <div className="absolute left-0 top-11 z-30 w-full rounded-xl border border-[#CBD5E1] bg-white p-1.5 shadow-lg">
                        {RECRUITER_OPTIONS.map((name) => {
                          const selected = form.assignedRecruiters.includes(name);
                          return (
                            <button
                              key={name}
                              type="button"
                              onClick={() => toggleRecruiter(name)}
                              className="flex w-full items-center justify-between rounded-lg px-3 py-1.5 text-left text-xs text-[#0F2942] hover:bg-[#F8FAFC]"
                            >
                              <span>{name}</span>
                              {selected && (
                                <Check className="h-3.5 w-3.5 text-[#0D7A6F]" />
                              )}
                            </button>
                          );
                        })}
                        <button
                          type="button"
                          onClick={() => setRecruiterDropdownOpen(false)}
                          className="mt-1 w-full rounded-lg border-t border-[#E2E8F0] pt-1.5 text-center text-[11px] font-semibold text-[#0D7A6F]"
                        >
                          Done
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {isFieldVisible("targetDate") && (
                <div className="grid grid-cols-1 items-center gap-2 sm:grid-cols-[150px_1fr]">
                  <label className="text-[13px] font-medium text-[#334155] sm:text-right">
                    Target Date <span className="text-[#EF4444]">*</span>
                  </label>
                  <input
                    type="date"
                    value={form.targetDate}
                    onChange={(e) => updateField("targetDate", e.target.value)}
                    className={`w-full rounded-lg border px-3 py-2 text-[13.5px] text-[#0F2942] focus:outline-none ${
                      errors.targetDate
                        ? "border-[#EF4444] bg-[#FEF2F2]/40"
                        : "border-[#CBD5E1] bg-white focus:border-[#0D7A6F]"
                    }`}
                  />
                </div>
              )}

              {isFieldVisible("jobOpeningStatus") && (
                <div className="grid grid-cols-1 items-center gap-2 sm:grid-cols-[150px_1fr]">
                  <label className="text-[13px] font-medium text-[#334155] sm:text-right">
                    Job Opening Status
                  </label>
                  <select
                    value={form.jobOpeningStatus}
                    onChange={(e) =>
                      updateField(
                        "jobOpeningStatus",
                        e.target.value as JobHiringStatus
                      )
                    }
                    className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-[13.5px] text-[#0F2942] focus:border-[#0D7A6F] focus:outline-none"
                  >
                    {JOB_OPENING_STATUS_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {isFieldVisible("industry") && (
                <div className="grid grid-cols-1 items-center gap-2 sm:grid-cols-[150px_1fr]">
                  <label className="text-[13px] font-medium text-[#334155] sm:text-right">
                    Industry <span className="text-[#EF4444]">*</span>
                  </label>
                  <select
                    value={form.industry}
                    onChange={(e) => updateField("industry", e.target.value)}
                    className={`w-full rounded-lg border px-3 py-2 text-[13.5px] text-[#0F2942] focus:outline-none ${
                      errors.industry
                        ? "border-[#EF4444] bg-[#FEF2F2]/40"
                        : form.industry === "None"
                        ? "border-[#CBD5E1] bg-[#FEFCE8]"
                        : "border-[#CBD5E1] bg-white focus:border-[#0D7A6F]"
                    }`}
                  >
                    {INDUSTRY_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {isFieldVisible("salary") && (
                <div className="grid grid-cols-1 items-center gap-2 sm:grid-cols-[150px_1fr]">
                  <label className="text-[13px] font-medium text-[#334155] sm:text-right">
                    Salary
                  </label>
                  <select
                    value={form.salaryRange}
                    onChange={(e) => updateField("salaryRange", e.target.value)}
                    className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-[13.5px] text-[#0F2942] focus:border-[#0D7A6F] focus:outline-none"
                  >
                    {SALARY_RANGE_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {isFieldVisible("hiringPipeline") && (
                <div className="grid grid-cols-1 items-center gap-2 sm:grid-cols-[150px_1fr]">
                  <label className="inline-flex items-center justify-end gap-1 text-[13px] font-medium text-[#334155]">
                    <span>Hiring Pipeline</span>
                    <span
                      title="Defines the interview and evaluation stages candidates pass through"
                      className="text-[#94A3B8]"
                    >
                      <Info className="h-3.5 w-3.5" />
                    </span>
                    <span className="text-[#EF4444]">*</span>
                  </label>
                  <select
                    value={form.hiringPipeline}
                    onChange={(e) => updateField("hiringPipeline", e.target.value)}
                    className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-[13.5px] text-[#0F2942] focus:border-[#0D7A6F] focus:outline-none"
                  >
                    {HIRING_PIPELINE_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>

            {/* Right Column */}
            <div className="space-y-4">
              {isFieldVisible("clientName") && (
                <div className="grid grid-cols-1 items-center gap-2 sm:grid-cols-[150px_1fr]">
                  <label className="text-[13px] font-medium text-[#334155] sm:text-right">
                    Client Name <span className="text-[#EF4444]">*</span>
                  </label>
                  <div className="flex">
                    <input
                      type="text"
                      value={form.clientName}
                      onChange={(e) => updateField("clientName", e.target.value)}
                      placeholder="Select or enter client"
                      className={`w-full rounded-l-lg border px-3 py-2 text-[13.5px] text-[#0F2942] focus:outline-none ${
                        errors.clientName
                          ? "border-[#EF4444] bg-[#FEF2F2]/40"
                          : "border-[#CBD5E1] bg-white focus:border-[#0D7A6F]"
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() => {
                        setLookupQuery("");
                        setLookupModal("client");
                      }}
                      title="Lookup Client"
                      className="inline-flex items-center justify-center rounded-r-lg border border-l-0 border-[#CBD5E1] bg-[#F8FAFC] px-2.5 text-[#475569] hover:bg-[#F1F5F9]"
                    >
                      <Building2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              )}

              {isFieldVisible("accountManager") && (
                <div className="grid grid-cols-1 items-center gap-2 sm:grid-cols-[150px_1fr]">
                  <label className="text-[13px] font-medium text-[#334155] sm:text-right">
                    Account Manager
                  </label>
                  <select
                    value={form.accountManager}
                    onChange={(e) => updateField("accountManager", e.target.value)}
                    className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-[13.5px] text-[#0F2942] focus:border-[#0D7A6F] focus:outline-none"
                  >
                    {ACCOUNT_MANAGER_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {isFieldVisible("dateOpened") && (
                <div className="grid grid-cols-1 items-center gap-2 sm:grid-cols-[150px_1fr]">
                  <label className="text-[13px] font-medium text-[#334155] sm:text-right">
                    Date Opened
                  </label>
                  <input
                    type="date"
                    value={form.dateOpened}
                    onChange={(e) => updateField("dateOpened", e.target.value)}
                    className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-[13.5px] text-[#0F2942] focus:border-[#0D7A6F] focus:outline-none"
                  />
                </div>
              )}

              {isFieldVisible("jobType") && (
                <div className="grid grid-cols-1 items-center gap-2 sm:grid-cols-[150px_1fr]">
                  <label className="text-[13px] font-medium text-[#334155] sm:text-right">
                    Job Type
                  </label>
                  <select
                    value={form.jobType}
                    onChange={(e) => updateField("jobType", e.target.value)}
                    className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-[13.5px] text-[#0F2942] focus:border-[#0D7A6F] focus:outline-none"
                  >
                    {JOB_TYPE_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {isFieldVisible("workExperience") && (
                <div className="grid grid-cols-1 items-center gap-2 sm:grid-cols-[150px_1fr]">
                  <label className="text-[13px] font-medium text-[#334155] sm:text-right">
                    Work Experience
                  </label>
                  <select
                    value={form.workExperience}
                    onChange={(e) => updateField("workExperience", e.target.value)}
                    className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-[13.5px] text-[#0F2942] focus:border-[#0D7A6F] focus:outline-none"
                  >
                    {WORK_EXPERIENCE_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {isFieldVisible("requiredSkills") && (
                <div className="grid grid-cols-1 items-start gap-2 sm:grid-cols-[150px_1fr]">
                  <label className="pt-2 text-[13px] font-medium text-[#334155] sm:text-right">
                    Required Skills
                  </label>
                  <div>
                    <div className="flex flex-wrap items-center gap-1.5 rounded-lg border border-[#CBD5E1] bg-white px-2.5 py-1.5 focus-within:border-[#0D7A6F]">
                      {form.requiredSkills.map((skill) => (
                        <span
                          key={skill}
                          className="inline-flex items-center gap-1 rounded-md bg-[#E6F4F1] px-2 py-0.5 text-xs font-medium text-[#0D7A6F]"
                        >
                          {skill}
                          <button
                            type="button"
                            onClick={() =>
                              updateField(
                                "requiredSkills",
                                form.requiredSkills.filter((s) => s !== skill)
                              )
                            }
                          >
                            <X className="h-3 w-3" />
                          </button>
                        </span>
                      ))}
                      <input
                        type="text"
                        value={skillInput}
                        onChange={(e) => setSkillInput(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === ",") {
                            e.preventDefault();
                            addSkill(skillInput);
                          }
                        }}
                        placeholder="Search and add skills"
                        className="min-w-[140px] flex-1 bg-transparent py-0.5 text-[13px] text-[#0F2942] placeholder:text-[#94A3B8] focus:outline-none"
                      />
                    </div>
                    {skillInput.trim() && (
                      <div className="mt-1 flex flex-wrap gap-1">
                        {SKILL_SUGGESTIONS.filter(
                          (s) =>
                            s.toLowerCase().includes(skillInput.toLowerCase()) &&
                            !form.requiredSkills.includes(s)
                        )
                          .slice(0, 5)
                          .map((s) => (
                            <button
                              key={s}
                              type="button"
                              onClick={() => addSkill(s)}
                              className="rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-2 py-0.5 text-[11px] font-medium text-[#475569] hover:border-[#0D7A6F] hover:text-[#0D7A6F]"
                            >
                              + {s}
                            </button>
                          ))}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Section 2: Address Information (Image 3) */}
        <section className="rounded-xl border border-[#E2E8F0] bg-white p-6">
          <div className="flex flex-wrap items-center gap-4">
            <h2 className="text-[15px] font-bold text-[#0F2942]">
              Address Information
            </h2>
            <button
              type="button"
              onClick={handleUseClientAddress}
              className="text-[13px] font-medium text-[#2563EB] underline underline-offset-2 hover:text-[#1D4ED8]"
            >
              Use Client Address
            </button>
            <label className="inline-flex cursor-pointer items-center gap-1.5 text-[13px] text-[#334155]">
              <input
                type="checkbox"
                checked={form.isRemote}
                onChange={(e) => updateField("isRemote", e.target.checked)}
                className="h-4 w-4 rounded border-[#CBD5E1] text-[#0D7A6F] focus:ring-[#0D7A6F]"
              />
              <span>Remote Job</span>
              <span
                title="Candidates can apply from any location when Remote Job is checked"
                className="text-[#94A3B8]"
              >
                <Info className="h-3.5 w-3.5" />
              </span>
            </label>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-x-10 gap-y-4 lg:grid-cols-2">
            {isFieldVisible("city") && (
              <div className="grid grid-cols-1 items-center gap-2 sm:grid-cols-[150px_1fr]">
                <label className="text-[13px] font-medium text-[#334155] sm:text-right">
                  City
                </label>
                <input
                  type="text"
                  value={form.city}
                  onChange={(e) => updateField("city", e.target.value)}
                  className="w-full rounded-lg border border-[#CBD5E1] bg-[#FEFCE8]/70 px-3 py-2 text-[13.5px] text-[#0F2942] focus:border-[#0D7A6F] focus:bg-white focus:outline-none"
                />
              </div>
            )}

            {isFieldVisible("province") && (
              <div className="grid grid-cols-1 items-center gap-2 sm:grid-cols-[150px_1fr]">
                <label className="text-[13px] font-medium text-[#334155] sm:text-right">
                  Province
                </label>
                <input
                  type="text"
                  value={form.province}
                  onChange={(e) => updateField("province", e.target.value)}
                  className="w-full rounded-lg border border-[#CBD5E1] bg-[#FEFCE8]/70 px-3 py-2 text-[13.5px] text-[#0F2942] focus:border-[#0D7A6F] focus:bg-white focus:outline-none"
                />
              </div>
            )}

            {isFieldVisible("country") && (
              <div className="grid grid-cols-1 items-center gap-2 sm:grid-cols-[150px_1fr]">
                <label className="text-[13px] font-medium text-[#334155] sm:text-right">
                  Country
                </label>
                <select
                  value={form.country}
                  onChange={(e) => updateField("country", e.target.value)}
                  className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-[13.5px] text-[#0F2942] focus:border-[#0D7A6F] focus:outline-none"
                >
                  {COUNTRY_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {isFieldVisible("postalCode") && (
              <div className="grid grid-cols-1 items-center gap-2 sm:grid-cols-[150px_1fr]">
                <label className="text-[13px] font-medium text-[#334155] sm:text-right">
                  Postal Code
                </label>
                <input
                  type="text"
                  value={form.postalCode}
                  onChange={(e) => updateField("postalCode", e.target.value)}
                  className="w-full rounded-lg border border-[#CBD5E1] bg-[#FEFCE8]/70 px-3 py-2 text-[13.5px] text-[#0F2942] focus:border-[#0D7A6F] focus:bg-white focus:outline-none"
                />
              </div>
            )}
          </div>
        </section>

        {/* Section 3: Forecast Details (Image 3) */}
        <section className="rounded-xl border border-[#E2E8F0] bg-white p-6">
          <h2 className="text-[15px] font-bold text-[#0F2942]">
            Forecast Details
          </h2>

          <div className="mt-5 grid grid-cols-1 gap-x-10 gap-y-4 lg:grid-cols-2">
            {/* Left column */}
            <div className="space-y-4">
              {isFieldVisible("revenuePerPosition") && (
                <div className="relative grid grid-cols-1 items-center gap-2 sm:grid-cols-[150px_1fr]">
                  <label className="text-[13px] font-medium text-[#334155] sm:text-right">
                    Revenue per Position
                  </label>
                  <div className="flex">
                    <div className="flex flex-1 items-center rounded-l-lg border border-[#CBD5E1] bg-white px-3 py-2 focus-within:border-[#0D7A6F]">
                      <span className="mr-1.5 text-xs font-semibold text-[#64748B]">
                        ₹
                      </span>
                      <input
                        type="number"
                        min={0}
                        value={form.revenuePerPosition}
                        onChange={(e) =>
                          updateField("revenuePerPosition", e.target.value)
                        }
                        placeholder="0"
                        className="w-full bg-transparent text-[13.5px] text-[#0F2942] focus:outline-none"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => setCalcOpen((v) => !v)}
                      title="Quick fee presets"
                      className="inline-flex items-center justify-center rounded-r-lg border border-l-0 border-[#CBD5E1] bg-[#F8FAFC] px-2.5 text-[#475569] hover:bg-[#F1F5F9]"
                    >
                      <Calculator className="h-4 w-4" />
                    </button>
                  </div>
                  {calcOpen && (
                    <div className="sm:col-start-2 flex flex-wrap gap-1.5 pt-1">
                      {[50000, 100000, 250000, 500000].map((amt) => (
                        <button
                          key={amt}
                          type="button"
                          onClick={() => {
                            updateField("revenuePerPosition", String(amt));
                            setCalcOpen(false);
                          }}
                          className="rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-2 py-1 text-[11px] font-medium text-[#0F2942] hover:border-[#0D7A6F]"
                        >
                          ₹{amt.toLocaleString("en-IN")}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {isFieldVisible("actualRevenue") && (
                <div className="grid grid-cols-1 items-center gap-2 sm:grid-cols-[150px_1fr]">
                  <label className="text-[13px] font-medium text-[#334155] sm:text-right">
                    Actual Revenue
                  </label>
                  <div className="flex items-center justify-between rounded-lg border border-[#CBD5E1] bg-[#F1F5F9] px-3 py-2 text-[13.5px] text-[#64748B]">
                    <span>₹ 0</span>
                    <Lock className="h-3.5 w-3.5" />
                  </div>
                </div>
              )}
            </div>

            {/* Right column */}
            <div className="space-y-4">
              {isFieldVisible("expectedRevenue") && (
                <div className="grid grid-cols-1 items-center gap-2 sm:grid-cols-[150px_1fr]">
                  <label className="text-[13px] font-medium text-[#334155] sm:text-right">
                    Expected Revenue
                  </label>
                  <div className="flex items-center justify-between rounded-lg border border-[#CBD5E1] bg-[#F1F5F9] px-3 py-2 text-[13.5px] text-[#0F2942]">
                    <span>
                      ₹{" "}
                      {expectedRevenue > 0
                        ? expectedRevenue.toLocaleString("en-IN")
                        : "0"}
                    </span>
                    <Lock className="h-3.5 w-3.5 text-[#64748B]" />
                  </div>
                </div>
              )}

              {isFieldVisible("missedRevenue") && (
                <div className="grid grid-cols-1 items-center gap-2 sm:grid-cols-[150px_1fr]">
                  <label className="text-[13px] font-medium text-[#334155] sm:text-right">
                    Missed Revenue
                  </label>
                  <div className="flex items-center justify-between rounded-lg border border-[#CBD5E1] bg-[#F1F5F9] px-3 py-2 text-[13.5px] text-[#64748B]">
                    <span>₹ 0</span>
                    <Lock className="h-3.5 w-3.5" />
                  </div>
                </div>
              )}

              {isFieldVisible("numberOfPositions") && (
                <div className="grid grid-cols-1 items-center gap-2 sm:grid-cols-[150px_1fr]">
                  <label className="text-[13px] font-medium text-[#334155] sm:text-right">
                    Number of Positions
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={form.numberOfPositions}
                    onChange={(e) =>
                      updateField("numberOfPositions", e.target.value)
                    }
                    className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-[13.5px] text-[#0F2942] focus:border-[#0D7A6F] focus:outline-none"
                  />
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Section 4: Description Information (Images 4, 5, 6) */}
        <section className="rounded-xl border border-[#E2E8F0] bg-white p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-4">
              <h2 className="text-[15px] font-bold text-[#0F2942]">
                Description Information
              </h2>
              <button
                type="button"
                onClick={() => setShowRawValues((v) => !v)}
                className="text-[13px] font-medium text-[#2563EB] underline underline-offset-2 hover:text-[#1D4ED8]"
              >
                {showRawValues ? "Rich Editor" : "Show Values"}
              </button>
              <button
                type="button"
                onClick={() => setPreviewOpen(true)}
                className="text-[13px] font-medium text-[#2563EB] underline underline-offset-2 hover:text-[#1D4ED8]"
              >
                Preview
              </button>
              <button
                type="button"
                onClick={handleAiAssist}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#0D7A6F] px-3 py-1.5 text-xs font-semibold text-white shadow-2xs hover:bg-[#0A635A]"
              >
                <Sparkles className="h-3.5 w-3.5" />
                Assist
              </button>
            </div>

            <span
              className={`text-xs font-medium ${
                descOverLimit ? "text-[#B91C1C]" : "text-[#64748B]"
              }`}
            >
              {totalDescChars.toLocaleString()} / 32,000 characters.
            </span>
          </div>

          <div className="mt-4 space-y-5 rounded-xl border border-[#E2E8F0] p-4 sm:p-5">
            {isFieldVisible("jobDescription") && (
              <RichTextEditor
                label="Job Description"
                tooltip="Describe the role overview, mission, and day-to-day responsibilities"
                value={form.jobDescription}
                onChange={(val) => updateField("jobDescription", val)}
                placeholder="Write the job overview and responsibilities..."
                showRawValues={showRawValues}
              />
            )}

            {isFieldVisible("requirements") && (
              <RichTextEditor
                label="Requirements"
                tooltip="List must-have qualifications, skills, and experience"
                value={form.requirements}
                onChange={(val) => updateField("requirements", val)}
                placeholder="List qualifications, skills, and experience..."
                showRawValues={showRawValues}
              />
            )}

            {isFieldVisible("benefits") && (
              <RichTextEditor
                label="Benefits"
                tooltip="Highlight perks, compensation benefits, and work flexibility"
                value={form.benefits}
                onChange={(val) => updateField("benefits", val)}
                placeholder="Share perks, healthcare, equity, and benefits..."
                showStatusPill
                hasError={descOverLimit}
                showRawValues={showRawValues}
              />
            )}
          </div>
        </section>

        {/* Section 5: Attachment Information (Image 7) */}
        <section className="rounded-xl border border-[#E2E8F0] bg-white p-6">
          <h2 className="text-[15px] font-bold text-[#0F2942]">
            Attachment Information
          </h2>

          <div className="mt-5 max-w-[540px] space-y-4">
            <div className="grid grid-cols-1 items-center gap-2 sm:grid-cols-[150px_1fr]">
              <label className="text-[13px] font-medium text-[#334155] sm:text-right">
                Job Summary
              </label>
              <div>
                <label className="flex cursor-pointer items-center justify-between rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-[13.5px] text-[#0F2942] hover:bg-[#F8FAFC]">
                  <span className="flex items-center gap-2 truncate">
                    <span className="border-r border-[#E2E8F0] pr-2.5 font-medium text-[#334155]">
                      Browse
                    </span>
                    <span className="truncate text-xs text-[#64748B]">
                      {form.jobSummaryAttachment
                        ? `${form.jobSummaryAttachment.name} (${form.jobSummaryAttachment.sizeLabel})`
                        : "Select a job summary PDF or DOCX..."}
                    </span>
                  </span>
                  <Upload className="h-3.5 w-3.5 shrink-0 text-[#64748B]" />
                  <input
                    type="file"
                    accept=".pdf,.doc,.docx,.txt"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      updateField("jobSummaryAttachment", {
                        name: file.name,
                        sizeLabel: `${Math.max(1, Math.round(file.size / 1024))} KB`,
                        type: file.type || "document",
                      });
                    }}
                  />
                </label>
                {form.jobSummaryAttachment && (
                  <div className="mt-1.5 inline-flex items-center gap-1.5 rounded-md bg-[#F1F5F9] px-2.5 py-1 text-xs text-[#0F2942]">
                    <FileText className="h-3.5 w-3.5 text-[#0D7A6F]" />
                    <span>{form.jobSummaryAttachment.name}</span>
                    <button
                      type="button"
                      onClick={() => updateField("jobSummaryAttachment", null)}
                      className="text-[#64748B] hover:text-[#B91C1C]"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 items-start gap-2 sm:grid-cols-[150px_1fr]">
              <label className="pt-2 text-[13px] font-medium text-[#334155] sm:text-right">
                Others
              </label>
              <div>
                <label className="flex cursor-pointer items-center justify-between rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-[13.5px] text-[#0F2942] hover:bg-[#F8FAFC]">
                  <span className="flex items-center gap-2 truncate">
                    <span className="border-r border-[#E2E8F0] pr-2.5 font-medium text-[#334155]">
                      Browse
                    </span>
                    <span className="truncate text-xs text-[#64748B]">
                      {form.otherAttachments.length > 0
                        ? `${form.otherAttachments.length} file(s) attached`
                        : "Attach supporting files..."}
                    </span>
                  </span>
                  <Paperclip className="h-3.5 w-3.5 shrink-0 text-[#64748B]" />
                  <input
                    type="file"
                    multiple
                    className="hidden"
                    onChange={(e) => {
                      const files = Array.from(e.target.files ?? []).map((f) => ({
                        name: f.name,
                        sizeLabel: `${Math.max(1, Math.round(f.size / 1024))} KB`,
                        type: f.type || "file",
                      }));
                      if (files.length === 0) return;
                      updateField("otherAttachments", [
                        ...form.otherAttachments,
                        ...files,
                      ]);
                    }}
                  />
                </label>
                {form.otherAttachments.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {form.otherAttachments.map((att, idx) => (
                      <span
                        key={`${att.name}-${idx}`}
                        className="inline-flex items-center gap-1.5 rounded-md bg-[#F1F5F9] px-2.5 py-1 text-xs text-[#0F2942]"
                      >
                        <FileText className="h-3.5 w-3.5 text-[#0D7A6F]" />
                        <span>{att.name}</span>
                        <button
                          type="button"
                          onClick={() =>
                            updateField(
                              "otherAttachments",
                              form.otherAttachments.filter((_, i) => i !== idx)
                            )
                          }
                          className="text-[#64748B] hover:text-[#B91C1C]"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Custom Sections / Fields added via Edit Page Layout */}
        {customSections.map((section) => {
          const customFields = section.fields.filter(
            (f) => f.visible && (section.isCustom || f.isCustom)
          );
          if (customFields.length === 0) return null;
          return (
            <section
              key={section.id}
              className="rounded-xl border border-[#E2E8F0] bg-white p-6"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-[15px] font-bold text-[#0F2942]">
                  {section.title}
                </h2>
                <span className="rounded bg-[#E6F4F1] px-2 py-0.5 text-[10px] font-semibold text-[#0D7A6F]">
                  Custom Layout
                </span>
              </div>
              <div className="mt-5 grid grid-cols-1 gap-x-10 gap-y-4 lg:grid-cols-2">
                {customFields.map((field) => (
                  <div
                    key={field.id}
                    className="grid grid-cols-1 items-center gap-2 sm:grid-cols-[150px_1fr]"
                  >
                    <label className="text-[13px] font-medium text-[#334155] sm:text-right">
                      {field.label}
                      {field.required && (
                        <span className="ml-0.5 text-[#EF4444]">*</span>
                      )}
                    </label>
                    {renderCustomFieldInput(field)}
                  </div>
                ))}
              </div>
            </section>
          );
        })}
      </div>

      {/* Client / Contact Lookup Modal */}
      <Modal
        open={Boolean(lookupModal)}
        onClose={() => setLookupModal(null)}
        maxWidth="max-w-[540px]"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-[#0F2942]">
            {lookupModal === "client" ? "Select Client" : "Select Contact"}
          </h2>
          <button
            type="button"
            onClick={() => setLookupModal(null)}
            className="rounded-lg border border-[#E2E8F0] px-3 py-1 text-xs font-medium text-[#0F2942]"
          >
            Close
          </button>
        </div>
        <div className="relative mt-3">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94A3B8]" />
          <input
            type="text"
            value={lookupQuery}
            onChange={(e) => setLookupQuery(e.target.value)}
            placeholder="Search by client, contact, or city..."
            className="w-full rounded-lg border border-[#CBD5E1] py-2 pl-9 pr-3 text-sm text-[#0F2942] focus:border-[#0D7A6F] focus:outline-none"
          />
        </div>
        <div className="mt-3 max-h-[300px] space-y-2 overflow-y-auto">
          {filteredDirectory.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                if (lookupModal === "client") {
                  selectClient(item);
                } else {
                  updateField("contactName", item.contactName);
                  if (!form.clientName) updateField("clientName", item.name);
                  setLookupModal(null);
                }
              }}
              className="flex w-full items-center justify-between rounded-xl border border-[#E2E8F0] p-3 text-left hover:border-[#0D7A6F] hover:bg-[#F8FAFC]"
            >
              <div>
                <div className="text-sm font-bold text-[#0F2942]">
                  {lookupModal === "client" ? item.name : item.contactName}
                </div>
                <div className="text-xs text-[#64748B]">
                  {lookupModal === "client"
                    ? `${item.industry} · ${item.city}, ${item.country}`
                    : `${item.name} · ${item.contactEmail}`}
                </div>
              </div>
              <span className="text-xs font-semibold text-[#0D7A6F]">Select</span>
            </button>
          ))}
        </div>
      </Modal>

      {/* Live Preview Modal */}
      <Modal
        open={previewOpen}
        onClose={() => setPreviewOpen(false)}
        maxWidth="max-w-[680px]"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <span className="rounded bg-[#E6F4F1] px-2 py-0.5 text-[11px] font-semibold text-[#0D7A6F]">
              Job Posting Preview
            </span>
            <h2 className="mt-2 text-2xl font-bold text-[#0F2942]">
              {form.postingTitle || "Untitled Job Opening"}
            </h2>
            <p className="mt-0.5 text-sm text-[#64748B]">
              {form.clientName || "Acme Talent"} ·{" "}
              {form.isRemote
                ? "Remote"
                : [form.city, form.province, form.country !== "-None-" ? form.country : ""]
                    .filter(Boolean)
                    .join(", ") || "Location TBD"}{" "}
              · {form.jobType}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setPreviewOpen(false)}
            className="rounded-lg border border-[#E2E8F0] px-3 py-1.5 text-xs font-medium text-[#0F2942]"
          >
            Close
          </button>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {form.industry !== "None" && (
            <span className="rounded-md bg-[#F1F5F9] px-2.5 py-1 text-xs font-medium text-[#0F2942]">
              {form.industry}
            </span>
          )}
          {form.salaryRange !== "None" && (
            <span className="rounded-md bg-[#F1F5F9] px-2.5 py-1 text-xs font-medium text-[#0F2942]">
              {form.salaryRange}
            </span>
          )}
          {form.workExperience !== "None" && (
            <span className="rounded-md bg-[#F1F5F9] px-2.5 py-1 text-xs font-medium text-[#0F2942]">
              {form.workExperience}
            </span>
          )}
        </div>

        <div className="mt-5 max-h-[380px] space-y-4 overflow-y-auto pr-1 text-sm text-[#334155]">
          <div>
            <h3 className="text-xs font-bold tracking-wider text-[#0F2942] uppercase">
              Job Description
            </h3>
            <div
              className="mt-1.5 leading-relaxed [&_ol]:list-decimal [&_ol]:pl-5 [&_ul]:list-disc [&_ul]:pl-5"
              dangerouslySetInnerHTML={{
                __html:
                  form.jobDescription ||
                  "<p class='text-[#94A3B8]'>No description added yet.</p>",
              }}
            />
          </div>
          <div>
            <h3 className="text-xs font-bold tracking-wider text-[#0F2942] uppercase">
              Requirements
            </h3>
            <div
              className="mt-1.5 leading-relaxed [&_ol]:list-decimal [&_ol]:pl-5 [&_ul]:list-disc [&_ul]:pl-5"
              dangerouslySetInnerHTML={{
                __html:
                  form.requirements ||
                  "<p class='text-[#94A3B8]'>No requirements added yet.</p>",
              }}
            />
          </div>
          <div>
            <h3 className="text-xs font-bold tracking-wider text-[#0F2942] uppercase">
              Benefits
            </h3>
            <div
              className="mt-1.5 leading-relaxed [&_ol]:list-decimal [&_ol]:pl-5 [&_ul]:list-disc [&_ul]:pl-5"
              dangerouslySetInnerHTML={{
                __html:
                  form.benefits ||
                  "<p class='text-[#94A3B8]'>No benefits added yet.</p>",
              }}
            />
          </div>
        </div>
      </Modal>

      {/* Manage Job Templates Modal */}
      <ManageTemplatesModal
        open={manageTemplatesOpen}
        onClose={() => setManageTemplatesOpen(false)}
        templates={templates}
        onSaveTemplates={(next) => saveTemplates.mutate(next)}
        onApplyTemplate={applyTemplate}
        currentFormSeed={{
          postingTitle: form.postingTitle,
          industry: form.industry,
          jobType: form.jobType,
          workExperience: form.workExperience,
          salaryRange: form.salaryRange,
          requiredSkills: form.requiredSkills,
          summary: form.jobDescription,
          requirements: form.requirements,
          benefits: form.benefits,
        }}
      />
    </HrShell>
  );
}
