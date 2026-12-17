import { HR_KPI_STATS, HR_PIPELINE_STAGES } from "@/data/mockData";
import type {
  CandidateApplication,
  CandidateJob,
  CandidatePost,
  CandidateProfile,
  CandidateSettings,
  CandidateStage,
  HrCandidate,
  HrInterview,
  HrJob,
  HrOffer,
  JobHiringStatus,
  JobTemplate,
  OfferStatus,
  ProfileAnalyticsData,
} from "@/types/recruitment";

export type ChatScope = "both" | "hr" | "candidate";

export interface PageLinkChip {
  label: string;
  href: string;
}

export interface PredictionCardData {
  title: string;
  subject: string;
  scorePercent: number;
  badgeLabel: string;
  tone: "emerald" | "amber" | "blue";
  summary: string;
  positiveDrivers: string[];
  risks: string[];
  nextStep: string;
}

export interface GmailDraftData {
  id: string;
  fromName: string;
  fromEmail: string;
  toName: string;
  toEmail: string;
  subject: string;
  body: string;
  tone: "warm" | "direct" | "executive";
  category: string;
}

export type WorkspaceMutationAction =
  | {
      type: "update_candidate_stage";
      candidateId: string;
      candidateName: string;
      previousStage: CandidateStage;
      nextStage: CandidateStage;
    }
  | {
      type: "add_candidate";
      candidate: HrCandidate;
    }
  | {
      type: "update_job_status";
      jobId: string;
      jobTitle: string;
      previousStatus: JobHiringStatus;
      nextStatus: JobHiringStatus;
    }
  | {
      type: "add_job";
      job: HrJob;
    }
  | {
      type: "update_offer_status";
      offerId: string;
      candidateName: string;
      previousStatus: OfferStatus;
      nextStatus: OfferStatus;
    }
  | {
      type: "add_interview";
      interview: HrInterview;
    }
  | {
      type: "add_candidate_skill";
      skill: string;
    }
  | {
      type: "complete_application_action";
      applicationId: string;
      jobTitle: string;
      company: string;
    }
  | {
      type: "toggle_saved_job";
      jobId: string;
      jobTitle: string;
      nextSaved: boolean;
    };

export interface AppliedUpdateCardData {
  title: string;
  description: string;
  badge: string;
  href: string;
  hrefLabel: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  timestamp: string;
  scopeUsed?: ChatScope;
  outOfScope?: boolean;
  prediction?: PredictionCardData;
  emailDraft?: GmailDraftData;
  appliedUpdate?: AppliedUpdateCardData;
  links?: PageLinkChip[];
  followUps?: string[];
  contextEntity?: {
    candidateName?: string;
    jobTitle?: string;
    portal?: "hr" | "candidate";
  };
}

export interface WorkspaceSnapshot {
  hrJobs: HrJob[];
  hrCandidates: HrCandidate[];
  hrInterviews: HrInterview[];
  hrOffers: HrOffer[];
  jobTemplates: JobTemplate[];
  candidateJobs: CandidateJob[];
  candidateApplications: CandidateApplication[];
  candidateProfile: CandidateProfile;
  candidatePosts: CandidatePost[];
  candidateAnalytics: ProfileAnalyticsData;
  candidateSettings: CandidateSettings;
  hrManagerName: string;
  hrManagerEmail: string;
  hrCompanyName: string;
}

export interface ChatbotReplyResult {
  message: Omit<ChatMessage, "id" | "role" | "timestamp">;
  mutation?: WorkspaceMutationAction;
}

const DOMAIN_KEYWORDS = [
  "hr",
  "recruiter",
  "recruitment",
  "candidate",
  "job",
  "jobs",
  "opening",
  "openings",
  "position",
  "role",
  "applicant",
  "applicants",
  "application",
  "applications",
  "interview",
  "interviews",
  "offer",
  "offers",
  "pipeline",
  "stage",
  "shortlist",
  "shortlisted",
  "screening",
  "hired",
  "hiring",
  "salary",
  "compensation",
  "notice",
  "skill",
  "skills",
  "resume",
  "ats",
  "cv",
  "portfolio",
  "profile",
  "analytics",
  "insight",
  "insights",
  "impression",
  "impressions",
  "viewer",
  "search appearance",
  "post",
  "posts",
  "template",
  "templates",
  "layout",
  "custom field",
  "blueprint",
  "publish",
  "draft",
  "career site",
  "job board",
  "easy apply",
  "competitive intelligence",
  "percentile",
  "assessment",
  "action needed",
  "scorecard",
  "match",
  "ai match",
  "predict",
  "prediction",
  "forecast",
  "chance",
  "probability",
  "likelihood",
  "risk",
  "mail",
  "email",
  "gmail",
  "google mail",
  "outreach",
  "invite",
  "invitation",
  "follow up",
  "follow-up",
  "explain",
  "doubt",
  "help",
  "how",
  "what",
  "why",
  "where",
  "when",
  "who",
  "which",
  "show",
  "list",
  "summary",
  "overview",
  "status",
  "add",
  "create",
  "update",
  "change",
  "move",
  "complete",
  "save",
  "schedule",
  "settings",
  "privacy",
  "blocked",
  "2fa",
  "theme",
  "language",
  "notification",
  "onboarding",
  "acme",
  "linkedin",
  "google",
  "solace",
  "sophia",
  "olivia",
  "ethan",
  "liam",
  "amara",
  "lucas",
  "noah",
  "mia",
  "isabella",
  "daniel",
  "grace",
  "maya",
  "ava",
  "alex morgan",
  "hi",
  "hello",
  "hey",
  "thanks",
  "thank you",
];

const OFF_TOPIC_PATTERNS = [
  /\b(weather|temperature|forecast in|rain today)\b/i,
  /\b(recipe|cook|biryani|pasta|pizza|coffee)\b/i,
  /\b(cricket|football|soccer|nba|fifa|ipl|world cup|match score)\b/i,
  /\b(movie|song|lyrics|actor|netflix|anime)\b/i,
  /\b(capital of|president of|prime minister of|history of|planet|solar system)\b/i,
  /\b(stock price|bitcoin|crypto|ethereum|nifty|sensex)\b/i,
  /\b(solve|integral|derivative|python script|c\+\+ program|java code|bubble sort)\b/i,
  /\b(joke|poem|story about)\b/i,
];

function parseSalaryMidpoint(range: string): number | null {
  const nums = range.match(/\d[\d,]*/g);
  if (!nums || nums.length === 0) return null;
  const values = nums
    .map((n) => Number(n.replace(/,/g, "")))
    .filter((v) => !Number.isNaN(v) && v > 1000);
  if (values.length === 0) return null;
  const sum = values.reduce((acc, v) => acc + v, 0);
  return sum / values.length;
}

function findMentionedCandidate(
  query: string,
  candidates: HrCandidate[],
  fallbackName?: string
): HrCandidate | null {
  const q = query.toLowerCase();
  const direct = candidates.find(
    (c) =>
      q.includes(c.name.toLowerCase()) ||
      q.includes(c.name.split(" ")[0].toLowerCase())
  );
  if (direct) return direct;
  if (
    fallbackName &&
    /\b(her|him|she|he|they|this candidate|that candidate)\b/i.test(q)
  ) {
    return (
      candidates.find(
        (c) => c.name.toLowerCase() === fallbackName.toLowerCase()
      ) ?? null
    );
  }
  return null;
}

function findMentionedHrJob(
  query: string,
  jobs: HrJob[],
  fallbackTitle?: string
): HrJob | null {
  const q = query.toLowerCase();
  const direct = jobs.find(
    (j) =>
      q.includes(j.title.toLowerCase()) ||
      q.includes(j.id.replace(/-/g, " "))
  );
  if (direct) return direct;
  if (fallbackTitle && /\b(this job|that job|this role|that role)\b/i.test(q)) {
    return (
      jobs.find((j) => j.title.toLowerCase() === fallbackTitle.toLowerCase()) ??
      null
    );
  }
  return null;
}

function findMentionedApplication(
  query: string,
  apps: CandidateApplication[]
): CandidateApplication | null {
  const q = query.toLowerCase();
  return (
    apps.find(
      (a) =>
        q.includes(a.company.toLowerCase()) ||
        q.includes(a.jobTitle.toLowerCase())
    ) ?? null
  );
}

