"use client";

import React, { useState } from "react";
import { Pencil, Plus, Trash2, X } from "lucide-react";
import { Modal } from "@/components/Modal";
import type { CandidateProfile } from "@/types/recruitment";

export const PROFILE_QUICK_LINKS = [
  { id: "section-preferences", label: "Preference", hasAdd: true },
  { id: "section-education", label: "Education", hasAdd: false },
  { id: "section-skills", label: "Key skills", hasAdd: false },
  { id: "section-languages", label: "Languages", hasAdd: false },
  { id: "section-internships", label: "Internships", hasAdd: false },
  { id: "section-projects", label: "Projects", hasAdd: false },
  { id: "section-summary", label: "Profile summary", hasAdd: true },
  { id: "section-accomplishments", label: "Accomplishments", hasAdd: false },
  { id: "section-exams", label: "Competitive exams", hasAdd: false },
  { id: "section-employment", label: "Employment", hasAdd: false },
  { id: "section-academic", label: "Academic achievements", hasAdd: false },
  { id: "section-resume", label: "Resume", hasAdd: false },
];

type ActiveModalType =
  | null
  | "preferences"
  | "education"
  | "graduation"
  | "classXII"
  | "classX"
  | "skills"
  | "languages"
  | "internships"
  | "projects"
  | "summary"
  | "certifications"
  | "awards"
  | "clubs"
  | "exams"
  | "employment"
  | "academic";

function SectionCard({
  id,
  children,
}: {
  id: string;
  children: React.ReactNode;
}) {
  return (
    <div
      id={id}
      className="scroll-mt-24 rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-2xs sm:p-6 dark:border-slate-800 dark:bg-slate-900"
    >
      {children}
    </div>
  );
}

