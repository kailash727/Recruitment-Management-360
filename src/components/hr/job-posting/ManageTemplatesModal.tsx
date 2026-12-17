"use client";

import React, { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { Modal } from "@/components/Modal";
import {
  INDUSTRY_OPTIONS,
  JOB_TYPE_OPTIONS,
  WORK_EXPERIENCE_OPTIONS,
} from "@/data/jobPostingData";
import type { JobTemplate } from "@/types/recruitment";

interface ManageTemplatesModalProps {
  open: boolean;
  onClose: () => void;
  templates: JobTemplate[];
  onSaveTemplates: (templates: JobTemplate[]) => void;
  onApplyTemplate: (template: JobTemplate) => void;
  currentFormSeed: {
    postingTitle: string;
    industry: string;
    jobType: string;
    workExperience: string;
    salaryRange: string;
    requiredSkills: string[];
    summary: string;
    requirements: string;
    benefits: string;
  };
}

export function ManageTemplatesModal({
  open,
  onClose,
  templates,
  onSaveTemplates,
  onApplyTemplate,
  currentFormSeed,
}: ManageTemplatesModalProps) {
  const [creating, setCreating] = useState(false);
  const [name, setName] = useState("");
  const [postingTitle, setPostingTitle] = useState("");
  const [industry, setIndustry] = useState("Technology & Software");
  const [jobType, setJobType] = useState("Full time");
  const [workExperience, setWorkExperience] = useState("3-5 years");
  const [skillsText, setSkillsText] = useState("");
  const [summary, setSummary] = useState("");

  const handleSaveCurrentAsTemplate = () => {
    setCreating(true);
    setName(currentFormSeed.postingTitle.trim() || "New Job Template");
    setPostingTitle(currentFormSeed.postingTitle);
    setIndustry(
      currentFormSeed.industry === "None"
        ? "Technology & Software"
        : currentFormSeed.industry
    );
    setJobType(currentFormSeed.jobType || "Full time");
    setWorkExperience(currentFormSeed.workExperience || "1-3 years");
    setSkillsText(currentFormSeed.requiredSkills.join(", "));
    setSummary(currentFormSeed.summary.replace(/<[^>]*>/g, " ").trim());
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const newTpl: JobTemplate = {
      id: `tpl-custom-${Date.now()}`,
      name: name.trim(),
      category: "Custom Templates",
      postingTitle: postingTitle.trim() || name.trim(),
      industry,
      jobType,
      workExperience,
      salaryRange: currentFormSeed.salaryRange || "None",
      requiredSkills: skillsText
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      summary: summary.trim() || `Role overview for ${name.trim()}.`,
      responsibilities:
        currentFormSeed.summary.replace(/<[^>]*>/g, " ").trim() ||
        "Deliver core role objectives and collaborate across teams.",
      requirements:
        currentFormSeed.requirements.replace(/<[^>]*>/g, " ").trim() ||
        "Relevant domain experience and strong communication skills.",
      benefits:
        currentFormSeed.benefits.replace(/<[^>]*>/g, " ").trim() ||
        "Competitive compensation and comprehensive benefits.",
    };
    onSaveTemplates([...templates, newTpl]);
    setCreating(false);
    setName("");
    setPostingTitle("");
    setSkillsText("");
    setSummary("");
  };

  const handleDelete = (id: string) => {
    onSaveTemplates(templates.filter((t) => t.id !== id));
  };

  return (
    <Modal open={open} onClose={onClose} maxWidth="max-w-[680px]">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-[22px] font-bold text-[#0F2942]">
            Manage Job Templates
          </h2>
          <p className="mt-0.5 text-xs text-[#64748B]">
            Reuse standardized job details across openings or save your current
            draft as a template.
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg border border-[#E2E8F0] px-3 py-1.5 text-xs font-medium text-[#0F2942] hover:bg-[#F8FAFC]"
        >
          Close
        </button>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => {
            setCreating((v) => !v);
            setName("");
            setPostingTitle("");
            setSkillsText("");
            setSummary("");
          }}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#0D7A6F] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#0A635A]"
        >
          <Plus className="h-3.5 w-3.5" />
          New template
        </button>
        <button
          type="button"
          onClick={handleSaveCurrentAsTemplate}
          className="rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2 text-xs font-semibold text-[#0F2942] hover:bg-[#F8FAFC]"
        >
          Save current form as template
        </button>
      </div>

      {creating && (
        <form
          onSubmit={handleCreate}
          className="mt-4 space-y-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4"
        >
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="text-xs font-semibold text-[#0F2942]">
                Template Name *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Senior QA Engineer"
                className="mt-1 w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-xs text-[#0F2942] focus:border-[#0D7A6F] focus:outline-none"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-[#0F2942]">
                Default Posting Title
              </label>
              <input
                type="text"
                value={postingTitle}
                onChange={(e) => setPostingTitle(e.target.value)}
                placeholder="Defaults to template name"
                className="mt-1 w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-xs text-[#0F2942] focus:border-[#0D7A6F] focus:outline-none"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-[#0F2942]">
                Industry
              </label>
              <select
                value={industry}
                onChange={(e) => setIndustry(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-xs text-[#0F2942] focus:border-[#0D7A6F] focus:outline-none"
              >
                {INDUSTRY_OPTIONS.filter((i) => i !== "None").map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-xs font-semibold text-[#0F2942]">
                  Job Type
                </label>
                <select
                  value={jobType}
                  onChange={(e) => setJobType(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#CBD5E1] bg-white px-2.5 py-2 text-xs text-[#0F2942] focus:border-[#0D7A6F] focus:outline-none"
                >
                  {JOB_TYPE_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold text-[#0F2942]">
                  Experience
                </label>
                <select
                  value={workExperience}
                  onChange={(e) => setWorkExperience(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#CBD5E1] bg-white px-2.5 py-2 text-xs text-[#0F2942] focus:border-[#0D7A6F] focus:outline-none"
                >
                  {WORK_EXPERIENCE_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-[#0F2942]">
              Required Skills (comma-separated)
            </label>
            <input
              type="text"
              value={skillsText}
              onChange={(e) => setSkillsText(e.target.value)}
              placeholder="e.g. Playwright, TypeScript, CI/CD"
              className="mt-1 w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-xs text-[#0F2942] focus:border-[#0D7A6F] focus:outline-none"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-[#0F2942]">
              Summary
            </label>
            <textarea
              rows={2}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="Brief job summary..."
              className="mt-1 w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-xs text-[#0F2942] focus:border-[#0D7A6F] focus:outline-none"
            />
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setCreating(false)}
              className="rounded-lg border border-[#CBD5E1] bg-white px-3 py-1.5 text-xs font-medium text-[#0F2942]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-[#0D7A6F] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#0A635A]"
            >
              Save template
            </button>
          </div>
        </form>
      )}

      <div className="mt-4 max-h-[320px] space-y-2 overflow-y-auto pr-1">
        {templates.map((tpl) => (
          <div
            key={tpl.id}
            className="flex flex-col justify-between gap-3 rounded-xl border border-[#E2E8F0] bg-white p-3.5 sm:flex-row sm:items-center"
          >
            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold text-[#0F2942]">
                  {tpl.name}
                </span>
                <span className="rounded bg-[#F1F5F9] px-2 py-0.5 text-[10px] font-semibold text-[#475569]">
                  {tpl.category}
                </span>
              </div>
              <div className="mt-0.5 text-xs text-[#64748B]">
                {tpl.industry} · {tpl.jobType} · {tpl.workExperience}
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  onApplyTemplate(tpl);
                  onClose();
                }}
                className="rounded-lg bg-[#E6F4F1] px-3 py-1.5 text-xs font-semibold text-[#0D7A6F] hover:bg-[#D1FAE5]"
              >
                Use template
              </button>
              {tpl.category === "Custom Templates" && (
                <button
                  type="button"
                  onClick={() => handleDelete(tpl.id)}
                  className="rounded-lg border border-[#E2E8F0] p-1.5 text-[#64748B] hover:bg-[#FEF2F2] hover:text-[#B91C1C]"
                  aria-label={`Delete ${tpl.name}`}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </Modal>
  );
}