function isQueryInWorkspaceScope(
  query: string,
  snapshot: WorkspaceSnapshot
): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;

  // Reject clear off-topic patterns even if a stray word matches
  const hasOffTopic = OFF_TOPIC_PATTERNS.some((rx) => rx.test(q));
  const hasStrongEntity =
    snapshot.hrCandidates.some((c) =>
      q.includes(c.name.split(" ")[0].toLowerCase())
    ) ||
    snapshot.hrJobs.some((j) => q.includes(j.title.toLowerCase())) ||
    snapshot.candidateApplications.some((a) =>
      q.includes(a.company.toLowerCase())
    ) ||
    /\b(hr|candidate|recruitment 360|hiring|offer|interview|resume|ats|gmail|pipeline)\b/i.test(
      q
    );

  if (hasOffTopic && !hasStrongEntity) return false;
  if (hasStrongEntity) return true;

  return DOMAIN_KEYWORDS.some((kw) => q.includes(kw));
}

function detectPortalIntent(
  query: string,
  scope: ChatScope,
  lastPortal?: "hr" | "candidate"
): "hr" | "candidate" | "both" {
  const q = query.toLowerCase();
  const mentionsCandidatePage =
    /\b(my application|my applications|my profile|browse job|candidate page|candidate portal|sophia|competitive intelligence|resume analyzer|ats score|insights|search appearances|profile views|blocked companies|post impression|easy apply|action needed|take-home)\b/i.test(
      q
    );
  const mentionsHrPage =
    /\b(hr page|hr overview|recruiter|hiring overview|pipeline|shortlist|offer|offers|interviewer|blueprint|page layout|job template|create job|save and publish|hiring velocity|time-to-fill|time to fill|olivia|ethan|liam|amara|lucas|daniel|grace)\b/i.test(
      q
    );

  if (scope === "hr") return "hr";
  if (scope === "candidate") return "candidate";
  if (mentionsCandidatePage && !mentionsHrPage) return "candidate";
  if (mentionsHrPage && !mentionsCandidatePage) return "hr";
  if (lastPortal && /\b(there|it|that page|explain more|details)\b/i.test(q)) {
    return lastPortal;
  }
  return "both";
}

/**
 * Compute candidate hiring & offer acceptance prediction from live HR data.
 */
export function buildCandidatePrediction(
  candidate: HrCandidate,
  jobs: HrJob[],
  interviews: HrInterview[]
): PredictionCardData {
  const linkedJob =
    jobs.find((j) => j.id === candidate.jobId) ??
    jobs.find((j) => j.title.toLowerCase() === candidate.role.toLowerCase()) ??
    null;

  const stageBonus: Record<CandidateStage, number> = {
    Applied: -8,
    Screening: -2,
    Shortlisted: 6,
    Interview: 10,
    Hired: 15,
  };

  let score = Math.round(candidate.aiMatch * 0.88 + (stageBonus[candidate.stage] ?? 0));
  const positiveDrivers: string[] = [
    `Strong AI role alignment (${candidate.aiMatch}% match on ${candidate.skills.slice(0, 3).join(", ")})`,
    `Current pipeline stage: ${candidate.stage} (${candidate.experience} experience)`,
  ];
  const risks: string[] = [];

  if (candidate.noticePeriod?.toLowerCase().includes("immediate")) {
    score += 4;
    positiveDrivers.push("Immediate availability speeds up time-to-start");
  } else if (candidate.noticePeriod) {
    positiveDrivers.push(`Notice period is manageable (${candidate.noticePeriod})`);
  }

  if (linkedJob && candidate.expectedSalary) {
    const jobMid = parseSalaryMidpoint(linkedJob.salaryRange);
    const candSal = parseSalaryMidpoint(candidate.expectedSalary);
    if (jobMid && candSal) {
      if (candSal <= jobMid * 1.05) {
        score += 3;
        positiveDrivers.push(
          `Expected salary (${candidate.expectedSalary}) fits within ${linkedJob.title} band (${linkedJob.salaryRange})`
        );
      } else {
        score -= 5;
        risks.push(
          `Expected salary (${candidate.expectedSalary}) sits near or above midpoint (${linkedJob.salaryRange})`
        );
      }
    }
  }

  if (candidate.eligibilityNote.toLowerCase().includes("confirmed")) {
    score += 3;
    positiveDrivers.push(`Eligibility confirmed: ${candidate.eligibilityNote}`);
  } else {
    score -= 4;
    risks.push(candidate.eligibilityNote);
  }

  const upcomingForCand = interviews.find(
    (i) =>
      i.candidateName.toLowerCase() === candidate.name.toLowerCase() &&
      i.status === "Upcoming"
  );
  if (upcomingForCand) {
    positiveDrivers.push(
      `Interview scheduled (${upcomingForCand.time}, ${upcomingForCand.interviewType})`
    );
  } else if (candidate.stage === "Applied" || candidate.stage === "Screening") {
    risks.push("No interview scheduled yet — risk of losing momentum to competing offers");
  }

  const clamped = Math.max(45, Math.min(98, score));
  const tone: PredictionCardData["tone"] =
    clamped >= 84 ? "emerald" : clamped >= 70 ? "blue" : "amber";
  const badgeLabel =
    clamped >= 84
      ? "High hire likelihood"
      : clamped >= 70
      ? "Moderate-high fit"
      : "Needs review";

  const nextStep =
    candidate.stage === "Applied" || candidate.stage === "Screening"
      ? `Advance ${candidate.name} to Shortlisted and confirm eligibility (${candidate.eligibilityNote}).`
      : candidate.stage === "Shortlisted"
      ? `Schedule a structured interview for ${candidate.name} and send a Gmail invite.`
      : `Prepare offer band alignment (${candidate.expectedSalary ?? "confirm comp"}) after final interview scorecard.`;

  return {
    title: "Candidate Hire & Offer Prediction",
    subject: `${candidate.name} · ${candidate.role}`,
    scorePercent: clamped,
    badgeLabel,
    tone,
    summary: `Based on live HR candidate & job records, ${candidate.name} has a ${clamped}% predicted conversion & offer-acceptance likelihood.`,
    positiveDrivers,
    risks: risks.length > 0 ? risks : ["No major blockers detected in current HR record"],
    nextStep,
  };
}

/**
 * Compute pipeline & hiring bottleneck prediction from live HR jobs, interviews, and offers.
 */
export function buildPipelinePrediction(snapshot: WorkspaceSnapshot): PredictionCardData {
  const activeJobs = snapshot.hrJobs.filter(
    (j) => !["Draft", "Closed", "Cancelled", "Filled"].includes(j.hiringStatus)
  );
  const draftJobs = snapshot.hrJobs.filter((j) => j.hiringStatus === "Draft");
  const pendingOffers = snapshot.hrOffers.filter(
    (o) => o.status === "Awaiting approval" || o.status === "Draft"
  );
  const upcomingInterviews = snapshot.hrInterviews.filter(
    (i) => i.status === "Upcoming"
  );

  const highPriority = activeJobs.filter((j) => j.priority === "High");
  const screeningJobs = activeJobs.filter((j) => j.hiringStatus === "Screening");

  const applied = HR_PIPELINE_STAGES.find((s) => s.label === "Applied")?.count ?? 742;
  const hired = HR_PIPELINE_STAGES.find((s) => s.label === "Hired")?.count ?? 18;
  const velocityPenalty = pendingOffers.length * 3 + screeningJobs.length * 4 + draftJobs.length * 2;
  const readinessScore = Math.max(58, Math.min(94, 89 - velocityPenalty + upcomingInterviews.length));

  return {
    title: "Hiring Pipeline & Time-to-Fill Prediction",
    subject: `${activeJobs.length} Active Jobs · ${HR_KPI_STATS.hiringVelocityDays}d Avg Velocity`,
    scorePercent: readinessScore,
    badgeLabel: readinessScore >= 80 ? "On-track velocity" : "Bottleneck watch",
    tone: readinessScore >= 80 ? "emerald" : "amber",
    summary: `Current funnel converts ${hired} hires from ${applied} applications (~${((hired / applied) * 100).toFixed(1)}% end-to-end). ${pendingOffers.length} pending offer approvals and ${screeningJobs.length} roles in Screening are the main timeline drivers.`,
    positiveDrivers: [
      `${upcomingInterviews.length} upcoming interviews keep active momentum across ${highPriority.length} high-priority roles`,
      `${snapshot.hrCandidates.filter((c) => c.aiMatch >= 90).length} candidates score 90%+ AI match for fast shortlisting`,
      `Average hiring velocity improved by ${HR_KPI_STATS.hiringVelocityDelta} to ${HR_KPI_STATS.hiringVelocityDays} days`,
    ],
    risks: [
      pendingOffers.length > 0
        ? `${pendingOffers.length} offer(s) (${pendingOffers.map((o) => o.candidateName).join(", ")}) await approval — delays risk drop-off`
        : "No pending offer approvals blocking closure",
      screeningJobs.length > 0
        ? `${screeningJobs.map((j) => j.title).join(", ")} still in Screening with high applicant volume`
        : "Screening queues are balanced",
      draftJobs.length > 0
        ? `${draftJobs.length} draft job(s) unpublished`
        : "All created openings are published or active",
    ],
    nextStep: `Clear ${pendingOffers.length} pending offer approval(s) in /hr/offers and advance top 90%+ matches from Screening to Shortlisted.`,
  };
}