export function ProfileSectionsColumn({
  profile,
  onUpdate,
  onNotify,
  resumeSection,
}: {
  profile: CandidateProfile;
  onUpdate: (patch: Partial<CandidateProfile>) => void;
  onNotify: (msg: string) => void;
  resumeSection: React.ReactNode;
}) {
  const [modal, setModal] = useState<ActiveModalType>(null);

  // Draft states for modals
  const [jobTypeDraft, setJobTypeDraft] = useState("");
  const [availabilityDraft, setAvailabilityDraft] = useState("");
  const [prefLocDraft, setPrefLocDraft] = useState("");

  const [degreeDraft, setDegreeDraft] = useState("");
  const [schoolDraft, setSchoolDraft] = useState("");
  const [eduDetailDraft, setEduDetailDraft] = useState("");

  const [skillInput, setSkillInput] = useState("");
  const [langName, setLangName] = useState("");
  const [langProf, setLangProf] = useState("Fluent");

  const [internCompany, setInternCompany] = useState("");
  const [internRole, setInternRole] = useState("");
  const [internDuration, setInternDuration] = useState("");
  const [internDesc, setInternDesc] = useState("");

  const [projTitle, setProjTitle] = useState("");
  const [projSub, setProjSub] = useState("");

  const [summaryDraft, setSummaryDraft] = useState("");
  const [portfolioDraft, setPortfolioDraft] = useState("");
  const [githubDraft, setGithubDraft] = useState("");
  const [linkedinDraft, setLinkedinDraft] = useState("");

  const [singleTextDraft, setSingleTextDraft] = useState("");
  const [examName, setExamName] = useState("");
  const [examYear, setExamYear] = useState("");
  const [examScore, setExamScore] = useState("");

  const [empRole, setEmpRole] = useState("");
  const [empCompany, setEmpCompany] = useState("");
  const [empPeriod, setEmpPeriod] = useState("");
  const [empDesc, setEmpDesc] = useState("");

  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const openModal = (type: ActiveModalType) => {
    if (type === "preferences") {
      setJobTypeDraft(profile.careerPreferences?.jobType ?? "Full-time");
      setAvailabilityDraft(profile.careerPreferences?.availability ?? "");
      setPrefLocDraft(profile.careerPreferences?.preferredLocation ?? "");
    } else if (type === "education") {
      setDegreeDraft(profile.education.degree);
      setSchoolDraft(profile.education.school);
    } else if (type === "graduation") {
      setEduDetailDraft(profile.educationDetails?.graduation ?? "");
    } else if (type === "classXII") {
      setEduDetailDraft(profile.educationDetails?.classXII ?? "");
    } else if (type === "classX") {
      setEduDetailDraft(profile.educationDetails?.classX ?? "");
    } else if (type === "summary") {
      setSummaryDraft(profile.bio);
      setPortfolioDraft(profile.portfolio);
      setGithubDraft(profile.github);
      setLinkedinDraft(profile.linkedin);
    } else {
      setSingleTextDraft("");
      setSkillInput("");
      setLangName("");
      setInternCompany("");
      setInternRole("");
      setInternDuration("");
      setInternDesc("");
      setProjTitle("");
      setProjSub("");
      setExamName("");
      setExamYear("");
      setExamScore("");
      setEmpRole("");
      setEmpCompany("");
      setEmpPeriod("");
      setEmpDesc("");
    }
    setModal(type);
  };

  return (
    <div className="mt-6">
      {/* Mobile/Tablet Quick Links Bar */}
      <div className="mb-4 flex gap-2 overflow-x-auto pb-2 lg:hidden">
        {PROFILE_QUICK_LINKS.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => scrollTo(item.id)}
            className="shrink-0 rounded-full border border-[#E2E8F0] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#334155] hover:border-[#2563EB] hover:text-[#2563EB] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[260px_1fr]">
        {/* Left Sticky Quick Links Card (Image 2, 3, 4, 5) */}
        <aside className="hidden rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-2xs lg:sticky lg:top-20 lg:block dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-base font-bold text-[#0F2942] dark:text-white">
            Quick links
          </h2>
          <nav className="mt-3 space-y-1">
            {PROFILE_QUICK_LINKS.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between rounded-lg px-2 py-2 text-sm hover:bg-[#F8FAFC] dark:hover:bg-slate-800/70"
              >
                <button
                  type="button"
                  onClick={() => scrollTo(item.id)}
                  className="text-left font-medium text-[#334155] hover:text-[#0F2942] dark:text-slate-300 dark:hover:text-white"
                >
                  {item.label}
                </button>
                {item.hasAdd && (
                  <button
                    type="button"
                    onClick={() =>
                      openModal(
                        item.id === "section-preferences"
                          ? "preferences"
                          : "summary"
                      )
                    }
                    className="text-xs font-semibold text-[#2563EB] hover:underline dark:text-blue-400"
                  >
                    Add
                  </button>
                )}
              </div>
            ))}
          </nav>
        </aside>

        {/* Right Column: All Profile Sections */}
        <div className="min-w-0 space-y-5">
          {/* 1. Your career preferences */}
          <SectionCard id="section-preferences">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-[#0F2942] dark:text-white">
                Your career preferences
              </h2>
              <button
                type="button"
                onClick={() => openModal("preferences")}
                className="text-sm font-semibold text-[#2563EB] hover:underline dark:text-blue-400"
              >
                {profile.careerPreferences?.jobType ? "Edit" : "Add"}
              </button>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
              <div>
                <div className="text-xs text-[#64748B] dark:text-slate-400">
                  Preferred job type
                </div>
                {profile.careerPreferences?.jobType ? (
                  <div className="mt-1 font-semibold text-[#0F2942] dark:text-slate-100">
                    {profile.careerPreferences.jobType}
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => openModal("preferences")}
                    className="mt-1 text-sm font-semibold text-[#2563EB] hover:underline dark:text-blue-400"
                  >
                    Add desired job type
                  </button>
                )}
              </div>

              <div>
                <div className="text-xs text-[#64748B] dark:text-slate-400">
                  Availability to work
                </div>
                {profile.careerPreferences?.availability ? (
                  <div className="mt-1 font-semibold text-[#0F2942] dark:text-slate-100">
                    {profile.careerPreferences.availability}
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => openModal("preferences")}
                    className="mt-1 text-sm font-semibold text-[#2563EB] hover:underline dark:text-blue-400"
                  >
                    Add work availability
                  </button>
                )}
              </div>

              <div className="sm:col-span-2">
                <div className="text-xs text-[#64748B] dark:text-slate-400">
                  Preferred location
                </div>
                {profile.careerPreferences?.preferredLocation ? (
                  <div className="mt-1 font-semibold text-[#0F2942] dark:text-slate-100">
                    {profile.careerPreferences.preferredLocation}
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => openModal("preferences")}
                    className="mt-1 text-sm font-semibold text-[#2563EB] hover:underline dark:text-blue-400"
                  >
                    Add preferred work location
                  </button>
                )}
              </div>
            </div>
          </SectionCard>

          {/* 2. Education */}
          <SectionCard id="section-education">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-[#0F2942] dark:text-white">
                Education
              </h2>
              <button
                type="button"
                onClick={() => openModal("education")}
                className="text-sm font-semibold text-[#2563EB] hover:underline dark:text-blue-400"
              >
                Add
              </button>
            </div>

            <div className="mt-4 space-y-4">
              <div>
                <div className="flex items-center gap-2 text-sm font-bold text-[#0F2942] dark:text-white">
                  <span>
                    {profile.education.degree} from {profile.education.school}
                  </span>
                  <button
                    type="button"
                    onClick={() => openModal("education")}
                    aria-label="Edit primary education"
                    className="text-[#64748B] hover:text-[#0F2942] dark:text-slate-400 dark:hover:text-white"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                </div>
                <div className="mt-0.5 text-xs text-[#64748B] dark:text-slate-400">
                  {profile.educationDetails?.graduation ||
                    "Graduating details added"}
                </div>
              </div>

              <div>
                <button
                  type="button"
                  onClick={() => openModal("graduation")}
                  className="text-sm font-semibold text-[#2563EB] hover:underline dark:text-blue-400"
                >
                  {profile.educationDetails?.graduation
                    ? "Edit Graduation Details"
                    : "Add Graduation Details"}
                </button>
                <div className="text-xs text-[#64748B] dark:text-slate-400">
                  {profile.educationDetails?.graduation ||
                    "Passing Year, Course Type"}
                </div>
              </div>

              <div>
                <button
                  type="button"
                  onClick={() => openModal("classXII")}
                  className="text-sm font-semibold text-[#2563EB] hover:underline dark:text-blue-400"
                >
                  {profile.educationDetails?.classXII
                    ? "Edit Class XII Details"
                    : "Add Class XII Details"}
                </button>
                <div className="text-xs text-[#64748B] dark:text-slate-400">
                  {profile.educationDetails?.classXII ||
                    "Scored Percentage, Passed out in Passing Year"}
                </div>
              </div>

              <div>
                <button
                  type="button"
                  onClick={() => openModal("classX")}
                  className="text-sm font-semibold text-[#2563EB] hover:underline dark:text-blue-400"
                >
                  {profile.educationDetails?.classX
                    ? "Edit Class X Details"
                    : "Add Class X Details"}
                </button>
                <div className="text-xs text-[#64748B] dark:text-slate-400">
                  {profile.educationDetails?.classX ||
                    "Scored Percentage, Passed out in Passing Year"}
                </div>
              </div>
            </div>
          </SectionCard>

          {/* 3. Key skills */}
          <SectionCard id="section-skills">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-[#0F2942] dark:text-white">
                  Key skills
                </h2>
                <button
                  type="button"
                  onClick={() => openModal("skills")}
                  aria-label="Edit key skills"
                  className="text-[#64748B] hover:text-[#0F2942] dark:text-slate-400 dark:hover:text-white"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
              </div>
              <button
                type="button"
                onClick={() => openModal("skills")}
                className="text-sm font-semibold text-[#2563EB] hover:underline dark:text-blue-400"
              >
                Add
              </button>
            </div>

            <div className="mt-3 flex flex-wrap gap-2">
              {profile.skills.map((skill) => (
                <span
                  key={skill}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-1 text-xs font-medium text-[#0F2942] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                >
                  {skill}
                  <button
                    type="button"
                    onClick={() => {
                      onUpdate({
                        skills: profile.skills.filter((s) => s !== skill),
                      });
                      onNotify(`Removed skill: ${skill}`);
                    }}
                    aria-label={`Remove ${skill}`}
                    className="text-[#64748B] hover:text-rose-600"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              ))}
            </div>
          </SectionCard>

          {/* 4. Languages */}
          <SectionCard id="section-languages">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-[#0F2942] dark:text-white">
                Languages
              </h2>
              <button
                type="button"
                onClick={() => openModal("languages")}
                className="text-sm font-semibold text-[#2563EB] hover:underline dark:text-blue-400"
              >
                Add
              </button>
            </div>

            {(profile.languages?.length ?? 0) === 0 ? (
              <p className="mt-2 text-xs text-[#64748B] dark:text-slate-400">
                Talk about the languages that you can speak, read or write
              </p>
            ) : (
              <div className="mt-3 flex flex-wrap gap-2">
                {profile.languages?.map((lang) => (
                  <span
                    key={lang.name}
                    className="inline-flex items-center gap-2 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-800"
                  >
                    <span className="font-semibold text-[#0F2942] dark:text-white">
                      {lang.name}
                    </span>
                    <span className="text-[#64748B] dark:text-slate-400">
                      · {lang.proficiency}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        onUpdate({
                          languages: profile.languages?.filter(
                            (l) => l.name !== lang.name
                          ),
                        });
                      }}
                      aria-label={`Remove ${lang.name}`}
                      className="text-[#64748B] hover:text-rose-600"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </SectionCard>

          {/* 5. Internships */}
          <SectionCard id="section-internships">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-[#0F2942] dark:text-white">
                Internships
              </h2>
              <button
                type="button"
                onClick={() => openModal("internships")}
                className="text-sm font-semibold text-[#2563EB] hover:underline dark:text-blue-400"
              >
                Add
              </button>
            </div>

            {(profile.internships?.length ?? 0) === 0 ? (
              <p className="mt-2 text-xs text-[#64748B] dark:text-slate-400">
                Talk about the company you interned at, what projects you
                undertook and what special skills you learned
              </p>
            ) : (
              <div className="mt-3 space-y-3">
                {profile.internships?.map((intern) => (
                  <div
                    key={intern.id}
                    className="flex items-start justify-between gap-3 rounded-xl bg-[#F8FAFC] p-3.5 dark:bg-slate-800/60"
                  >
                    <div>
                      <div className="text-sm font-bold text-[#0F2942] dark:text-white">
                        {intern.role} · {intern.company}
                      </div>
                      <div className="text-xs text-[#64748B] dark:text-slate-400">
                        {intern.duration}
                      </div>
                      <p className="mt-1 text-xs text-[#475569] dark:text-slate-300">
                        {intern.description}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        onUpdate({
                          internships: profile.internships?.filter(
                            (i) => i.id !== intern.id
                          ),
                        })
                      }
                      aria-label="Delete internship"
                      className="text-[#64748B] hover:text-rose-600"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </SectionCard>

          {/* 6. Projects */}
          <SectionCard id="section-projects">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-[#0F2942] dark:text-white">
                Projects
              </h2>
              <button
                type="button"
                onClick={() => openModal("projects")}
                className="text-sm font-semibold text-[#2563EB] hover:underline dark:text-blue-400"
              >
                Add
              </button>
            </div>

            {profile.projects.length === 0 ? (
              <p className="mt-2 text-xs text-[#64748B] dark:text-slate-400">
                Talk about your projects that made you proud and contributed to
                your learnings
              </p>
            ) : (
              <div className="mt-3 space-y-2.5">
                {profile.projects.map((p) => (
                  <div
                    key={p.title}
                    className="flex items-center justify-between rounded-xl bg-[#F8FAFC] px-3.5 py-2.5 text-xs dark:bg-slate-800/60"
                  >
                    <div>
                      <span className="font-bold text-[#0F2942] dark:text-white">
                        {p.title}
                      </span>{" "}
                      <span className="text-[#64748B] dark:text-slate-400">
                        · {p.subtitle}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        onUpdate({
                          projects: profile.projects.filter(
                            (item) => item.title !== p.title
                          ),
                        })
                      }
                      aria-label={`Remove ${p.title}`}
                      className="text-[#64748B] hover:text-rose-600"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </SectionCard>

          {/* 7. Profile summary & links */}
          <SectionCard id="section-summary">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-[#0F2942] dark:text-white">
                Profile summary
              </h2>
              <button
                type="button"
                onClick={() => openModal("summary")}
                className="text-sm font-semibold text-[#2563EB] hover:underline dark:text-blue-400"
              >
                {profile.bio ? "Edit" : "Add"}
              </button>
            </div>

            <p className="mt-2 text-xs leading-relaxed text-[#475569] dark:text-slate-300">
              {profile.bio ||
                "Summarize your strengths, domain focus, and career goals for recruiters."}
            </p>
            <div className="mt-3 flex flex-wrap gap-3 text-xs font-medium text-[#0D7A6F] dark:text-teal-400">
              {profile.portfolio && <span>Portfolio · {profile.portfolio}</span>}
              {profile.github && <span>GitHub · {profile.github}</span>}
              {profile.linkedin && <span>LinkedIn · {profile.linkedin}</span>}
            </div>
          </SectionCard>

          {/* 8. Accomplishments (Image 4) */}
          <SectionCard id="section-accomplishments">
            <h2 className="text-base font-bold text-[#0F2942] dark:text-white">
              Accomplishments
            </h2>

            <div className="mt-4 divide-y divide-[#F1F5F9] dark:divide-slate-800">
              {/* Certifications */}
              <div className="pb-4">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-sm font-bold text-[#0F2942] dark:text-white">
                      Certifications
                    </div>
                    <p className="mt-0.5 text-xs text-[#64748B] dark:text-slate-400">
                      Talk about any certified courses that you completed
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => openModal("certifications")}
                    className="text-sm font-semibold text-[#2563EB] hover:underline dark:text-blue-400"
                  >
                    Add
                  </button>
                </div>
                {profile.certifications.length > 0 && (
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {profile.certifications.map((cert) => (
                      <span
                        key={cert}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-[#F8FAFC] px-3 py-1 text-xs font-medium text-[#0F2942] dark:bg-slate-800 dark:text-slate-200"
                      >
                        {cert}
                        <button
                          type="button"
                          onClick={() =>
                            onUpdate({
                              certifications: profile.certifications.filter(
                                (c) => c !== cert
                              ),
                            })
                          }
                          className="text-[#64748B] hover:text-rose-600"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Awards */}
              <div className="py-4">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-sm font-bold text-[#0F2942] dark:text-white">
                      Awards
                    </div>
                    <p className="mt-0.5 text-xs text-[#64748B] dark:text-slate-400">
                      Talk about any special recognitions that you received that
                      makes you proud
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => openModal("awards")}
                    className="text-sm font-semibold text-[#2563EB] hover:underline dark:text-blue-400"
                  >
                    Add
                  </button>
                </div>
                {(profile.accomplishments?.awards.length ?? 0) > 0 && (
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {profile.accomplishments?.awards.map((award) => (
                      <span
                        key={award}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-[#F8FAFC] px-3 py-1 text-xs font-medium text-[#0F2942] dark:bg-slate-800 dark:text-slate-200"
                      >
                        {award}
                        <button
                          type="button"
                          onClick={() =>
                            onUpdate({
                              accomplishments: {
                                awards:
                                  profile.accomplishments?.awards.filter(
                                    (a) => a !== award
                                  ) ?? [],
                                clubs: profile.accomplishments?.clubs ?? [],
                              },
                            })
                          }
                          className="text-[#64748B] hover:text-rose-600"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Club & committees */}
              <div className="pt-4">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-sm font-bold text-[#0F2942] dark:text-white">
                      Club &amp; committees
                    </div>
                    <p className="mt-0.5 text-xs text-[#64748B] dark:text-slate-400">
                      Add details of position of responsibilities that you have
                      held
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => openModal("clubs")}
                    className="text-sm font-semibold text-[#2563EB] hover:underline dark:text-blue-400"
                  >
                    Add
                  </button>
                </div>
                {(profile.accomplishments?.clubs.length ?? 0) > 0 && (
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {profile.accomplishments?.clubs.map((club) => (
                      <span
                        key={club}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-[#F8FAFC] px-3 py-1 text-xs font-medium text-[#0F2942] dark:bg-slate-800 dark:text-slate-200"
                      >
                        {club}
                        <button
                          type="button"
                          onClick={() =>
                            onUpdate({
                              accomplishments: {
                                awards: profile.accomplishments?.awards ?? [],
                                clubs:
                                  profile.accomplishments?.clubs.filter(
                                    (c) => c !== club
                                  ) ?? [],
                              },
                            })
                          }
                          className="text-[#64748B] hover:text-rose-600"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </SectionCard>

          {/* 9. Competitive exams */}
          <SectionCard id="section-exams">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-[#0F2942] dark:text-white">
                Competitive exams
              </h2>
              <button
                type="button"
                onClick={() => openModal("exams")}
                className="text-sm font-semibold text-[#2563EB] hover:underline dark:text-blue-400"
              >
                Add
              </button>
            </div>

            {(profile.competitiveExams?.length ?? 0) === 0 ? (
              <p className="mt-2 text-xs text-[#64748B] dark:text-slate-400">
                Talk about any competitive exam that you appeared for and the
                rank received
              </p>
            ) : (
              <div className="mt-3 space-y-2">
                {profile.competitiveExams?.map((ex) => (
                  <div
                    key={ex.id}
                    className="flex items-center justify-between rounded-xl bg-[#F8FAFC] px-3.5 py-2.5 text-xs dark:bg-slate-800/60"
                  >
                    <div>
                      <span className="font-bold text-[#0F2942] dark:text-white">
                        {ex.exam}
                      </span>{" "}
                      <span className="text-[#64748B] dark:text-slate-400">
                        · {ex.year} · Score/Rank: {ex.score}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        onUpdate({
                          competitiveExams: profile.competitiveExams?.filter(
                            (item) => item.id !== ex.id
                          ),
                        })
                      }
                      className="text-[#64748B] hover:text-rose-600"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </SectionCard>

          {/* 10. Employment */}
          <SectionCard id="section-employment">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-[#0F2942] dark:text-white">
                Employment
              </h2>
              <button
                type="button"
                onClick={() => openModal("employment")}
                className="text-sm font-semibold text-[#2563EB] hover:underline dark:text-blue-400"
              >
                Add
              </button>
            </div>

            {profile.workExperience.length === 0 ? (
              <p className="mt-2 text-xs text-[#64748B] dark:text-slate-400">
                Talk about the company you worked at, your designation and
                describe what all you did there
              </p>
            ) : (
              <div className="mt-3 space-y-4">
                {profile.workExperience.map((exp) => (
                  <div
                    key={`${exp.company}-${exp.role}`}
                    className="flex items-start justify-between gap-3 rounded-xl bg-[#F8FAFC] p-3.5 dark:bg-slate-800/60"
                  >
                    <div>
                      <div className="text-sm font-bold text-[#0F2942] dark:text-white">
                        {exp.role} · {exp.company}
                      </div>
                      <div className="text-xs text-[#64748B] dark:text-slate-400">
                        {exp.period}
                      </div>
                      <p className="mt-1 text-xs text-[#475569] dark:text-slate-300">
                        {exp.description}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        onUpdate({
                          workExperience: profile.workExperience.filter(
                            (w) =>
                              !(w.company === exp.company && w.role === exp.role)
                          ),
                        })
                      }
                      aria-label={`Remove ${exp.role}`}
                      className="text-[#64748B] hover:text-rose-600"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </SectionCard>

          {/* 11. Academic achievements */}
          <SectionCard id="section-academic">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-[#0F2942] dark:text-white">
                Academic achievements
              </h2>
              <button
                type="button"
                onClick={() => openModal("academic")}
                className="text-sm font-semibold text-[#2563EB] hover:underline dark:text-blue-400"
              >
                Add
              </button>
            </div>

            {(profile.academicAchievements?.length ?? 0) === 0 ? (
              <p className="mt-2 text-xs text-[#64748B] dark:text-slate-400">
                Talk about any academic achievement whether in college or school
                that deserves a mention
              </p>
            ) : (
              <div className="mt-3 space-y-2">
                {profile.academicAchievements?.map((ach) => (
                  <div
                    key={ach}
                    className="flex items-center justify-between rounded-xl bg-[#F8FAFC] px-3.5 py-2 text-xs text-[#0F2942] dark:bg-slate-800/60 dark:text-slate-200"
                  >
                    <span>{ach}</span>
                    <button
                      type="button"
                      onClick={() =>
                        onUpdate({
                          academicAchievements:
                            profile.academicAchievements?.filter(
                              (a) => a !== ach
                            ),
                        })
                      }
                      className="text-[#64748B] hover:text-rose-600"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </SectionCard>

          {/* 12. Resume Upload + Analysis & % Job Filter (Image 5 + User Request) */}
          {resumeSection}
        </div>
      </div>

      {/* Section Modals */}
      <Modal
        open={modal !== null}
        onClose={() => setModal(null)}
        maxWidth="max-w-[480px]"
      >
        {modal === "preferences" && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              onUpdate({
                careerPreferences: {
                  jobType: jobTypeDraft,
                  availability: availabilityDraft,
                  preferredLocation: prefLocDraft,
                },
              });
              setModal(null);
              onNotify("Career preferences updated");
            }}
            className="space-y-3"
          >
            <h3 className="text-lg font-bold text-[#0F2942] dark:text-white">
              Your career preferences
            </h3>
            <div>
              <label className="text-xs font-semibold text-[#475569] dark:text-slate-300">
                Preferred job type
              </label>
              <select
                value={jobTypeDraft}
                onChange={(e) => setJobTypeDraft(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              >
                <option value="Full-time">Full-time</option>
                <option value="Internship">Internship</option>
                <option value="Part-time">Part-time</option>
                <option value="Contractual">Contractual</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-semibold text-[#475569] dark:text-slate-300">
                Availability to work
              </label>
              <input
                type="text"
                value={availabilityDraft}
                onChange={(e) => setAvailabilityDraft(e.target.value)}
                placeholder="e.g. Immediate, 15 days, 1 month"
                className="mt-1 w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-[#475569] dark:text-slate-300">
                Preferred work location
              </label>
              <input
                type="text"
                value={prefLocDraft}
                onChange={(e) => setPrefLocDraft(e.target.value)}
                placeholder="e.g. Chennai, Bengaluru, Remote"
                className="mt-1 w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setModal(null)}
                className="rounded-lg border border-[#E2E8F0] px-4 py-2 text-sm font-semibold text-[#475569] dark:border-slate-700 dark:text-slate-300"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-lg bg-[#2563EB] px-4 py-2 text-sm font-semibold text-white hover:bg-[#1D4ED8]"
              >
                Save
              </button>
            </div>
          </form>
        )}

        {modal === "education" && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              onUpdate({
                education: {
                  degree: degreeDraft.trim() || profile.education.degree,
                  school: schoolDraft.trim() || profile.education.school,
                },
              });
              setModal(null);
              onNotify("Education updated");
            }}
            className="space-y-3"
          >
            <h3 className="text-lg font-bold text-[#0F2942] dark:text-white">
              Education
            </h3>
            <div>
              <label className="text-xs font-semibold text-[#475569] dark:text-slate-300">
                Degree &amp; Specialization
              </label>
              <input
                type="text"
                value={degreeDraft}
                onChange={(e) => setDegreeDraft(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-[#475569] dark:text-slate-300">
                College / University
              </label>
              <input
                type="text"
                value={schoolDraft}
                onChange={(e) => setSchoolDraft(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setModal(null)}
                className="rounded-lg border border-[#E2E8F0] px-4 py-2 text-sm font-semibold text-[#475569] dark:border-slate-700 dark:text-slate-300"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-lg bg-[#2563EB] px-4 py-2 text-sm font-semibold text-white hover:bg-[#1D4ED8]"
              >
                Save
              </button>
            </div>
          </form>
        )}

        {(modal === "graduation" ||
          modal === "classXII" ||
          modal === "classX") && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              onUpdate({
                educationDetails: {
                  ...profile.educationDetails,
                  [modal]: eduDetailDraft.trim(),
                },
              });
              setModal(null);
              onNotify("Education details saved");
            }}
            className="space-y-3"
          >
            <h3 className="text-lg font-bold text-[#0F2942] dark:text-white">
              {modal === "graduation"
                ? "Graduation Details"
                : modal === "classXII"
                ? "Class XII Details"
                : "Class X Details"}
            </h3>
            <input
              type="text"
              value={eduDetailDraft}
              onChange={(e) => setEduDetailDraft(e.target.value)}
              placeholder={
                modal === "graduation"
                  ? "e.g. Graduating in 2029, Full Time · 8.9 CGPA"
                  : "e.g. 92.4% · Passed out in 2025"
              }
              className="w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setModal(null)}
                className="rounded-lg border border-[#E2E8F0] px-4 py-2 text-sm font-semibold text-[#475569] dark:border-slate-700 dark:text-slate-300"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-lg bg-[#2563EB] px-4 py-2 text-sm font-semibold text-white hover:bg-[#1D4ED8]"
              >
                Save
              </button>
            </div>
          </form>
        )}

        {modal === "skills" && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const clean = skillInput.trim();
              if (!clean) return;
              if (!profile.skills.includes(clean)) {
                onUpdate({ skills: [...profile.skills, clean] });
                onNotify(`Added skill: ${clean}`);
              }
              setSkillInput("");
              setModal(null);
            }}
            className="space-y-3"
          >
            <h3 className="text-lg font-bold text-[#0F2942] dark:text-white">
              Add key skill
            </h3>
            <input
              type="text"
              value={skillInput}
              onChange={(e) => setSkillInput(e.target.value)}
              placeholder="e.g. Java, Python, React, Figma, SQL"
              className="w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
            <div className="flex flex-wrap gap-1.5">
              {["Java", "Python", "React", "TypeScript", "SQL", "Figma", "AWS"].map(
                (s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setSkillInput(s)}
                    className="rounded-full border border-[#E2E8F0] px-2.5 py-1 text-xs text-[#475569] hover:border-[#2563EB] dark:border-slate-700 dark:text-slate-300"
                  >
                    + {s}
                  </button>
                )
              )}
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setModal(null)}
                className="rounded-lg border border-[#E2E8F0] px-4 py-2 text-sm font-semibold text-[#475569] dark:border-slate-700 dark:text-slate-300"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1 rounded-lg bg-[#2563EB] px-4 py-2 text-sm font-semibold text-white hover:bg-[#1D4ED8]"
              >
                <Plus className="h-4 w-4" />
                Add skill
              </button>
            </div>
          </form>
        )}

        {modal === "languages" && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!langName.trim()) return;
              onUpdate({
                languages: [
                  ...(profile.languages ?? []),
                  { name: langName.trim(), proficiency: langProf },
                ],
              });
              setModal(null);
              onNotify("Language added");
            }}
            className="space-y-3"
          >
            <h3 className="text-lg font-bold text-[#0F2942] dark:text-white">
              Add language
            </h3>
            <input
              type="text"
              required
              value={langName}
              onChange={(e) => setLangName(e.target.value)}
              placeholder="e.g. English, Tamil, Hindi"
              className="w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
            <select
              value={langProf}
              onChange={(e) => setLangProf(e.target.value)}
              className="w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            >
              <option value="Native / Fluent">Native / Fluent</option>
              <option value="Proficient (Read, Write, Speak)">
                Proficient (Read, Write, Speak)
              </option>
              <option value="Conversational">Conversational</option>
            </select>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setModal(null)}
                className="rounded-lg border border-[#E2E8F0] px-4 py-2 text-sm font-semibold text-[#475569] dark:border-slate-700 dark:text-slate-300"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-lg bg-[#2563EB] px-4 py-2 text-sm font-semibold text-white hover:bg-[#1D4ED8]"
              >
                Save
              </button>
            </div>
          </form>
        )}

        {modal === "internships" && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!internCompany.trim() || !internRole.trim()) return;
              onUpdate({
                internships: [
                  ...(profile.internships ?? []),
                  {
                    id: `int-${Date.now()}`,
                    company: internCompany.trim(),
                    role: internRole.trim(),
                    duration: internDuration.trim() || "3 months",
                    description: internDesc.trim(),
                  },
                ],
              });
              setModal(null);
              onNotify("Internship added");
            }}
            className="space-y-3"
          >
            <h3 className="text-lg font-bold text-[#0F2942] dark:text-white">
              Add internship
            </h3>
            <input
              type="text"
              required
              value={internRole}
              onChange={(e) => setInternRole(e.target.value)}
              placeholder="Role (e.g. Software Engineer Intern)"
              className="w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
            <input
              type="text"
              required
              value={internCompany}
              onChange={(e) => setInternCompany(e.target.value)}
              placeholder="Company name"
              className="w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
            <input
              type="text"
              value={internDuration}
              onChange={(e) => setInternDuration(e.target.value)}
              placeholder="Duration (e.g. May 2026 – Jul 2026)"
              className="w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
            <textarea
              rows={3}
              value={internDesc}
              onChange={(e) => setInternDesc(e.target.value)}
              placeholder="Projects & skills learned..."
              className="w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setModal(null)}
                className="rounded-lg border border-[#E2E8F0] px-4 py-2 text-sm font-semibold text-[#475569] dark:border-slate-700 dark:text-slate-300"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-lg bg-[#2563EB] px-4 py-2 text-sm font-semibold text-white hover:bg-[#1D4ED8]"
              >
                Save
              </button>
            </div>
          </form>
        )}

        {modal === "projects" && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!projTitle.trim()) return;
              onUpdate({
                projects: [
                  ...profile.projects,
                  {
                    title: projTitle.trim(),
                    subtitle: projSub.trim() || "Project",
                  },
                ],
              });
              setModal(null);
              onNotify("Project added");
            }}
            className="space-y-3"
          >
            <h3 className="text-lg font-bold text-[#0F2942] dark:text-white">
              Add project
            </h3>
            <input
              type="text"
              required
              value={projTitle}
              onChange={(e) => setProjTitle(e.target.value)}
              placeholder="Project title"
              className="w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
            <input
              type="text"
              value={projSub}
              onChange={(e) => setProjSub(e.target.value)}
              placeholder="Role / Tech stack (e.g. React + Node.js)"
              className="w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setModal(null)}
                className="rounded-lg border border-[#E2E8F0] px-4 py-2 text-sm font-semibold text-[#475569] dark:border-slate-700 dark:text-slate-300"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-lg bg-[#2563EB] px-4 py-2 text-sm font-semibold text-white hover:bg-[#1D4ED8]"
              >
                Save
              </button>
            </div>
          </form>
        )}

        {modal === "summary" && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              onUpdate({
                bio: summaryDraft.trim(),
                portfolio: portfolioDraft.trim(),
                github: githubDraft.trim(),
                linkedin: linkedinDraft.trim(),
              });
              setModal(null);
              onNotify("Profile summary updated");
            }}
            className="space-y-3"
          >
            <h3 className="text-lg font-bold text-[#0F2942] dark:text-white">
              Profile summary &amp; links
            </h3>
            <textarea
              rows={3}
              value={summaryDraft}
              onChange={(e) => setSummaryDraft(e.target.value)}
              placeholder="Write a concise summary of your experience and goals..."
              className="w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
            <input
              type="text"
              value={portfolioDraft}
              onChange={(e) => setPortfolioDraft(e.target.value)}
              placeholder="Portfolio URL"
              className="w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
            <input
              type="text"
              value={githubDraft}
              onChange={(e) => setGithubDraft(e.target.value)}
              placeholder="GitHub URL"
              className="w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
            <input
              type="text"
              value={linkedinDraft}
              onChange={(e) => setLinkedinDraft(e.target.value)}
              placeholder="LinkedIn URL"
              className="w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setModal(null)}
                className="rounded-lg border border-[#E2E8F0] px-4 py-2 text-sm font-semibold text-[#475569] dark:border-slate-700 dark:text-slate-300"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-lg bg-[#2563EB] px-4 py-2 text-sm font-semibold text-white hover:bg-[#1D4ED8]"
              >
                Save
              </button>
            </div>
          </form>
        )}

        {(modal === "certifications" ||
          modal === "awards" ||
          modal === "clubs" ||
          modal === "academic") && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const val = singleTextDraft.trim();
              if (!val) return;
              if (modal === "certifications") {
                onUpdate({ certifications: [...profile.certifications, val] });
              } else if (modal === "awards") {
                onUpdate({
                  accomplishments: {
                    awards: [...(profile.accomplishments?.awards ?? []), val],
                    clubs: profile.accomplishments?.clubs ?? [],
                  },
                });
              } else if (modal === "clubs") {
                onUpdate({
                  accomplishments: {
                    awards: profile.accomplishments?.awards ?? [],
                    clubs: [...(profile.accomplishments?.clubs ?? []), val],
                  },
                });
              } else {
                onUpdate({
                  academicAchievements: [
                    ...(profile.academicAchievements ?? []),
                    val,
                  ],
                });
              }
              setModal(null);
              onNotify("Item added to profile");
            }}
            className="space-y-3"
          >
            <h3 className="text-lg font-bold text-[#0F2942] dark:text-white">
              {modal === "certifications"
                ? "Add certification"
                : modal === "awards"
                ? "Add award"
                : modal === "clubs"
                ? "Add club / committee role"
                : "Add academic achievement"}
            </h3>
            <input
              type="text"
              required
              value={singleTextDraft}
              onChange={(e) => setSingleTextDraft(e.target.value)}
              placeholder="Enter title and year..."
              className="w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setModal(null)}
                className="rounded-lg border border-[#E2E8F0] px-4 py-2 text-sm font-semibold text-[#475569] dark:border-slate-700 dark:text-slate-300"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-lg bg-[#2563EB] px-4 py-2 text-sm font-semibold text-white hover:bg-[#1D4ED8]"
              >
                Save
              </button>
            </div>
          </form>
        )}

        {modal === "exams" && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!examName.trim()) return;
              onUpdate({
                competitiveExams: [
                  ...(profile.competitiveExams ?? []),
                  {
                    id: `ex-${Date.now()}`,
                    exam: examName.trim(),
                    year: examYear.trim() || "2026",
                    score: examScore.trim() || "Qualified",
                  },
                ],
              });
              setModal(null);
              onNotify("Competitive exam added");
            }}
            className="space-y-3"
          >
            <h3 className="text-lg font-bold text-[#0F2942] dark:text-white">
              Add competitive exam
            </h3>
            <input
              type="text"
              required
              value={examName}
              onChange={(e) => setExamName(e.target.value)}
              placeholder="Exam name (e.g. GATE, GRE, CAT)"
              className="w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
            <div className="grid grid-cols-2 gap-3">
              <input
                type="text"
                value={examYear}
                onChange={(e) => setExamYear(e.target.value)}
                placeholder="Year (e.g. 2026)"
                className="rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
              <input
                type="text"
                value={examScore}
                onChange={(e) => setExamScore(e.target.value)}
                placeholder="Rank / Score"
                className="rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setModal(null)}
                className="rounded-lg border border-[#E2E8F0] px-4 py-2 text-sm font-semibold text-[#475569] dark:border-slate-700 dark:text-slate-300"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-lg bg-[#2563EB] px-4 py-2 text-sm font-semibold text-white hover:bg-[#1D4ED8]"
              >
                Save
              </button>
            </div>
          </form>
        )}

        {modal === "employment" && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!empRole.trim() || !empCompany.trim()) return;
              onUpdate({
                workExperience: [
                  {
                    role: empRole.trim(),
                    company: empCompany.trim(),
                    period: empPeriod.trim() || "2024–Present",
                    description: empDesc.trim(),
                  },
                  ...profile.workExperience,
                ],
              });
              setModal(null);
              onNotify("Employment added");
            }}
            className="space-y-3"
          >
            <h3 className="text-lg font-bold text-[#0F2942] dark:text-white">
              Add employment
            </h3>
            <input
              type="text"
              required
              value={empRole}
              onChange={(e) => setEmpRole(e.target.value)}
              placeholder="Designation / Role"
              className="w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
            <input
              type="text"
              required
              value={empCompany}
              onChange={(e) => setEmpCompany(e.target.value)}
              placeholder="Company name"
              className="w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
            <input
              type="text"
              value={empPeriod}
              onChange={(e) => setEmpPeriod(e.target.value)}
              placeholder="Period (e.g. Jan 2024 – Present)"
              className="w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
            <textarea
              rows={3}
              value={empDesc}
              onChange={(e) => setEmpDesc(e.target.value)}
              placeholder="Describe what you built and achieved..."
              className="w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setModal(null)}
                className="rounded-lg border border-[#E2E8F0] px-4 py-2 text-sm font-semibold text-[#475569] dark:border-slate-700 dark:text-slate-300"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-lg bg-[#2563EB] px-4 py-2 text-sm font-semibold text-white hover:bg-[#1D4ED8]"
              >
                Save
              </button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
