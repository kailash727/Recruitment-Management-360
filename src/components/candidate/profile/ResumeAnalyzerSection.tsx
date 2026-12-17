"use client";

import React, { useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  CheckCircle2,
  FileText,
  Filter,
  RefreshCw,
  SlidersHorizontal,
  Sparkles,
  Trash2,
  Upload,
} from "lucide-react";
import {
  analyzeResumeText,
  extractTextFromResumeFile,
  scoreJobAgainstResume,
} from "@/lib/resumeAnalyzer";
import { useCandidateJobs } from "@/hooks/useRecruitmentQueries";
import type { CandidateProfile, CandidateResumeData } from "@/types/recruitment";

const MAX_BYTES = 2 * 1024 * 1024; // 2MB

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function ResumeAnalyzerSection({
  profile,
  onUpdate,
  onNotify,
}: {
  profile: CandidateProfile;
  onUpdate: (patch: Partial<CandidateProfile>) => void;
  onNotify: (msg: string) => void;
}) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { data: jobs = [] } = useCandidateJobs();

  const [dragActive, setDragActive] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [editingDetails, setEditingDetails] = useState(false);
  const [rawTextDraft, setRawTextDraft] = useState(
    profile.resume?.rawText ?? ""
  );
  const [summaryNoteDraft, setSummaryNoteDraft] = useState(
    profile.resume?.summaryNote ?? ""
  );
  const [minMatchFilter, setMinMatchFilter] = useState<number>(60);

  const resume = profile.resume ?? null;

  const processFile = async (file: File) => {
    setErrorMsg(null);
    const allowedExt = [".doc", ".docx", ".rtf", ".pdf", ".txt"];
    const lower = file.name.toLowerCase();
    if (!allowedExt.some((ext) => lower.endsWith(ext))) {
      setErrorMsg(
        "Unsupported format. Please upload doc, docx, rtf, pdf, or txt."
      );
      return;
    }
    if (file.size > MAX_BYTES) {
      setErrorMsg("File exceeds 2MB limit. Please upload a smaller resume.");
      return;
    }

    const extracted = await extractTextFromResumeFile(file);
    const note = summaryNoteDraft.trim();
    const analyzed = analyzeResumeText(extracted, note, file.name);

    const nextResume: CandidateResumeData = {
      fileName: file.name,
      fileSizeLabel: formatBytes(file.size),
      fileType: file.name.split(".").pop()?.toUpperCase() || "FILE",
      uploadedAt: new Date().toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      }),
      rawText: extracted,
      summaryNote: note,
      analyzed,
    };

    setRawTextDraft(extracted);
    onUpdate({ resume: nextResume });
    if (!extracted) {
      setEditingDetails(true);
      onNotify(
        "Resume uploaded! Add/paste resume text details for deeper keyword matching."
      );
    } else {
      onNotify("Resume uploaded & analyzed for job matching");
    }
  };

  const loadSampleResume = () => {
    const sampleText =
      "Senior Product Designer & Frontend Engineer with 5+ years of experience in Product Design, Design Systems, Figma, UX Research, Accessibility, Prototyping, React, TypeScript, and SQL. Led SaaS onboarding redesigns improving activation by 24% and collaborated with AI & Python teams on LLM workflows.";
    const sampleNote =
      "Targeting Senior Product Designer, Design Systems Lead, and Product Manager roles (Hybrid or Remote).";
    const analyzed = analyzeResumeText(
      sampleText,
      sampleNote,
      "Sophia_Chen_Resume.pdf"
    );
    const nextResume: CandidateResumeData = {
      fileName: "Sophia_Chen_Resume.pdf",
      fileSizeLabel: "248 KB",
      fileType: "PDF",
      uploadedAt: new Date().toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      }),
      rawText: sampleText,
      summaryNote: sampleNote,
      analyzed,
    };
    setRawTextDraft(sampleText);
    setSummaryNoteDraft(sampleNote);
    onUpdate({ resume: nextResume });
    onNotify("Sample resume loaded & analyzed");
  };

  const reanalyzeDetails = (e: React.FormEvent) => {
    e.preventDefault();
    if (!resume) return;
    const analyzed = analyzeResumeText(
      rawTextDraft,
      summaryNoteDraft,
      resume.fileName
    );
    onUpdate({
      resume: {
        ...resume,
        rawText: rawTextDraft,
        summaryNote: summaryNoteDraft,
        analyzed,
      },
    });
    setEditingDetails(false);
    onNotify("Resume analysis & job match % recalculated");
  };

  const scoredJobs = useMemo(() => {
    if (!resume) return [];
    return jobs
      .map((job) => {
        const result = scoreJobAgainstResume(job, resume);
        return { job, ...result };
      })
      .sort((a, b) => b.matchPercent - a.matchPercent);
  }, [jobs, resume]);

  const filteredJobs = useMemo(
    () => scoredJobs.filter((item) => item.matchPercent >= minMatchFilter),
    [scoredJobs, minMatchFilter]
  );

  return (
    <div
      id="section-resume"
      className="scroll-mt-24 rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-2xs sm:p-6 dark:border-slate-800 dark:bg-slate-900"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-bold text-[#0F2942] dark:text-white">
            Resume
          </h2>
          <p className="mt-1 text-xs text-[#64748B] dark:text-slate-400">
            Your resume is the first impression you make on potential employers.
            Upload it below to analyze skills and filter jobs by match %.
          </p>
        </div>

        {!resume && (
          <button
            type="button"
            onClick={loadSampleResume}
            className="text-xs font-semibold text-[#0D7A6F] hover:underline dark:text-teal-400"
          >
            Try sample resume
          </button>
        )}
      </div>

      {/* Upload Dropzone (Image 5) */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragActive(true);
        }}
        onDragLeave={() => setDragActive(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragActive(false);
          const file = e.dataTransfer.files?.[0];
          if (file) void processFile(file);
        }}
        className={`mt-4 flex flex-col items-center justify-center rounded-xl border-2 border-dashed px-4 py-7 text-center transition-colors ${
          dragActive
            ? "border-[#2563EB] bg-[#EFF6FF]/60 dark:border-blue-500 dark:bg-blue-950/30"
            : "border-[#CBD5E1] bg-[#FAFBFD] dark:border-slate-700 dark:bg-slate-800/40"
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".doc,.docx,.rtf,.pdf,.txt"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) void processFile(file);
            e.target.value = "";
          }}
        />

        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="inline-flex items-center gap-2 rounded-full border border-[#2563EB] bg-white px-5 py-2 text-sm font-semibold text-[#2563EB] shadow-2xs transition-colors hover:bg-[#EFF6FF] dark:border-blue-400 dark:bg-slate-900 dark:text-blue-400 dark:hover:bg-slate-800"
        >
          <Upload className="h-4 w-4" />
          {resume ? "Update resume" : "Upload resume"}
        </button>
        <p className="mt-2.5 text-xs text-[#64748B] dark:text-slate-400">
          Supported formats: doc, docx, rtf, pdf, txt up to 2MB
        </p>
        {errorMsg && (
          <p className="mt-2 text-xs font-semibold text-rose-600 dark:text-rose-400">
            {errorMsg}
          </p>
        )}
      </div>

      {/* Uploaded Resume File + Details + Analysis + % Job Filter */}
      {resume && (
        <div className="mt-5 space-y-5">
          {/* File Metadata Strip */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 dark:border-slate-800 dark:bg-slate-800/60">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#EFF6FF] text-[#2563EB] dark:bg-blue-950 dark:text-blue-300">
                <FileText className="h-5 w-5" />
              </div>
              <div>
                <div className="text-sm font-bold text-[#0F2942] dark:text-white">
                  {resume.fileName}
                </div>
                <div className="text-xs text-[#64748B] dark:text-slate-400">
                  {resume.fileType} · {resume.fileSizeLabel} · Uploaded{" "}
                  {resume.uploadedAt}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setRawTextDraft(resume.rawText);
                  setSummaryNoteDraft(resume.summaryNote);
                  setEditingDetails((v) => !v);
                }}
                className="rounded-lg border border-[#E2E8F0] bg-white px-3 py-1.5 text-xs font-semibold text-[#0F2942] hover:bg-[#F1F5F9] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
              >
                {editingDetails ? "Hide details" : "Add / edit resume details"}
              </button>
              <button
                type="button"
                onClick={() => {
                  onUpdate({ resume: null });
                  onNotify("Resume removed");
                }}
                aria-label="Remove resume"
                className="rounded-lg border border-[#E2E8F0] bg-white p-1.5 text-[#64748B] hover:text-rose-600 dark:border-slate-700 dark:bg-slate-900"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Resume Details Editor (for adding extra highlights or reviewing extracted text) */}
          {editingDetails && (
            <form
              onSubmit={reanalyzeDetails}
              className="space-y-3 rounded-xl border border-[#E2E8F0] bg-[#FAFBFD] p-4 dark:border-slate-700 dark:bg-slate-800/40"
            >
              <div>
                <label className="text-xs font-bold text-[#0F2942] dark:text-white">
                  Resume highlights / career target note
                </label>
                <input
                  type="text"
                  value={summaryNoteDraft}
                  onChange={(e) => setSummaryNoteDraft(e.target.value)}
                  placeholder="e.g. Targeting Frontend / Full-Stack / Product Design roles with React, TypeScript, Figma..."
                  className="mt-1 w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-xs text-[#0F2942] focus:border-[#2563EB] focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-[#0F2942] dark:text-white">
                  Resume content analyzed for job matching
                </label>
                <textarea
                  rows={5}
                  value={rawTextDraft}
                  onChange={(e) => setRawTextDraft(e.target.value)}
                  placeholder="Paste or refine your resume skills, projects, and experience text here for exact % matching..."
                  className="mt-1 w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-xs leading-relaxed text-[#0F2942] focus:border-[#2563EB] focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                />
              </div>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditingDetails(false)}
                  className="rounded-lg border border-[#E2E8F0] px-3 py-1.5 text-xs font-semibold text-[#475569] dark:border-slate-700 dark:text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#2563EB] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#1D4ED8]"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  Analyze &amp; update % match
                </button>
              </div>
            </form>
          )}

          {/* Resume Analysis Summary */}
          <div className="rounded-xl border border-[#E2E8F0] p-4 dark:border-slate-800">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-[#0D7A6F]" />
                <h3 className="text-sm font-bold text-[#0F2942] dark:text-white">
                  Resume Analysis Report
                </h3>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-[#E6F4F1] px-3 py-1 text-xs font-bold text-[#0D7A6F] dark:bg-teal-950/70 dark:text-teal-300">
                  ATS Score: {resume.analyzed.atsScore}%
                </span>
                <span className="rounded-full bg-[#EFF6FF] px-3 py-1 text-xs font-semibold text-[#1D4ED8] dark:bg-blue-950/60 dark:text-blue-300">
                  {resume.analyzed.experienceLevel}
                </span>
              </div>
            </div>

            {/* Detected Skills */}
            <div className="mt-3">
              <div className="text-xs font-semibold text-[#475569] dark:text-slate-300">
                Skills extracted from your resume (
                {resume.analyzed.detectedSkills.length})
              </div>
              {resume.analyzed.detectedSkills.length === 0 ? (
                <p className="mt-1 text-xs text-amber-700 dark:text-amber-300">
                  No standard skill keywords extracted automatically. Click
                  &ldquo;Add / edit resume details&rdquo; above to paste your
                  resume summary and skills.
                </p>
              ) : (
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {resume.analyzed.detectedSkills.map((skill) => (
                    <span
                      key={skill}
                      className="rounded-full bg-[#E6F4F1] px-2.5 py-0.5 text-[11px] font-semibold text-[#0D7A6F] dark:bg-teal-950/60 dark:text-teal-300"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Strengths & Suggestions */}
            <div className="mt-4 grid grid-cols-1 gap-3 border-t border-[#F1F5F9] pt-3 text-xs sm:grid-cols-2 dark:border-slate-800">
              <div>
                <div className="font-semibold text-[#0F2942] dark:text-slate-200">
                  Strengths
                </div>
                <ul className="mt-1 space-y-1 text-[#475569] dark:text-slate-400">
                  {resume.analyzed.strengths.map((s) => (
                    <li key={s} className="flex items-start gap-1.5">
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                      <span>{s}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <div className="font-semibold text-[#0F2942] dark:text-slate-200">
                  Suggestions to raise match %
                </div>
                <ul className="mt-1 list-disc space-y-1 pl-4 text-[#64748B] dark:text-slate-400">
                  {resume.analyzed.suggestions.length > 0 ? (
                    resume.analyzed.suggestions.map((tip) => (
                      <li key={tip}>{tip}</li>
                    ))
                  ) : (
                    <li>Your resume is well-aligned for target roles.</li>
                  )}
                </ul>
              </div>
            </div>
          </div>

          {/* Resume-Only % Job Filter Process */}
          <div className="rounded-xl border border-[#2563EB]/30 bg-[#F8FAFF] p-4 dark:border-blue-900/60 dark:bg-blue-950/20">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <div className="flex items-center gap-2">
                  <SlidersHorizontal className="h-4 w-4 text-[#2563EB]" />
                  <h3 className="text-sm font-bold text-[#0F2942] dark:text-white">
                    Resume-Based Job Filter Process (%)
                  </h3>
                </div>
                <p className="mt-0.5 text-xs text-[#64748B] dark:text-slate-400">
                  Jobs below are scored exclusively from your uploaded resume.
                  Adjust the minimum % threshold to filter opportunities.
                </p>
              </div>

              <Link
                href={`/candidate/jobs?minMatch=${minMatchFilter}`}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-[#2563EB] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#1D4ED8]"
              >
                <Filter className="h-3.5 w-3.5" />
                Open in Browse Jobs (≥ {minMatchFilter}%)
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            {/* Slider + Preset % Pills */}
            <div className="mt-4 rounded-xl bg-white p-3.5 dark:bg-slate-900">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[#0F2942] dark:text-slate-200">
                  Minimum resume match:{" "}
                  <strong className="text-[#2563EB] dark:text-blue-400">
                    {minMatchFilter}%
                  </strong>
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {[0, 50, 60, 75, 85].map((pct) => (
                    <button
                      key={pct}
                      type="button"
                      onClick={() => setMinMatchFilter(pct)}
                      className={`rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                        minMatchFilter === pct
                          ? "bg-[#2563EB] text-white"
                          : "border border-[#E2E8F0] bg-[#F8FAFC] text-[#475569] hover:border-[#2563EB] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                      }`}
                    >
                      {pct === 0 ? "All" : `${pct}%+`}
                    </button>
                  ))}
                </div>
              </div>
              <input
                type="range"
                min={0}
                max={95}
                step={5}
                value={minMatchFilter}
                onChange={(e) => setMinMatchFilter(Number(e.target.value))}
                aria-label="Minimum resume match percentage"
                className="mt-2.5 w-full accent-[#2563EB]"
              />
              <div className="mt-1 flex justify-between text-[11px] text-[#64748B] dark:text-slate-400">
                <span>0% (All {scoredJobs.length} jobs)</span>
                <span>
                  {filteredJobs.length} of {scoredJobs.length} jobs match ≥{" "}
                  {minMatchFilter}%
                </span>
                <span>95%</span>
              </div>
            </div>

            {/* Filtered Job Match Results */}
            <div className="mt-4 space-y-2.5">
              {filteredJobs.length === 0 ? (
                <div className="rounded-xl bg-white p-4 text-center text-xs text-[#64748B] dark:bg-slate-900 dark:text-slate-400">
                  No jobs match ≥ {minMatchFilter}%. Lower the slider or add more
                  skills to your resume details.
                </div>
              ) : (
                filteredJobs.map(
                  ({ job, matchPercent, matchedKeywords, missingKeywords }) => (
                    <div
                      key={job.id}
                      className="flex flex-col justify-between gap-3 rounded-xl border border-[#E2E8F0] bg-white p-3.5 sm:flex-row sm:items-center dark:border-slate-800 dark:bg-slate-900"
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-bold text-[#0F2942] dark:text-white">
                            {job.title}
                          </span>
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                              matchPercent >= 80
                                ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300"
                                : matchPercent >= 60
                                ? "bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300"
                                : "bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300"
                            }`}
                          >
                            {matchPercent}% Resume match
                          </span>
                        </div>
                        <div className="mt-0.5 text-xs text-[#64748B] dark:text-slate-400">
                          {job.company} · {job.location} · {job.workMode} ·{" "}
                          {job.salaryRange}
                        </div>

                        <div className="mt-2 flex flex-wrap gap-1.5 text-[11px]">
                          {matchedKeywords.slice(0, 4).map((kw) => (
                            <span
                              key={kw}
                              className="rounded bg-[#E6F4F1] px-2 py-0.5 font-medium text-[#0D7A6F] dark:bg-teal-950/60 dark:text-teal-300"
                            >
                              ✓ {kw}
                            </span>
                          ))}
                          {missingKeywords.slice(0, 2).map((kw) => (
                            <span
                              key={kw}
                              className="rounded border border-[#E2E8F0] px-2 py-0.5 text-[#64748B] dark:border-slate-700 dark:text-slate-400"
                            >
                              + {kw}
                            </span>
                          ))}
                        </div>
                      </div>

                      <Link
                        href={`/candidate/jobs/${job.id}`}
                        className="shrink-0 self-start rounded-lg border border-[#E2E8F0] px-3 py-1.5 text-xs font-semibold text-[#0F2942] hover:bg-[#F8FAFC] sm:self-center dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                      >
                        View job
                      </Link>
                    </div>
                  )
                )
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