/**
 * Compute Candidate Portal success & match prediction for Sophia Chen.
 */
export function buildCandidatePortalPrediction(
  snapshot: WorkspaceSnapshot
): PredictionCardData {
  const profile = snapshot.candidateProfile;
  const jobs = snapshot.candidateJobs;
  const apps = snapshot.candidateApplications;

  const topJob = [...jobs].sort((a, b) => b.matchPercent - a.matchPercent)[0];
  const actionNeededApps = apps.filter(
    (a) => a.currentStep === "action_needed" && !a.actionCompleted
  );
  const interviewApps = apps.filter((a) => a.currentStep === "interview");

  const avgSkillsRatio =
    apps.length > 0
      ? apps.reduce(
          (acc, a) =>
            acc +
            a.competitiveIntelligence.matchedSkillsCount /
              Math.max(1, a.competitiveIntelligence.totalTopSkillsCount),
          0
        ) / apps.length
      : 0.8;

  const score = Math.min(
    96,
    Math.round(
      (topJob?.matchPercent ?? 85) * 0.55 +
        profile.completionPercent * 0.25 +
        avgSkillsRatio * 22
    )
  );

  return {
    title: "Candidate Job & Application Prediction",
    subject: `${profile.name} · ${profile.title}`,
    scorePercent: score,
    badgeLabel: score >= 82 ? "Strong interview odds" : "Boost profile to convert",
    tone: score >= 82 ? "emerald" : "blue",
    summary: `Based on your Candidate Profile (${profile.completionPercent}% complete, ${profile.skills.length} skills), your strongest live job fit is ${topJob?.title ?? "Senior Product Designer"} at ${topJob?.company ?? "Acme Talent"} (${topJob?.matchPercent ?? 92}% match).`,
    positiveDrivers: [
      `${interviewApps.length} active interview stage (${interviewApps.map((a) => `${a.company} ${a.jobTitle}`).join(", ") || "None yet"})`,
      `Competitive Intelligence shows ${Math.round(avgSkillsRatio * 100)}% average top-skill coverage across applications`,
      `${snapshot.candidateAnalytics.profileViews} profile views (${snapshot.candidateAnalytics.profileViewsDelta}) and ${snapshot.candidateAnalytics.searchAppearances} search appearances`,
    ],
    risks: [
      actionNeededApps.length > 0
        ? `Pending Action Needed on ${actionNeededApps.map((a) => `${a.company} (${a.jobTitle})`).join(", ")} — completing it immediately boosts review conversion`
        : "All application action items are up to date",
      profile.completionPercent < 90
        ? `Profile completion is ${profile.completionPercent}% — adding resume/accomplishments pushes search ranking higher`
        : "Profile completeness is optimal",
    ],
    nextStep:
      actionNeededApps.length > 0
        ? `Complete the pending assessment for ${actionNeededApps[0].company} in /candidate/applications and apply to ${topJob?.title ?? "top matched jobs"}.`
        : `Apply to ${topJob?.title ?? "top matched jobs"} in /candidate/jobs and review skill gaps in /candidate/applications.`,
  };
}

/**
 * Build a Gmail-ready draft from live HR or Candidate workspace data.
 */
export function buildGmailDraft(
  query: string,
  snapshot: WorkspaceSnapshot,
  fallbackCandidateName?: string
): GmailDraftData {
  const q = query.toLowerCase();
  const cand = findMentionedCandidate(
    query,
    snapshot.hrCandidates,
    fallbackCandidateName
  );
  const app = findMentionedApplication(query, snapshot.candidateApplications);

  const isCandidateSender =
    /\b(as candidate|from sophia|to recruiter|to hr|my application|follow up on my|follow-up on my|google application|linkedin application|assessment)\b/i.test(
      q
    ) || Boolean(app && !cand);

  const tone: GmailDraftData["tone"] = /\b(direct|short|brief)\b/i.test(q)
    ? "direct"
    : /\b(executive|formal)\b/i.test(q)
    ? "executive"
    : "warm";

  if (isCandidateSender) {
    const targetApp = app ?? snapshot.candidateApplications[0];
    const company = targetApp?.company ?? "Acme Talent";
    const role = targetApp?.jobTitle ?? snapshot.candidateProfile.title;
    const isAction = targetApp?.currentStep === "action_needed";
    const toEmail = `recruiting@${company.toLowerCase().replace(/[^a-z0-9]/g, "")}.com`;

    return {
      id: `mail-${Date.now()}`,
      fromName: snapshot.candidateProfile.name,
      fromEmail: snapshot.candidateProfile.email ?? "sophia.chen@example.com",
      toName: `${company} Recruiting Team`,
      toEmail,
      subject: isAction
        ? `Assessment & Application Follow-up: ${role} — ${snapshot.candidateProfile.name}`
        : `Following up on ${role} Interview — ${snapshot.candidateProfile.name}`,
      body: isAction
        ? `Hi ${company} Recruiting Team,\n\nThank you for advancing my application for the ${role} position. I am preparing my take-home assessment submission and wanted to confirm if there are any additional portfolio materials or metrics you would like included.\n\nYou can also view my updated portfolio at ${snapshot.candidateProfile.portfolio}.\n\nBest regards,\n${snapshot.candidateProfile.name}\n${snapshot.candidateProfile.phone ?? ""}`
        : `Hi ${company} Recruiting Team,\n\nThank you for scheduling my upcoming interview for the ${role} role (${targetApp?.interviewTime ?? "upcoming session"}). I am excited to discuss my experience in ${snapshot.candidateProfile.skills.slice(0, 3).join(", ")} and how it aligns with your product roadmap.\n\nPlease let me know if anything else is needed ahead of our conversation.\n\nWarm regards,\n${snapshot.candidateProfile.name}`,
      tone,
      category: "Candidate Follow-up",
    };
  }

  const targetCand = cand ?? snapshot.hrCandidates[0];
  const firstName = targetCand?.name.split(" ")[0] ?? "Candidate";
  const matchedOffer = snapshot.hrOffers.find(
    (o) => o.candidateName.toLowerCase() === targetCand?.name.toLowerCase()
  );
  const matchedInterview = snapshot.hrInterviews.find(
    (i) => i.candidateName.toLowerCase() === targetCand?.name.toLowerCase()
  );

  const isOfferMail = /\b(offer|compensation|salary|package)\b/i.test(q) || Boolean(matchedOffer && /\boffer\b/i.test(q));
  const isRejectMail = /\b(reject|rejection|decline|not moving forward)\b/i.test(q);
  const isInterviewMail =
    /\b(interview|schedule|invite|invitation|slot|meeting)\b/i.test(q) ||
    Boolean(matchedInterview);

  if (isOfferMail) {
    const offerRole = matchedOffer?.role ?? targetCand?.role ?? "the role";
    const salary =
      matchedOffer?.annualSalary ?? targetCand?.expectedSalary ?? "$160,000";
    const start = matchedOffer?.startDate ?? "next month";
    const recipientName = matchedOffer?.candidateName ?? targetCand?.name ?? "Candidate";
    const recipientEmail =
      targetCand?.email ??
      `${recipientName.toLowerCase().replace(/\s+/g, ".")}@example.com`;

    return {
      id: `mail-${Date.now()}`,
      fromName: snapshot.hrManagerName,
      fromEmail: snapshot.hrManagerEmail,
      toName: recipientName,
      toEmail: recipientEmail,
      subject: `Official Employment Offer: ${offerRole} at ${snapshot.hrCompanyName}`,
      body: `Hi ${recipientName.split(" ")[0]},\n\nWe are thrilled to extend an offer for you to join ${snapshot.hrCompanyName} as our ${offerRole}!\n\nOffer Summary:\n• Compensation: ${salary} annual base\n• Proposed Start Date: ${start}\n• Employment Type: ${matchedOffer?.employmentType ?? "Full-time employment"}\n\nPlease reply to confirm a quick call to walk through benefits, onboarding, and final paperwork.\n\nWarm regards,\n${snapshot.hrManagerName}\n${snapshot.hrCompanyName}`,
      tone,
      category: "Offer Letter",
    };
  }

  if (isRejectMail) {
    return {
      id: `mail-${Date.now()}`,
      fromName: snapshot.hrManagerName,
      fromEmail: snapshot.hrManagerEmail,
      toName: targetCand?.name ?? "Candidate",
      toEmail: targetCand?.email ?? "candidate@example.com",
      subject: `Update on your ${targetCand?.role ?? "application"} at ${snapshot.hrCompanyName}`,
      body: `Hi ${firstName},\n\nThank you for taking the time to speak with our team about the ${targetCand?.role ?? ""} role at ${snapshot.hrCompanyName}. We truly appreciated learning about your experience in ${targetCand?.skills.slice(0, 2).join(" and ") ?? "your domain"}.\n\nAfter careful review, we have decided to move forward with other candidates whose current alignment matches our immediate priorities. With your permission, we would love to keep your profile in our talent pool for upcoming openings.\n\nWishing you every success ahead,\n${snapshot.hrManagerName}\n${snapshot.hrCompanyName}`,
      tone,
      category: "Status Update",
    };
  }

  if (isInterviewMail) {
    const slotText = matchedInterview
      ? `${matchedInterview.dateLabel} at ${matchedInterview.time} (${matchedInterview.duration}, ${matchedInterview.format} with ${matchedInterview.interviewerName})`
      : "this Tuesday or Wednesday for a 45-minute video conversation";
    return {
      id: `mail-${Date.now()}`,
      fromName: snapshot.hrManagerName,
      fromEmail: snapshot.hrManagerEmail,
      toName: targetCand?.name ?? "Candidate",
      toEmail: targetCand?.email ?? "candidate@example.com",
      subject: `Interview Invitation: ${targetCand?.role ?? "Role"} at ${snapshot.hrCompanyName}`,
      body: `Hi ${firstName},\n\nOur hiring team was very impressed by your background in ${targetCand?.skills.slice(0, 3).join(", ") ?? "product and engineering"} (${targetCand?.aiMatch ?? 92}% role match for ${targetCand?.role ?? "our opening"}).\n\nWe would love to invite you to the next interview round: ${slotText}.\n\nPlease confirm if this works or pick another time via our booking calendar. Looking forward to speaking with you!\n\nBest regards,\n${snapshot.hrManagerName}\n${snapshot.hrCompanyName}`,
      tone,
      category: "Interview Invitation",
    };
  }

  return {
    id: `mail-${Date.now()}`,
    fromName: snapshot.hrManagerName,
    fromEmail: snapshot.hrManagerEmail,
    toName: targetCand?.name ?? "Candidate",
    toEmail: targetCand?.email ?? "candidate@example.com",
    subject: `Connecting regarding ${targetCand?.role ?? "opportunity"} at ${snapshot.hrCompanyName}`,
    body:
      tone === "direct"
        ? `Hi ${firstName},\n\nWe reviewed your profile for our ${targetCand?.role ?? "open"} role (${targetCand?.aiMatch ?? 90}% skill alignment in ${targetCand?.skills.slice(0, 2).join(" & ") ?? "core skills"}). Are you available this week for a 30-minute intro call?\n\nBest,\n${snapshot.hrManagerName}\n${snapshot.hrCompanyName}`
        : `Hi ${firstName},\n\nI hope you're having a great week! Your experience at ${targetCand?.currentCompany ?? "your current team"} with ${targetCand?.skills.slice(0, 3).join(", ") ?? "relevant skills"} stood out for our ${targetCand?.role ?? "open"} position at ${snapshot.hrCompanyName}.\n\nWould you be open to a quick conversation this week to discuss the role and your career goals?\n\nWarm regards,\n${snapshot.hrManagerName}\n${snapshot.hrCompanyName}`,
    tone,
    category: "Candidate Outreach",
  };
}

