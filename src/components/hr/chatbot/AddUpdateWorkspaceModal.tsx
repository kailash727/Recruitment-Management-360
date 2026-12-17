"use client";

import React, { useState } from "react";
import { Briefcase, Calendar, CheckCircle2, FileText, UserPlus, Users } from "lucide-react";
import { Modal } from "@/components/Modal";
import type {
  AppliedUpdateCardData,
  WorkspaceMutationAction,
  WorkspaceSnapshot,
} from "@/lib/chatbotEngine";
import type {
  CandidateStage,
  JobHiringStatus,
  OfferStatus,
} from "@/types/recruitment";

type ActionTab =
  | "candidate-stage"
  | "add-candidate"
  | "job-status"
  | "add-job"
  | "offer-status"
  | "candidate-portal";

/**
 * Interactive Add & Update modal so users can add new HR/Candidate records or update existing ones.
 */
export function AddUpdateWorkspaceModal({
  open,
  onClose,
  snapshot,
  onApplyMutation,
}: {
  open: boolean;
  onClose: () => void;
  snapshot: WorkspaceSnapshot;
  onApplyMutation: (
    mutation: WorkspaceMutationAction,
    applied: AppliedUpdateCardData,
    summaryText: string
  ) => void;
}) {
  const [tab, setTab] = useState<ActionTab>("candidate-stage");

  // 1. Update candidate stage
  const [candId, setCandId] = useState(snapshot.hrCandidates[0]?.id ?? "");
  const [nextStage, setNextStage] = useState<CandidateStage>("Shortlisted");

  // 2. Add candidate
  const [newCandName, setNewCandName] = useState("");
  const [newCandRole, setNewCandRole] = useState(
    snapshot.hrJobs[0]?.title ?? "Senior Product Designer"
  );
  const [newCandEmail, setNewCandEmail] = useState("");
  const [newCandSkills, setNewCandSkills] = useState("React, TypeScript, Figma");
  const [newCandLocation, setNewCandLocation] = useState("Remote");

  // 3. Update job status
  const [jobId, setJobId] = useState(snapshot.hrJobs[0]?.id ?? "");
  const [nextJobStatus, setNextJobStatus] =
    useState<JobHiringStatus>("Interviewing");

  // 4. Add job
  const [newJobTitle, setNewJobTitle] = useState("");
  const [newJobDept, setNewJobDept] = useState("Engineering");
  const [newJobLocation, setNewJobLocation] = useState("Remote");
  const [newJobMode, setNewJobMode] = useState<"Remote" | "Hybrid" | "On-site">(
    "Remote"
  );
  const [newJobSalary, setNewJobSalary] = useState("$135,000 – $165,000");

  // 5. Update offer status
  const [offerId, setOfferId] = useState(snapshot.hrOffers[0]?.id ?? "");
  const [nextOfferStatus, setNextOfferStatus] =
    useState<OfferStatus>("Offer sent");

  // 6. Candidate page updates
  const [newSkill, setNewSkill] = useState("");
  const pendingApp = snapshot.candidateApplications.find(
    (a) => a.currentStep === "action_needed" && !a.actionCompleted
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (tab === "candidate-stage") {
      const target =
        snapshot.hrCandidates.find((c) => c.id === candId) ??
        snapshot.hrCandidates[0];
      if (!target) return;
      onApplyMutation(
        {
          type: "update_candidate_stage",
          candidateId: target.id,
          candidateName: target.name,
          previousStage: target.stage,
          nextStage,
        },
        {
          title: "Candidate Stage Updated",
          description: `${target.name} moved from ${target.stage} → ${nextStage}.`,
          badge: nextStage,
          href: `/hr/candidates/${target.id}`,
          hrefLabel: `Open ${target.name}`,
        },
        `Updated **${target.name}**'s stage from **${target.stage}** to **${nextStage}** on HR Candidates.`
      );
      onClose();
      return;
    }

    if (tab === "add-candidate") {
      if (!newCandName.trim()) return;
      const name = newCandName.trim();
      const matchedJob = snapshot.hrJobs.find(
        (j) => j.title.toLowerCase() === newCandRole.toLowerCase()
      );
      const skills = newCandSkills
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
      const id = `${name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${Date.now().toString().slice(-4)}`;
      onApplyMutation(
        {
          type: "add_candidate",
          candidate: {
            id,
            name,
            role: newCandRole,
            jobId: matchedJob?.id ?? snapshot.hrJobs[0]?.id ?? "senior-product-designer",
            aiMatch: 90,
            stage: "Applied",
            experience: "5 years",
            experienceYears: 5,
            location: newCandLocation || "Remote",
            workMode: "Remote",
            currentCompany: "Added via AI Chatbot",
            noticePeriod: "2 weeks",
            expectedSalary: "$145,000",
            appliedDate: "Dec 17, 2026",
            skills: skills.length > 0 ? skills : ["Communication", newCandRole],
            summary: `${name} added via AI Chatbot for ${newCandRole}.`,
            matchReason: `90% · ${skills.slice(0, 3).join(", ")}`,
            eligibilityNote: "Needs confirmation · Verify availability",
            email:
              newCandEmail.trim() ||
              `${name.toLowerCase().replace(/\s+/g, ".")}@example.com`,
            phone: "+1 (415) 555-0190",
            portfolioUrl: `${name.toLowerCase().replace(/\s+/g, "")}.example`,
            githubUrl: `github.com/${name.toLowerCase().replace(/\s+/g, "-")}`,
            bucket: "recent",
          },
        },
        {
          title: "New Candidate Added",
          description: `Added ${name} (${newCandRole} · 90% AI match · Applied).`,
          badge: "Applied",
          href: `/hr/candidates/${id}`,
          hrefLabel: `View ${name}`,
        },
        `Added **${name}** for **${newCandRole}** to HR Candidates!`
      );
      setNewCandName("");
      setNewCandEmail("");
      onClose();
      return;
    }

    if (tab === "job-status") {
      const target =
        snapshot.hrJobs.find((j) => j.id === jobId) ?? snapshot.hrJobs[0];
      if (!target) return;
      onApplyMutation(
        {
          type: "update_job_status",
          jobId: target.id,
          jobTitle: target.title,
          previousStatus: target.hiringStatus,
          nextStatus: nextJobStatus,
        },
        {
          title: "HR Job Status Updated",
          description: `${target.title} updated from ${target.hiringStatus} → ${nextJobStatus}.`,
          badge: nextJobStatus,
          href: `/hr/jobs/${target.id}`,
          hrefLabel: "Open job",
        },
        `Updated **${target.title}** hiring status from **${target.hiringStatus}** to **${nextJobStatus}**.`
      );
      onClose();
      return;
    }

    if (tab === "add-job") {
      if (!newJobTitle.trim()) return;
      const title = newJobTitle.trim();
      const id = `${title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${Date.now().toString().slice(-4)}`;
      onApplyMutation(
        {
          type: "add_job",
          job: {
            id,
            title,
            department: newJobDept || "General",
            location: newJobLocation || "Remote",
            workMode: newJobMode,
            applicants: 0,
            hiringStatus: "Active",
            postedDate: "Dec 17, 2026",
            priority: "Medium",
            salaryRange: newJobSalary || "$130,000 – $160,000",
            employmentType: "Full-time",
            summary: `Own key projects as ${title} in ${newJobDept} at ${snapshot.hrCompanyName}.`,
            responsibilities: `Collaborate across teams to deliver high-impact ${title} outcomes.`,
            requirements: `3+ years of relevant ${newJobDept} experience.`,
            clientName: snapshot.hrCompanyName,
            publishTarget: "career-site",
            requiredSkills: ["Communication", "Problem Solving", newJobDept],
          },
        },
        {
          title: "New Job Added & Published",
          description: `Created "${title}" (${newJobMode} · ${newJobLocation}) and synced to Candidate Jobs.`,
          badge: "Active",
          href: `/hr/jobs/${id}`,
          hrefLabel: "View job",
        },
        `Added **${title}** (${newJobDept} · ${newJobMode}) to HR Jobs and published it to Candidate Browse Jobs!`
      );
      setNewJobTitle("");
      onClose();
      return;
    }

    if (tab === "offer-status") {
      const target =
        snapshot.hrOffers.find((o) => o.id === offerId) ?? snapshot.hrOffers[0];
      if (!target) return;
      onApplyMutation(
        {
          type: "update_offer_status",
          offerId: target.id,
          candidateName: target.candidateName,
          previousStatus: target.status,
          nextStatus: nextOfferStatus,
        },
        {
          title: "Offer Status Updated",
          description: `${target.candidateName} (${target.role}) updated from ${target.status} → ${nextOfferStatus}.`,
          badge: nextOfferStatus,
          href: "/hr/offers",
          hrefLabel: "View HR Offers",
        },
        `Updated **${target.candidateName}**'s offer status from **${target.status}** to **${nextOfferStatus}**.`
      );
      onClose();
      return;
    }

    if (tab === "candidate-portal") {
      if (newSkill.trim()) {
        const skill = newSkill.trim();
        onApplyMutation(
          { type: "add_candidate_skill", skill },
          {
            title: "Candidate Profile Skill Added",
            description: `Added "${skill}" to ${snapshot.candidateProfile.name}'s profile.`,
            badge: "Updated",
            href: "/candidate/profile",
            hrefLabel: "Open My Profile",
          },
          `Added **${skill}** to **${snapshot.candidateProfile.name}**'s Candidate Profile!`
        );
        setNewSkill("");
        onClose();
      }
    }
  };

  return (
    <Modal open={open} onClose={onClose} maxWidth="max-w-[580px]">
      <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3">
        <div>
          <h2 className="text-lg font-bold text-[#0F2942]">
            Add &amp; Update Workspace Records
          </h2>
          <p className="text-xs text-[#64748B]">
            Updates persist directly to your HR and Candidate pages.
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg border border-[#E2E8F0] px-3 py-1 text-xs font-semibold text-[#0F2942] hover:bg-[#F8FAFC]"
        >
          Close
        </button>
      </div>

      {/* Category Pills */}
      <div className="mt-3 flex flex-wrap gap-1.5">
        {[
          { key: "candidate-stage", label: "Candidate Stage", icon: Users },
          { key: "add-candidate", label: "Add Candidate", icon: UserPlus },
          { key: "job-status", label: "Job Status", icon: Briefcase },
          { key: "add-job", label: "Add Job", icon: Calendar },
          { key: "offer-status", label: "Offer Status", icon: FileText },
          { key: "candidate-portal", label: "Candidate Profile", icon: CheckCircle2 },
        ].map((item) => {
          const Icon = item.icon;
          const active = tab === item.key;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => setTab(item.key as ActionTab)}
              className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                active
                  ? "bg-[#0D7A6F] text-white"
                  : "bg-[#F1F5F9] text-[#475569] hover:bg-[#E2E8F0]"
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {item.label}
            </button>
          );
        })}
      </div>

      <form onSubmit={handleSubmit} className="mt-4 space-y-3">
        {tab === "candidate-stage" && (
          <>
            <div>
              <label className="text-xs font-semibold text-[#0F2942]">
                Select HR Candidate
              </label>
              <select
                value={candId}
                onChange={(e) => setCandId(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-xs text-[#0F2942]"
              >
                {snapshot.hrCandidates.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} — {c.role} (Current: {c.stage})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs font-semibold text-[#0F2942]">
                New Pipeline Stage
              </label>
              <select
                value={nextStage}
                onChange={(e) => setNextStage(e.target.value as CandidateStage)}
                className="mt-1 w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-xs text-[#0F2942]"
              >
                {(
                  ["Applied", "Screening", "Shortlisted", "Interview", "Hired"] as const
                ).map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
          </>
        )}

        {tab === "add-candidate" && (
          <>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <div>
                <label className="text-xs font-semibold text-[#0F2942]">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={newCandName}
                  onChange={(e) => setNewCandName(e.target.value)}
                  placeholder="e.g. Priya Sharma"
                  className="mt-1 w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-xs text-[#0F2942]"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-[#0F2942]">
                  Target Role
                </label>
                <input
                  type="text"
                  value={newCandRole}
                  onChange={(e) => setNewCandRole(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-xs text-[#0F2942]"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-[#0F2942]">
                  Email
                </label>
                <input
                  type="email"
                  value={newCandEmail}
                  onChange={(e) => setNewCandEmail(e.target.value)}
                  placeholder="priya.sharma@example.com"
                  className="mt-1 w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-xs text-[#0F2942]"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-[#0F2942]">
                  Location
                </label>
                <input
                  type="text"
                  value={newCandLocation}
                  onChange={(e) => setNewCandLocation(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-xs text-[#0F2942]"
                />
              </div>
            </div>
            <div>
              <label className="text-xs font-semibold text-[#0F2942]">
                Skills (comma-separated)
              </label>
              <input
                type="text"
                value={newCandSkills}
                onChange={(e) => setNewCandSkills(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-xs text-[#0F2942]"
              />
            </div>
          </>
        )}

        {tab === "job-status" && (
          <>
            <div>
              <label className="text-xs font-semibold text-[#0F2942]">
                Select HR Job Opening
              </label>
              <select
                value={jobId}
                onChange={(e) => setJobId(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-xs text-[#0F2942]"
              >
                {snapshot.hrJobs.map((j) => (
                  <option key={j.id} value={j.id}>
                    {j.title} (Current: {j.hiringStatus})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs font-semibold text-[#0F2942]">
                New Hiring Status
              </label>
              <select
                value={nextJobStatus}
                onChange={(e) =>
                  setNextJobStatus(e.target.value as JobHiringStatus)
                }
                className="mt-1 w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-xs text-[#0F2942]"
              >
                {(
                  [
                    "Active",
                    "In-progress",
                    "Screening",
                    "Interviewing",
                    "Offer stage",
                    "Waiting for approval",
                    "On-hold",
                    "Paused",
                    "Filled",
                    "Closed",
                    "Draft",
                  ] as const
                ).map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>
          </>
        )}

        {tab === "add-job" && (
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="text-xs font-semibold text-[#0F2942]">
                Job Title *
              </label>
              <input
                type="text"
                required
                value={newJobTitle}
                onChange={(e) => setNewJobTitle(e.target.value)}
                placeholder="e.g. Staff UX Researcher"
                className="mt-1 w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-xs text-[#0F2942]"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-[#0F2942]">
                Department
              </label>
              <input
                type="text"
                value={newJobDept}
                onChange={(e) => setNewJobDept(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-xs text-[#0F2942]"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-[#0F2942]">
                Work Mode
              </label>
              <select
                value={newJobMode}
                onChange={(e) =>
                  setNewJobMode(
                    e.target.value as "Remote" | "Hybrid" | "On-site"
                  )
                }
                className="mt-1 w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-xs text-[#0F2942]"
              >
                <option value="Remote">Remote</option>
                <option value="Hybrid">Hybrid</option>
                <option value="On-site">On-site</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-semibold text-[#0F2942]">
                Location
              </label>
              <input
                type="text"
                value={newJobLocation}
                onChange={(e) => setNewJobLocation(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-xs text-[#0F2942]"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-[#0F2942]">
                Salary Range
              </label>
              <input
                type="text"
                value={newJobSalary}
                onChange={(e) => setNewJobSalary(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-xs text-[#0F2942]"
              />
            </div>
          </div>
        )}

        {tab === "offer-status" && (
          <>
            <div>
              <label className="text-xs font-semibold text-[#0F2942]">
                Select Offer
              </label>
              <select
                value={offerId}
                onChange={(e) => setOfferId(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-xs text-[#0F2942]"
              >
                {snapshot.hrOffers.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.candidateName} — {o.role} ({o.status})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs font-semibold text-[#0F2942]">
                New Offer Status
              </label>
              <select
                value={nextOfferStatus}
                onChange={(e) =>
                  setNextOfferStatus(e.target.value as OfferStatus)
                }
                className="mt-1 w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-xs text-[#0F2942]"
              >
                {(
                  [
                    "Awaiting approval",
                    "Offer sent",
                    "In negotiation",
                    "Draft",
                  ] as const
                ).map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>
          </>
        )}

        {tab === "candidate-portal" && (
          <div className="space-y-3">
            <div>
              <label className="text-xs font-semibold text-[#0F2942]">
                Add Skill to {snapshot.candidateProfile.name}&apos;s Profile
              </label>
              <input
                type="text"
                value={newSkill}
                onChange={(e) => setNewSkill(e.target.value)}
                placeholder="e.g. A/B Testing, SQL, Product Analytics"
                className="mt-1 w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-xs text-[#0F2942]"
              />
            </div>

            {pendingApp && (
              <div className="rounded-xl border border-[#FDE68A] bg-[#FFFBEB] p-3 text-xs">
                <div className="font-bold text-[#92400E]">
                  Pending Candidate Application Action
                </div>
                <p className="mt-1 text-[#78350F]">
                  {pendingApp.jobTitle} at {pendingApp.company} —{" "}
                  {pendingApp.actionNeededText}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    onApplyMutation(
                      {
                        type: "complete_application_action",
                        applicationId: pendingApp.id,
                        jobTitle: pendingApp.jobTitle,
                        company: pendingApp.company,
                      },
                      {
                        title: "Application Action Completed",
                        description: `Submitted assessment for ${pendingApp.jobTitle} at ${pendingApp.company}.`,
                        badge: "Reviewed",
                        href: "/candidate/applications",
                        hrefLabel: "Open My Applications",
                      },
                      `Completed the pending assessment for **${pendingApp.jobTitle}** at **${pendingApp.company}** on Candidate Applications!`
                    );
                    onClose();
                  }}
                  className="mt-2 rounded-lg bg-[#0D7A6F] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#0A635A]"
                >
                  Mark Assessment Completed
                </button>
              </div>
            )}
          </div>
        )}

        <div className="flex justify-end gap-2 border-t border-[#E2E8F0] pt-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-[#E2E8F0] px-4 py-2 text-xs font-semibold text-[#0F2942] hover:bg-[#F8FAFC]"
          >
            Cancel
          </button>
          {!(tab === "candidate-portal" && !newSkill.trim()) && (
            <button
              type="submit"
              className="rounded-lg bg-[#0D7A6F] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0A635A]"
            >
              Add &amp; Update Now
            </button>
          )}
        </div>
      </form>
    </Modal>
  );
}