function tryParseMutationCommand(
  query: string,
  snapshot: WorkspaceSnapshot,
  lastContext?: ChatMessage["contextEntity"]
): { mutation: WorkspaceMutationAction; applied: AppliedUpdateCardData; text: string } | null {
  const q = query.trim();
  const lower = q.toLowerCase();

  // Ignore pure questions/explanations
  if (
    /^(how|why|what|when|where|can i|could i|explain|doubt|tell me about)\b/i.test(
      lower
    ) &&
    !/^(add|create|update|move|change|complete|mark|save)\b/i.test(lower)
  ) {
    return null;
  }

  // 1. Update Candidate Stage: e.g. "update Olivia Bennett stage to Interview" or "move Ethan to Shortlisted"
  const stageMatch = q.match(
    /\b(?:update|move|change|set)\s+(.+?)\s+(?:stage\s+)?to\s+(applied|screening|shortlisted|interview|hired)\b/i
  );
  if (stageMatch) {
    const rawTarget = stageMatch[1].trim();
    const rawStage = stageMatch[2].trim();
    const stageMap: Record<string, CandidateStage> = {
      applied: "Applied",
      screening: "Screening",
      shortlisted: "Shortlisted",
      interview: "Interview",
      hired: "Hired",
    };
    const nextStage = stageMap[rawStage.toLowerCase()];
    const cand = findMentionedCandidate(
      rawTarget,
      snapshot.hrCandidates,
      lastContext?.candidateName
    );
    if (cand && nextStage) {
      return {
        mutation: {
          type: "update_candidate_stage",
          candidateId: cand.id,
          candidateName: cand.name,
          previousStage: cand.stage,
          nextStage,
        },
        applied: {
          title: "Candidate Stage Updated",
          description: `${cand.name} (${cand.role}) moved from ${cand.stage} → ${nextStage}. Persisted to HR Candidates.`,
          badge: nextStage,
          href: `/hr/candidates/${cand.id}`,
          hrefLabel: `View ${cand.name}'s profile`,
        },
        text: `Done! I updated **${cand.name}**'s pipeline stage from **${cand.stage}** to **${nextStage}** on the HR Candidates page.`,
      };
    }
  }

  // 2. Update Job Status: e.g. "update Data Analyst job status to Interviewing"
  const jobStatusMatch = q.match(
    /\b(?:update|change|set)\s+(.+?)\s+(?:job\s+)?status\s+to\s+(active|in-progress|screening|interviewing|offer stage|draft|paused|closed|filled|on-hold|cancelled)\b/i
  );
  if (jobStatusMatch) {
    const rawJob = jobStatusMatch[1].trim();
    const rawStatus = jobStatusMatch[2].trim().toLowerCase();
    const statusMap: Record<string, JobHiringStatus> = {
      active: "Active",
      "in-progress": "In-progress",
      screening: "Screening",
      interviewing: "Interviewing",
      "offer stage": "Offer stage",
      draft: "Draft",
      paused: "Paused",
      closed: "Closed",
      filled: "Filled",
      "on-hold": "On-hold",
      cancelled: "Cancelled",
    };
    const nextStatus = statusMap[rawStatus];
    const job = findMentionedHrJob(
      rawJob,
      snapshot.hrJobs,
      lastContext?.jobTitle
    );
    if (job && nextStatus) {
      return {
        mutation: {
          type: "update_job_status",
          jobId: job.id,
          jobTitle: job.title,
          previousStatus: job.hiringStatus,
          nextStatus,
        },
        applied: {
          title: "HR Job Status Updated",
          description: `${job.title} changed from ${job.hiringStatus} → ${nextStatus}.`,
          badge: nextStatus,
          href: `/hr/jobs/${job.id}`,
          hrefLabel: "Open job details",
        },
        text: `Updated **${job.title}** status from **${job.hiringStatus}** to **${nextStatus}** in HR Jobs.`,
      };
    }
  }

  // 3. Update Offer Status: e.g. "update Daniel Kim offer to Offer sent"
  const offerMatch = q.match(
    /\b(?:update|change|set|approve)\s+(.+?)\s+offer\s+(?:status\s+)?to\s+(awaiting approval|offer sent|in negotiation|draft)\b/i
  );
  if (offerMatch) {
    const targetName = offerMatch[1].trim().toLowerCase();
    const rawStatus = offerMatch[2].trim().toLowerCase();
    const statusMap: Record<string, OfferStatus> = {
      "awaiting approval": "Awaiting approval",
      "offer sent": "Offer sent",
      "in negotiation": "In negotiation",
      draft: "Draft",
    };
    const offer = snapshot.hrOffers.find((o) =>
      o.candidateName.toLowerCase().includes(targetName)
    );
    const nextStatus = statusMap[rawStatus];
    if (offer && nextStatus) {
      return {
        mutation: {
          type: "update_offer_status",
          offerId: offer.id,
          candidateName: offer.candidateName,
          previousStatus: offer.status,
          nextStatus,
        },
        applied: {
          title: "Offer Status Updated",
          description: `${offer.candidateName} (${offer.role} · ${offer.annualSalary}) moved from ${offer.status} → ${nextStatus}.`,
          badge: nextStatus,
          href: "/hr/offers",
          hrefLabel: "Open HR Offers",
        },
        text: `Updated **${offer.candidateName}**'s offer status from **${offer.status}** to **${nextStatus}**.`,
      };
    }
  }

  // 4. Add Skill to Candidate Profile: e.g. "add skill React to candidate profile" or "add skill Figma to profile"
  const skillMatch = q.match(
    /\badd\s+skill\s+([a-zA-Z0-9.+/#&\s-]{2,32}?)(?:\s+to\s+(?:my\s+|candidate\s+)?profile)?$/i
  );
  if (skillMatch) {
    const skill = skillMatch[1].trim();
    if (skill) {
      return {
        mutation: {
          type: "add_candidate_skill",
          skill,
        },
        applied: {
          title: "Candidate Profile Updated",
          description: `Added skill "${skill}" to ${snapshot.candidateProfile.name}'s Candidate Profile.`,
          badge: "Profile updated",
          href: "/candidate/profile",
          hrefLabel: "View Candidate Profile",
        },
        text: `Added **${skill}** to **${snapshot.candidateProfile.name}**'s skills on the Candidate Profile page!`,
      };
    }
  }

  // 5. Complete Candidate Application Action: e.g. "complete Google assessment" or "mark action needed completed"
  if (
    /\b(complete|submit|finish|mark)\b.*\b(assessment|action needed|take-home|google)\b/i.test(
      lower
    )
  ) {
    const pendingApp = snapshot.candidateApplications.find(
      (a) => a.currentStep === "action_needed" && !a.actionCompleted
    );
    if (pendingApp) {
      return {
        mutation: {
          type: "complete_application_action",
          applicationId: pendingApp.id,
          jobTitle: pendingApp.jobTitle,
          company: pendingApp.company,
        },
        applied: {
          title: "Application Action Completed",
          description: `Marked take-home assessment as submitted for ${pendingApp.jobTitle} at ${pendingApp.company}. Stage moved to Reviewed.`,
          badge: "Reviewed",
          href: "/candidate/applications",
          hrefLabel: "Open My Applications",
        },
        text: `Updated your **${pendingApp.jobTitle}** application at **${pendingApp.company}** — the take-home assessment is now marked **Reviewed** on \`/candidate/applications\`!`,
      };
    }
  }

  // 6. Add Quick Job: e.g. "add job Staff UX Researcher" or "create job Backend Lead"
  const addJobMatch = q.match(
    /^(?:add|create)\s+(?:a\s+)?(?:new\s+)?job(?:\s+opening)?(?:\s+called|\s+titled|\s+for|:)?\s+([a-zA-Z0-9\s/&+-]{3,50})$/i
  );
  if (addJobMatch) {
    const title = addJobMatch[1].trim();
    const id = `${title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${Date.now().toString().slice(-4)}`;
    const newJob: HrJob = {
      id,
      title,
      department: "Product & Engineering",
      location: "Remote",
      workMode: "Remote",
      applicants: 0,
      hiringStatus: "Active",
      postedDate: "Dec 17, 2026",
      priority: "Medium",
      salaryRange: "$130,000 – $160,000",
      employmentType: "Full-time",
      summary: `Lead key initiatives as ${title} at ${snapshot.hrCompanyName}.`,
      responsibilities: `Own end-to-end delivery and collaborate with cross-functional teams as ${title}.`,
      requirements: `3+ years of relevant domain experience for ${title}.`,
      clientName: snapshot.hrCompanyName,
      publishTarget: "career-site",
      requiredSkills: ["Communication", "Problem Solving", "Collaboration"],
    };
    return {
      mutation: {
        type: "add_job",
        job: newJob,
      },
      applied: {
        title: "New Job Added & Published",
        description: `Created "${title}" (Active · Remote · Published to Career Site & Candidate Jobs).`,
        badge: "Active",
        href: "/hr/jobs",
        hrefLabel: "View in HR Jobs",
      },
      text: `Added **${title}** as an Active Remote job in HR Jobs (and synced to Candidate Browse Jobs)! You can customize or edit its details anytime.`,
    };
  }

  // 7. Add Quick Candidate: e.g. "add candidate Priya Sharma for Data Analyst"
  const addCandMatch = q.match(
    /^(?:add|create)\s+(?:a\s+)?(?:new\s+)?candidate\s+([a-zA-Z\s]{3,40}?)(?:\s+(?:for|as|role)\s+([a-zA-Z0-9\s/&+-]{3,40}))?$/i
  );
  if (addCandMatch) {
    const name = addCandMatch[1].trim();
    const role = (addCandMatch[2] ?? "Product Designer").trim();
    const id = `${name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${Date.now().toString().slice(-4)}`;
    const matchedJob = snapshot.hrJobs.find((j) =>
      j.title.toLowerCase().includes(role.toLowerCase())
    );
    const newCandidate: HrCandidate = {
      id,
      name,
      role: matchedJob?.title ?? role,
      jobId: matchedJob?.id ?? snapshot.hrJobs[0]?.id ?? "senior-product-designer",
      aiMatch: 88,
      stage: "Applied",
      experience: "4 years",
      experienceYears: 4,
      location: "Remote",
      workMode: "Remote",
      currentCompany: "Independent",
      noticePeriod: "2 weeks",
      expectedSalary: "$135,000",
      appliedDate: "Dec 17, 2026",
      skills: ["Communication", "Collaboration", role],
      summary: `${name} applied for ${matchedJob?.title ?? role} with 4 years of relevant experience.`,
      matchReason: `88% · ${role}`,
      eligibilityNote: "Needs confirmation · Verify work authorization",
      email: `${name.toLowerCase().replace(/\s+/g, ".")}@example.com`,
      phone: "+1 (415) 555-0199",
      portfolioUrl: `${name.toLowerCase().replace(/\s+/g, "")}.example`,
      githubUrl: `github.com/${name.toLowerCase().replace(/\s+/g, "-")}`,
      bucket: "recent",
    };
    return {
      mutation: {
        type: "add_candidate",
        candidate: newCandidate,
      },
      applied: {
        title: "New Candidate Added",
        description: `Added ${name} for ${newCandidate.role} (88% AI match · Applied stage).`,
        badge: "Applied",
        href: "/hr/candidates",
        hrefLabel: "View in HR Candidates",
      },
      text: `Added **${name}** as a new candidate for **${newCandidate.role}** (88% AI match) in HR Candidates!`,
    };
  }

  return null;
}

/**
 * Main response generator for the HR & Candidate AI Chatbot.
 */
export function generateChatbotReply(
  rawQuery: string,
  scope: ChatScope,
  snapshot: WorkspaceSnapshot,
  lastContext?: ChatMessage["contextEntity"]
): ChatbotReplyResult {
  const query = rawQuery.trim();
  const q = query.toLowerCase();

  // 0. Greetings
  if (/^(hi|hello|hey|good morning|good afternoon|good evening)[!.\s]*$/i.test(q)) {
    return {
      message: {
        text:
          `Hello! I am your **Recruitment Management 360 AI Chatbot**.\n\n` +
          `I only work from your **HR Pages** and **Candidate Pages** data so everything stays accurate:\n` +
          `• **Ask & Clarify Doubts**: Ask about any live job, candidate, interview, offer, application, profile, or how any page feature works.\n` +
          `• **Predict**: Predict candidate hire likelihood, pipeline bottlenecks, or candidate job/application success.\n` +
          `• **Gmail-style Mail**: Draft and open ready-to-send emails directly in Google Gmail.\n` +
          `• **Add & Update**: Add new jobs/candidates or update stages, statuses, skills, and assessments directly here.`,
        scopeUsed: scope,
        followUps: [
          "Predict hiring chance for Olivia Bennett",
          "Draft a Gmail interview invite for Ethan Williams",
          "Explain Competitive Intelligence in Candidate page",
          "Show live HR & Candidate summary",
        ],
      },
    };
  }

  // 1. Strict Domain Guardrail
  if (!isQueryInWorkspaceScope(query, snapshot)) {
    return {
      message: {
        outOfScope: true,
        scopeUsed: scope,
        text:
          `I can only help with **Recruitment Management 360's HR Pages and Candidate Pages**.\n\n` +
          `Your question doesn't appear to be about the HR workspace (Jobs, Candidates, Interviews, Offers, Analytics, Settings) or the Candidate workspace (Browse Jobs, Applications, Profile, Resume Analyzer, Insights, Settings).\n\n` +
          `Try asking about live candidates, job openings, predictions, Gmail drafts, or any page feature you want explained!`,
        followUps: [
          "Which jobs are currently open in HR?",
          "Predict Sophia Chen's best job match",
          "Draft a Gmail offer email for Daniel Kim",
        ],
      },
    };
  }

  const portal = detectPortalIntent(query, scope, lastContext?.portal);

  // Respect strict scope toggle if user locked to HR Only or Candidate Only
  if (scope === "hr" && /\b(sophia chen's profile|my applications|candidate portal|candidate page|competitive intelligence|resume analyzer|blocked companies|candidate insights)\b/i.test(q)) {
    return {
      message: {
        scopeUsed: scope,
        text: `Your chatbot scope is currently set to **HR Pages Only**. Switch the scope pill at the top to **All (HR + Candidate)** or **Candidate Pages Only** if you want me to answer from the Candidate Portal pages.`,
        followUps: [
          "Show active HR jobs & pipeline",
          "Predict pipeline bottlenecks",
        ],
      },
    };
  }
  if (scope === "candidate" && /\b(olivia bennett|ethan williams|hr offers|blueprint|page layout|hr analytics|client lookup|forecast details)\b/i.test(q)) {
    return {
      message: {
        scopeUsed: scope,
        text: `Your chatbot scope is currently set to **Candidate Pages Only**. Switch the scope pill at the top to **All (HR + Candidate)** or **HR Pages Only** to inspect HR workspace records.`,
        followUps: [
          "Show my applications & pending actions",
          "Predict my top matching job",
        ],
      },
    };
  }

  // 2. Check Add / Update Mutation Commands
  const mutationAttempt = tryParseMutationCommand(query, snapshot, lastContext);
  if (mutationAttempt) {
    return {
      mutation: mutationAttempt.mutation,
      message: {
        text: mutationAttempt.text,
        scopeUsed: scope,
        appliedUpdate: mutationAttempt.applied,
        links: [
          {
            label: mutationAttempt.applied.hrefLabel,
            href: mutationAttempt.applied.href,
          },
        ],
        followUps: [
          "Show updated workspace summary",
          "Open Add / Update Studio to edit more",
        ],
      },
    };
  }

  // 3. Gmail / Email Drafting Intent
  if (
    /\b(mail|gmail|email|e-mail|outreach|draft.*message|write.*to|send.*to)\b/i.test(
      q
    ) &&
    !/\b(email preferences|communication channels|recovery email|company email)\b/i.test(
      q
    )
  ) {
    const draft = buildGmailDraft(query, snapshot, lastContext?.candidateName);
    return {
      message: {
        text: `Here is a **Google Gmail-ready draft** built from your live workspace details for **${draft.toName}**. You can open it straight in Gmail, edit it in the Gmail Composer, or copy it in one click:`,
        scopeUsed: scope,
        emailDraft: draft,
        contextEntity: {
          candidateName: draft.toName,
          portal: draft.category === "Candidate Follow-up" ? "candidate" : "hr",
        },
        followUps: [
          "Make the Gmail tone shorter and more direct",
          "Predict hire chance for " + draft.toName,
        ],
      },
    };
  }

  // 4. Prediction Intent
  if (
    /\b(predict|prediction|forecast|probability|likelihood|chance|chances|risk|who will|best fit|bottleneck)\b/i.test(
      q
    )
  ) {
    const cand = findMentionedCandidate(
      query,
      snapshot.hrCandidates,
      lastContext?.candidateName
    );
    if (cand && portal !== "candidate") {
      const prediction = buildCandidatePrediction(
        cand,
        snapshot.hrJobs,
        snapshot.hrInterviews
      );
      return {
        message: {
          text: `Here is the live prediction for **${cand.name}** from your HR Candidates & Jobs data:`,
          scopeUsed: scope,
          prediction,
          contextEntity: { candidateName: cand.name, portal: "hr" },
          links: [
            { label: `Open ${cand.name}'s profile`, href: `/hr/candidates/${cand.id}` },
            { label: "HR Candidates", href: "/hr/candidates" },
          ],
          followUps: [
            `Draft a Gmail invite for ${cand.name}`,
            `Update ${cand.name} stage to Interview`,
          ],
        },
      };
    }

    if (portal === "candidate" || /\b(sophia|my|application|job match)\b/i.test(q)) {
      const prediction = buildCandidatePortalPrediction(snapshot);
      return {
        message: {
          text: `Here is your live **Candidate Page Prediction** based on your Profile, Applications, and Browse Jobs data:`,
          scopeUsed: scope,
          prediction,
          contextEntity: { portal: "candidate" },
          links: [
            { label: "My Applications", href: "/candidate/applications" },
            { label: "Browse Jobs", href: "/candidate/jobs" },
            { label: "My Profile", href: "/candidate/profile" },
          ],
          followUps: [
            "Complete Google assessment now",
            "Draft a Gmail follow-up for Google PM",
          ],
        },
      };
    }

    const prediction = buildPipelinePrediction(snapshot);
    return {
      message: {
        text: `Here is the live **HR Hiring Pipeline Prediction** across your active openings, interviews, and pending offers:`,
        scopeUsed: scope,
        prediction,
        contextEntity: { portal: "hr" },
        links: [
          { label: "HR Analytics", href: "/hr/analytics" },
          { label: "Pending Offers", href: "/hr/offers" },
        ],
        followUps: [
          "Predict hiring chance for Olivia Bennett",
          "Which offers are awaiting approval?",
        ],
      },
    };
  }

  // 5. Specific Candidate Lookup (HR Candidates Page)
  const mentionedCandidate = findMentionedCandidate(
    query,
    snapshot.hrCandidates,
    lastContext?.candidateName
  );
  if (mentionedCandidate && portal !== "candidate") {
    const matchedInterview = snapshot.hrInterviews.find(
      (i) => i.candidateName.toLowerCase() === mentionedCandidate.name.toLowerCase()
    );
    return {
      message: {
        scopeUsed: scope,
        contextEntity: { candidateName: mentionedCandidate.name, portal: "hr" },
        text:
          `**${mentionedCandidate.name}** — ${mentionedCandidate.role}\n\n` +
          `• **Stage**: ${mentionedCandidate.stage} · **AI Match**: ${mentionedCandidate.aiMatch}%\n` +
          `• **Experience**: ${mentionedCandidate.experience} (${mentionedCandidate.currentCompany ?? "Current company N/A"})\n` +
          `• **Location**: ${mentionedCandidate.location} (${mentionedCandidate.workMode ?? "Hybrid"})\n` +
          `• **Notice & Expected Comp**: ${mentionedCandidate.noticePeriod ?? "N/A"} · ${mentionedCandidate.expectedSalary ?? "N/A"}\n` +
          `• **Skills**: ${mentionedCandidate.skills.join(", ")}\n` +
          `• **Eligibility Note**: ${mentionedCandidate.eligibilityNote}\n` +
          (matchedInterview
            ? `• **Interview**: ${matchedInterview.status} — ${matchedInterview.time} (${matchedInterview.interviewType} with ${matchedInterview.interviewerName})\n`
            : "") +
          `\n**Why matched**: ${mentionedCandidate.matchReason}. ${mentionedCandidate.summary}`,
        links: [
          {
            label: `Open ${mentionedCandidate.name}`,
            href: `/hr/candidates/${mentionedCandidate.id}`,
          },
          { label: "All HR Candidates", href: "/hr/candidates" },
        ],
        followUps: [
          `Predict hire chance for ${mentionedCandidate.name}`,
          `Draft a Gmail email for ${mentionedCandidate.name}`,
          `Update ${mentionedCandidate.name} stage to Interview`,
        ],
      },
    };
  }

  // 6. Specific HR Job Lookup
  const mentionedJob = findMentionedHrJob(
    query,
    snapshot.hrJobs,
    lastContext?.jobTitle
  );
  if (mentionedJob && portal !== "candidate") {
    const jobCands = snapshot.hrCandidates.filter(
      (c) => c.jobId === mentionedJob.id
    );
    return {
      message: {
        scopeUsed: scope,
        contextEntity: { jobTitle: mentionedJob.title, portal: "hr" },
        text:
          `**${mentionedJob.title}** (${mentionedJob.hiringStatus})\n\n` +
          `• **Department**: ${mentionedJob.department} · **Priority**: ${mentionedJob.priority}\n` +
          `• **Location**: ${mentionedJob.location} (${mentionedJob.workMode})\n` +
          `• **Compensation**: ${mentionedJob.salaryRange} · ${mentionedJob.employmentType}\n` +
          `• **Applicants**: ${mentionedJob.applicants} · **Posted**: ${mentionedJob.postedDate}\n` +
          `• **Matched Candidates in HR**: ${jobCands.length > 0 ? jobCands.map((c) => `${c.name} (${c.aiMatch}%, ${c.stage})`).join(", ") : "Check HR Candidates for cross-matched talent"}\n\n` +
          `**Summary**: ${mentionedJob.summary}`,
        links: [
          { label: `Open ${mentionedJob.title}`, href: `/hr/jobs/${mentionedJob.id}` },
          { label: "All HR Jobs", href: "/hr/jobs" },
        ],
        followUps: [
          `Update ${mentionedJob.title} status to Offer stage`,
          "Predict pipeline bottlenecks",
        ],
      },
    };
  }

  // 7. Page-Specific Doubt & Explanation Topics (HR + Candidate)

  // 7a. Explain Competitive Intelligence / Application Tracker (Candidate Page)
  if (/\b(competitive intelligence|percentile|match segments|action needed|application tracker|applications?)\b/i.test(q) && (portal === "candidate" || !/\bhr\b/i.test(q))) {
    const apps = snapshot.candidateApplications;
    const pending = apps.filter((a) => a.currentStep === "action_needed" && !a.actionCompleted);
    return {
      message: {
        scopeUsed: scope,
        contextEntity: { portal: "candidate" },
        text:
          `**Candidate Applications & Competitive Intelligence Explained** (/candidate/applications)\n\n` +
          `1. **6-Step Tracker**: Each application moves through **Sent → Confirmed → Reviewed → Action needed → Interview → Offer**.\n` +
          `2. **Live Status**: You currently have **${apps.length} applications**:\n` +
          apps
            .map(
              (a) =>
                `   • **${a.jobTitle}** at **${a.company}**: ${a.statusBadge} (${a.interviewLabel}) — Top ${a.competitiveIntelligence.topPercentile}% among ${a.competitiveIntelligence.totalApplicants} applicants (${a.competitiveIntelligence.matchedSkillsCount}/${a.competitiveIntelligence.totalTopSkillsCount} top skills matched)`
            )
            .join("\n") +
          `\n3. **What Competitive Intelligence means**: It compares your **Past Experience, Current Role, and Skills** (scored out of 5) against the total applicant pool, showing matched vs missing skills and degree distribution.\n` +
          (pending.length > 0
            ? `\n**Action needed right now**: ${pending[0].company} (${pending[0].jobTitle}) requires completing the take-home assessment. You can tell me *"complete Google assessment"* to mark it submitted!`
            : ""),
        links: [
          { label: "Open My Applications", href: "/candidate/applications" },
        ],
        followUps:
          pending.length > 0
            ? ["Complete Google assessment", "Draft a Gmail follow-up for Google"]
            : ["Predict my Candidate job chances"],
      },
    };
  }

  // 7b. Explain Create Job / Save vs Publish / Page Layout / Templates (HR Page)
  if (/\b(save and publish|publish|page layout|custom field|unused fields|job template|templates|forecast|create job|new job)\b/i.test(q)) {
    return {
      message: {
        scopeUsed: scope,
        contextEntity: { portal: "hr" },
        text:
          `**How Create Job Opening, Publishing & Page Layout Work** (/hr/jobs/new & /hr/jobs/layout)\n\n` +
          `• **Save vs Save as Draft vs Save and publish**:\n` +
          `  1. **Save**: Stores the job inside HR Jobs with your selected status without pushing it externally.\n` +
          `  2. **Save as Draft**: Keeps the opening internal as \`Draft\` so you can refine details before candidates see it.\n` +
          `  3. **Save and publish** (*Career Site* / *Job Boards* / *Career Site and Free Job Boards*): Publishes the job in HR Jobs AND syncs it live to the Candidate Job Board (\`/candidate/jobs\`).\n` +
          `• **Edit Page Layout** (\`/hr/jobs/layout\`): Lets you drag/organize sections, add up to 20 custom field types (Pick List, Currency, Date, Checkbox, URL, etc.), or hide optional fields into **Unused Fields**.\n` +
          `• **Job Templates**: You currently have **${snapshot.jobTemplates.length} templates** ready to pre-fill job descriptions, skills, and benefits.`,
        links: [
          { label: "Create Job Opening", href: "/hr/jobs/new" },
          { label: "Page Layout Editor", href: "/hr/jobs/layout" },
        ],
        followUps: [
          "Add job Senior UX Researcher",
          "Show all active HR jobs",
        ],
      },
    };
  }

  // 7c. Explain Resume Analyzer / Candidate Profile (Candidate Page)
  if (/\b(resume|ats|analyzer|profile|completion|skills|visibility)\b/i.test(q) && (portal === "candidate" || /\bsophia\b/i.test(q))) {
    const p = snapshot.candidateProfile;
    return {
      message: {
        scopeUsed: scope,
        contextEntity: { portal: "candidate" },
        text:
          `**Candidate Profile & Resume Analyzer Explained** (/candidate/profile)\n\n` +
          `• **Current Profile**: **${p.name}** (${p.title} · ${p.location})\n` +
          `• **Profile Completion**: **${p.completionPercent}%** · Recruiter visibility: **${p.visibleToRecruiters ? "Visible" : "Hidden"}**\n` +
          `• **Current Skills (${p.skills.length})**: ${p.skills.join(", ")}\n` +
          `• **How Resume Analyzer works**: When you upload a resume (\`.pdf\`, \`.doc\`, \`.docx\`, \`.txt\`, \`.md\`, \`.rtf\`) or paste resume text, the analyzer extracts skills against a 60+ skill dictionary, computes an **ATS Readiness Score**, highlights strengths, and lists missing skills for target jobs.\n` +
          `• **Tip**: You can tell me *"add skill React to profile"* to add a new skill directly!`,
        links: [
          { label: "Open My Profile", href: "/candidate/profile" },
          { label: "Candidate Insights", href: "/candidate/insights" },
        ],
        followUps: [
          "Add skill Stakeholder Management to profile",
          "Predict my Candidate job match",
        ],
      },
    };
  }

  // 7d. Explain Candidate Insights & Post Impressions
  if (/\b(insight|insights|impression|impressions|viewer|viewers|search appearance|post|posts)\b/i.test(q)) {
    const a = snapshot.candidateAnalytics;
    return {
      message: {
        scopeUsed: scope,
        contextEntity: { portal: "candidate" },
        text:
          `**Candidate Insights & Post Impressions** (/candidate/insights & /candidate)\n\n` +
          `• **Profile Views**: **${a.profileViews}** (${a.profileViewsDelta})\n` +
          `• **Search Appearances**: **${a.searchAppearances}** (${a.searchAppearancesDelta})\n` +
          `• **Top Search Keywords**: ${a.topSearchKeywords.map((k) => `${k.keyword} (${k.percent}%)`).join(", ")}\n` +
          `• **Recent Viewers**: ${a.recentViewers.slice(0, 3).map((v) => `${v.viewerName} at ${v.company} via ${v.source}`).join("; ")}\n` +
          `• **Feed Posts**: **${snapshot.candidatePosts.length} posts** live on \`/candidate\`, where likes and comments also boost post impressions and unique viewer counts.`,
        links: [
          { label: "Open Insights", href: "/candidate/insights" },
          { label: "Candidate Overview", href: "/candidate" },
        ],
        followUps: [
          "Predict my Candidate job chances",
          "Show Candidate Settings options",
        ],
      },
    };
  }

  // 7e. Explain Candidate Settings (Privacy, Blocked Companies, Theme, Language)
  if (/\b(block|blocked|hide from current|2fa|two-factor|theme|language|urgency|immediately|candidate settings)\b/i.test(q)) {
    const s = snapshot.candidateSettings;
    return {
      message: {
        scopeUsed: scope,
        contextEntity: { portal: "candidate" },
        text:
          `**Candidate Settings Explained** (/candidate/settings)\n\n` +
          `• **Job Search Urgency**: Currently set to **${s.jobSearchUrgency === "immediately" ? "Actively looking (Immediately)" : "Open to opportunities"}**.\n` +
          `• **Blocked Companies**: **${s.blockedCompanies.join(", ") || "None"}** (Hide from current company: **${s.hideFromCurrentCompany ? "On" : "Off"}**).\n` +
          `• **Security**: Two-factor auth is **${s.security.twoFactorEnabled ? "Enabled" : "Disabled"}**, with ${s.devices.length} tracked device sessions.\n` +
          `• **Appearance & Language**: Supports **Light / Dark / System** themes and **6 languages** (English, Hindi, Tamil, Spanish, French, German).`,
        links: [{ label: "Open Candidate Settings", href: "/candidate/settings" }],
      },
    };
  }

  // 7f. HR Offers Lookup
  if (/\b(offer|offers|awaiting approval|negotiation|salary)\b/i.test(q)) {
    const awaiting = snapshot.hrOffers.filter((o) => o.status === "Awaiting approval");
    const sent = snapshot.hrOffers.filter((o) => o.status === "Offer sent");
    return {
      message: {
        scopeUsed: scope,
        contextEntity: { portal: "hr" },
        text:
          `**HR Offers Summary** (/hr/offers)\n\n` +
          `• **Total Offers**: ${snapshot.hrOffers.length} (${awaiting.length} Awaiting approval, ${sent.length} Offer sent)\n` +
          `• **Awaiting Approval**: ${awaiting.map((o) => `${o.candidateName} (${o.role} · ${o.annualSalary}, start ${o.startDate})`).join("; ") || "None"}\n\n` +
          `You can approve/update an offer right here by saying *"update Daniel Kim offer to Offer sent"* or draft an offer email in Gmail!`,
        links: [{ label: "Open HR Offers", href: "/hr/offers" }],
        followUps: [
          "Draft a Gmail offer email for Daniel Kim",
          "Update Daniel Kim offer to Offer sent",
        ],
      },
    };
  }

  // 7g. HR Interviews Lookup
  if (/\b(interview|interviews|schedule|scorecard|reschedule)\b/i.test(q)) {
    const upcoming = snapshot.hrInterviews.filter((i) => i.status === "Upcoming");
    const completed = snapshot.hrInterviews.filter((i) => i.status === "Completed");
    return {
      message: {
        scopeUsed: scope,
        contextEntity: { portal: "hr" },
        text:
          `**HR Interviews Summary** (/hr/interviews)\n\n` +
          `• **Upcoming (${upcoming.length})**:\n` +
          upcoming
            .slice(0, 5)
            .map(
              (i) =>
                `  - **${i.time}** · **${i.candidateName}** (${i.role}) — ${i.interviewType} with ${i.interviewerName}`
            )
            .join("\n") +
          `\n• **Completed (${completed.length})**: ${completed.map((i) => i.candidateName).join(", ") || "None"}\n\n` +
          `**How scorecards work**: Inside each interview on \`/hr/interviews\`, interviewers submit thumbs-up/down question ratings and preparation feedback before offer approval.`,
        links: [{ label: "Open HR Interviews", href: "/hr/interviews" }],
        followUps: [
          "Draft a Gmail interview invite for Sophia Chen",
          "Predict hiring chance for Olivia Bennett",
        ],
      },
    };
  }

  // 7h. HR Analytics / Blueprint / Pipeline
  if (/\b(analytics|blueprint|velocity|time-to-fill|time-to-hire|pipeline|operations)\b/i.test(q)) {
    return {
      message: {
        scopeUsed: scope,
        contextEntity: { portal: "hr" },
        text:
          `**HR Analytics & Blueprint Explained** (/hr/analytics)\n\n` +
          `• **Hiring Funnel**: ${HR_PIPELINE_STAGES.map((s) => `${s.label}: ${s.count}`).join(" → ")}\n` +
          `• **Key Metrics**: Avg hiring velocity is **${HR_KPI_STATS.hiringVelocityDays} days** (improved by ${HR_KPI_STATS.hiringVelocityDelta}).\n` +
          `• **Blueprint Pending Actions**: Highlights stalled stages, draft jobs not yet published, and offers waiting for approval so recruiters can unblock bottlenecks early.`,
        links: [{ label: "Open HR Analytics", href: "/hr/analytics" }],
        followUps: ["Predict pipeline bottlenecks"],
      },
    };
  }

  // 7i. Candidate Browse Jobs List
  if (portal === "candidate" && /\b(job|jobs|browse|openings|match|recommended)\b/i.test(q)) {
    const topJobs = [...snapshot.candidateJobs]
      .sort((a, b) => b.matchPercent - a.matchPercent)
      .slice(0, 5);
    return {
      message: {
        scopeUsed: scope,
        contextEntity: { portal: "candidate" },
        text:
          `**Top Matching Jobs on Candidate Browse Jobs** (/candidate/jobs)\n\n` +
          topJobs
            .map(
              (j) =>
                `• **${j.title}** at **${j.company}** — **${j.matchPercent}% match** · ${j.workMode} (${j.location}) · ${j.salaryRange}${j.saved ? " ★ Saved" : ""}`
            )
            .join("\n") +
          `\n\nYou can filter by Remote, Hybrid, On-site, Full-time, Internship, Experience Level, and Salary inside \`/candidate/jobs\`.`,
        links: [{ label: "Browse Candidate Jobs", href: "/candidate/jobs" }],
        followUps: [
          "Predict my Candidate job match",
          "Explain Competitive Intelligence in Applications",
        ],
      },
    };
  }

  // 7j. General HR Jobs / Candidates / Workspace Summary
  const activeJobs = snapshot.hrJobs.filter(
    (j) => !["Draft", "Closed", "Cancelled"].includes(j.hiringStatus)
  );
  const topCands = [...snapshot.hrCandidates]
    .sort((a, b) => b.aiMatch - a.aiMatch)
    .slice(0, 4);

  return {
    message: {
      scopeUsed: scope,
      contextEntity: { portal: portal === "candidate" ? "candidate" : "hr" },
      text:
        `**Live HR & Candidate Workspace Summary**\n\n` +
        `**HR Pages** (\`/hr\`):\n` +
        `• **Jobs (${snapshot.hrJobs.length} total, ${activeJobs.length} active)**: ${activeJobs.slice(0, 3).map((j) => `${j.title} (${j.hiringStatus})`).join(", ")}\n` +
        `• **Top Candidates (${snapshot.hrCandidates.length})**: ${topCands.map((c) => `${c.name} (${c.aiMatch}%, ${c.stage})`).join(", ")}\n` +
        `• **Interviews**: ${snapshot.hrInterviews.filter((i) => i.status === "Upcoming").length} upcoming · **Offers**: ${snapshot.hrOffers.filter((o) => o.status === "Awaiting approval").length} awaiting approval\n\n` +
        `**Candidate Pages** (\`/candidate\`):\n` +
        `• **Profile**: ${snapshot.candidateProfile.name} (${snapshot.candidateProfile.completionPercent}% complete, ${snapshot.candidateProfile.skills.length} skills)\n` +
        `• **Jobs Board**: ${snapshot.candidateJobs.length} jobs · **Applications**: ${snapshot.candidateApplications.length} active\n\n` +
        `Ask me to **explain** any page doubt, **predict** outcomes, **draft a Gmail**, or **add/update** any record!`,
      links: [
        { label: "HR Overview", href: "/hr" },
        { label: "HR Candidates", href: "/hr/candidates" },
        { label: "Candidate Overview", href: "/candidate" },
        { label: "Candidate Applications", href: "/candidate/applications" },
      ],
      followUps: [
        "Predict hire chance for Olivia Bennett",
        "Draft a Gmail invite for Ethan Williams",
        "Update Olivia Bennett stage to Interview",
      ],
    },
  };
}
