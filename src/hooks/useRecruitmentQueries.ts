"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  DEFAULT_JOB_PAGE_LAYOUT,
  DEFAULT_JOB_TEMPLATES,
} from "@/data/jobPostingData";
import {
  CANDIDATE_APPLICATIONS,
  CANDIDATE_JOBS,
  CANDIDATE_POSTS,
  CANDIDATE_PROFILE,
  CANDIDATE_PROFILE_ANALYTICS,
  DEFAULT_CANDIDATE_SETTINGS,
  HR_CANDIDATES,
  HR_INTERVIEWS,
  HR_JOBS,
  HR_KPI_STATS,
  HR_OFFERS,
  HR_PIPELINE_STAGES,
} from "@/data/mockData";
import { normalizePostAnalytics } from "@/lib/postAnalytics";
import type {
  CandidateApplication,
  CandidateJob,
  CandidatePost,
  CandidateProfile,
  CandidateSettings,
  HrCandidate,
  HrInterview,
  HrJob,
  HrOffer,
  JobHiringStatus,
  JobPageLayout,
  JobTemplate,
  ProfileAnalyticsData,
} from "@/types/recruitment";

const HR_JOBS_STORAGE_KEY = "rm360_hr_jobs_v1";
const HR_CANDIDATES_STORAGE_KEY = "rm360_hr_candidates_v1";
const HR_INTERVIEWS_STORAGE_KEY = "rm360_hr_interviews_v1";
const HR_OFFERS_STORAGE_KEY = "rm360_hr_offers_v1";
const CANDIDATE_JOBS_STORAGE_KEY = "rm360_candidate_jobs_v1";
const CANDIDATE_APPLICATIONS_STORAGE_KEY = "rm360_candidate_applications_v1";
const JOB_TEMPLATES_STORAGE_KEY = "rm360_job_templates_v1";
const JOB_LAYOUT_STORAGE_KEY = "rm360_job_layout_v1";

function loadHrJobs(): HrJob[] {
  if (typeof window === "undefined") return HR_JOBS;
  try {
    const raw = localStorage.getItem(HR_JOBS_STORAGE_KEY);
    if (!raw) return HR_JOBS;
    const parsed = JSON.parse(raw) as HrJob[];
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : HR_JOBS;
  } catch {
    return HR_JOBS;
  }
}

function saveHrJobs(jobs: HrJob[]) {
  try {
    localStorage.setItem(HR_JOBS_STORAGE_KEY, JSON.stringify(jobs));
  } catch {
    // Ignore storage errors
  }
}

function loadCandidateJobs(): CandidateJob[] {
  if (typeof window === "undefined") return CANDIDATE_JOBS;
  try {
    const raw = localStorage.getItem(CANDIDATE_JOBS_STORAGE_KEY);
    if (!raw) return CANDIDATE_JOBS;
    const parsed = JSON.parse(raw) as CandidateJob[];
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : CANDIDATE_JOBS;
  } catch {
    return CANDIDATE_JOBS;
  }
}

function saveCandidateJobs(jobs: CandidateJob[]) {
  try {
    localStorage.setItem(CANDIDATE_JOBS_STORAGE_KEY, JSON.stringify(jobs));
  } catch {
    // Ignore storage errors
  }
}

function stripHtmlText(input: string): string {
  return input.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
}

function mapHrJobToCandidateJob(job: HrJob): CandidateJob {
  const company = job.clientName?.trim() || "Acme Talent";
  const cleanSummary = stripHtmlText(job.summary) || "Join our growing team.";
  const cleanResp = stripHtmlText(job.responsibilities) || cleanSummary;
  const cleanReq = stripHtmlText(job.requirements) || "Relevant domain experience.";
  return {
    id: job.id,
    title: job.title,
    company,
    department: job.department || job.industry || "General",
    location: job.location || "Remote",
    workMode: job.workMode,
    salaryRange: job.salaryRange === "None" ? "Competitive" : job.salaryRange,
    salaryK: 130,
    level: job.workExperience && job.workExperience !== "None" ? job.workExperience : "Mid–Senior",
    experienceLevel: "Intermediate",
    employmentType: job.employmentType || "Full-time",
    postedAgo: "Just now",
    matchPercent: 92,
    rating: 4.7,
    reviewsCount: 120,
    companySize: `${job.industry || "Enterprise"} · ${company}`,
    category: "recommended",
    easilyApply: true,
    tags:
      job.requiredSkills && job.requiredSkills.length > 0
        ? job.requiredSkills.slice(0, 4)
        : [job.department || "Hiring", job.workMode],
    logoColor: "#0D7A6F",
    logoInitial: company.charAt(0).toUpperCase() || "A",
    about: cleanSummary,
    whatYoullDo: cleanResp,
    whatYoullBring: cleanReq,
  };
}

export function useHrOverview() {
  return useQuery({
    queryKey: ["hr", "overview"],
    queryFn: async () => ({
      kpis: HR_KPI_STATS,
      pipeline: HR_PIPELINE_STAGES,
    }),
  });
}

export function useHrJobs() {
  return useQuery({
    queryKey: ["hr", "jobs"],
    queryFn: async () => loadHrJobs(),
  });
}

export function useHrJob(id: string) {
  const { data: jobs = HR_JOBS, ...rest } = useHrJobs();
  return {
    data: jobs.find((j) => j.id === id) ?? jobs[0],
    ...rest,
  };
}

export function useCreateHrJob() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (newJob: HrJob) => newJob,
    onSuccess: (newJob) => {
      qc.setQueryData<HrJob[]>(["hr", "jobs"], (old) => {
        const current = old ?? loadHrJobs();
        const exists = current.some((j) => j.id === newJob.id);
        const next = exists
          ? current.map((j) => (j.id === newJob.id ? newJob : j))
          : [newJob, ...current];
        saveHrJobs(next);
        return next;
      });

      const shouldPublishToCandidateBoard =
        newJob.publishTarget === "career-site" ||
        newJob.publishTarget === "career-and-free-boards" ||
        newJob.publishTarget === "job-boards";

      if (shouldPublishToCandidateBoard && newJob.hiringStatus !== "Draft") {
        const candidateJob = mapHrJobToCandidateJob(newJob);
        qc.setQueryData<CandidateJob[]>(["candidate", "jobs"], (old) => {
          const current = old ?? loadCandidateJobs();
          const exists = current.some((j) => j.id === candidateJob.id);
          const next = exists
            ? current.map((j) => (j.id === candidateJob.id ? candidateJob : j))
            : [candidateJob, ...current];
          saveCandidateJobs(next);
          return next;
        });
      }
    },
  });
}

export function useUpdateHrJobStatus() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (payload: {
      id: string;
      hiringStatus: JobHiringStatus;
      publishTarget?: HrJob["publishTarget"];
    }) => payload,
    onSuccess: ({ id, hiringStatus, publishTarget }) => {
      let updatedJob: HrJob | undefined;
      qc.setQueryData<HrJob[]>(["hr", "jobs"], (old) => {
        const next = (old ?? loadHrJobs()).map((j) => {
          if (j.id !== id) return j;
          updatedJob = {
            ...j,
            hiringStatus,
            publishTarget: publishTarget ?? j.publishTarget,
          };
          return updatedJob;
        });
        saveHrJobs(next);
        return next;
      });

      if (
        updatedJob &&
        hiringStatus !== "Draft" &&
        hiringStatus !== "Closed" &&
        hiringStatus !== "Cancelled" &&
        (updatedJob.publishTarget === "career-site" ||
          updatedJob.publishTarget === "career-and-free-boards" ||
          updatedJob.publishTarget === "job-boards")
      ) {
        const candidateJob = mapHrJobToCandidateJob(updatedJob);
        qc.setQueryData<CandidateJob[]>(["candidate", "jobs"], (old) => {
          const current = old ?? loadCandidateJobs();
          const exists = current.some((j) => j.id === candidateJob.id);
          const next = exists
            ? current.map((j) => (j.id === candidateJob.id ? candidateJob : j))
            : [candidateJob, ...current];
          saveCandidateJobs(next);
          return next;
        });
      }
    },
  });
}

function loadJobTemplates(): JobTemplate[] {
  if (typeof window === "undefined") return DEFAULT_JOB_TEMPLATES;
  try {
    const raw = localStorage.getItem(JOB_TEMPLATES_STORAGE_KEY);
    if (!raw) return DEFAULT_JOB_TEMPLATES;
    const parsed = JSON.parse(raw) as JobTemplate[];
    return Array.isArray(parsed) && parsed.length > 0
      ? parsed
      : DEFAULT_JOB_TEMPLATES;
  } catch {
    return DEFAULT_JOB_TEMPLATES;
  }
}

export function useJobTemplates() {
  return useQuery({
    queryKey: ["hr", "job-templates"],
    queryFn: async () => loadJobTemplates(),
  });
}

export function useSaveJobTemplates() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (templates: JobTemplate[]) => templates,
    onSuccess: (templates) => {
      qc.setQueryData<JobTemplate[]>(["hr", "job-templates"], templates);
      try {
        localStorage.setItem(
          JOB_TEMPLATES_STORAGE_KEY,
          JSON.stringify(templates)
        );
      } catch {
        // Ignore storage errors
      }
    },
  });
}

function loadJobPageLayout(): JobPageLayout {
  if (typeof window === "undefined") return DEFAULT_JOB_PAGE_LAYOUT;
  try {
    const raw = localStorage.getItem(JOB_LAYOUT_STORAGE_KEY);
    if (!raw) return DEFAULT_JOB_PAGE_LAYOUT;
    const parsed = JSON.parse(raw) as JobPageLayout;
    return parsed?.sections?.length ? parsed : DEFAULT_JOB_PAGE_LAYOUT;
  } catch {
    return DEFAULT_JOB_PAGE_LAYOUT;
  }
}

export function useJobPageLayout() {
  return useQuery({
    queryKey: ["hr", "job-layout"],
    queryFn: async () => loadJobPageLayout(),
  });
}

export function useSaveJobPageLayout() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (layout: JobPageLayout) => layout,
    onSuccess: (layout) => {
      qc.setQueryData<JobPageLayout>(["hr", "job-layout"], layout);
      try {
        localStorage.setItem(JOB_LAYOUT_STORAGE_KEY, JSON.stringify(layout));
      } catch {
        // Ignore storage errors
      }
    },
  });
}

function loadHrCandidates(): HrCandidate[] {
  if (typeof window === "undefined") return HR_CANDIDATES;
  try {
    const raw = localStorage.getItem(HR_CANDIDATES_STORAGE_KEY);
    if (!raw) return HR_CANDIDATES;
    const parsed = JSON.parse(raw) as HrCandidate[];
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : HR_CANDIDATES;
  } catch {
    return HR_CANDIDATES;
  }
}

function saveHrCandidates(candidates: HrCandidate[]) {
  try {
    localStorage.setItem(HR_CANDIDATES_STORAGE_KEY, JSON.stringify(candidates));
  } catch {
    // Ignore storage errors
  }
}

export function useHrCandidates() {
  return useQuery({
    queryKey: ["hr", "candidates"],
    queryFn: async () => loadHrCandidates(),
  });
}

export function useAddHrCandidate() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (candidate: HrCandidate) => candidate,
    onSuccess: (candidate) => {
      qc.setQueryData<HrCandidate[]>(["hr", "candidates"], (old) => {
        const next = [candidate, ...(old ?? loadHrCandidates())];
        saveHrCandidates(next);
        return next;
      });
    },
  });
}

export function useUpdateHrCandidate() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (payload: {
      id: string;
      patch: Partial<HrCandidate>;
    }) => payload,
    onSuccess: ({ id, patch }) => {
      qc.setQueryData<HrCandidate[]>(["hr", "candidates"], (old) => {
        const next = (old ?? loadHrCandidates()).map((c) =>
          c.id === id ? { ...c, ...patch } : c
        );
        saveHrCandidates(next);
        return next;
      });
    },
  });
}

function loadHrInterviews(): HrInterview[] {
  if (typeof window === "undefined") return HR_INTERVIEWS;
  try {
    const raw = localStorage.getItem(HR_INTERVIEWS_STORAGE_KEY);
    if (!raw) return HR_INTERVIEWS;
    const parsed = JSON.parse(raw) as HrInterview[];
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : HR_INTERVIEWS;
  } catch {
    return HR_INTERVIEWS;
  }
}

function saveHrInterviews(interviews: HrInterview[]) {
  try {
    localStorage.setItem(HR_INTERVIEWS_STORAGE_KEY, JSON.stringify(interviews));
  } catch {
    // Ignore storage errors
  }
}

export function useHrInterviews() {
  return useQuery({
    queryKey: ["hr", "interviews"],
    queryFn: async () => loadHrInterviews(),
  });
}

export function useCreateHrInterview() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (newInterview: HrInterview) => newInterview,
    onSuccess: (newInterview) => {
      qc.setQueryData<HrInterview[]>(["hr", "interviews"], (old) => {
        const next = [newInterview, ...(old ?? loadHrInterviews())];
        saveHrInterviews(next);
        return next;
      });
    },
  });
}

function loadHrOffers(): HrOffer[] {
  if (typeof window === "undefined") return HR_OFFERS;
  try {
    const raw = localStorage.getItem(HR_OFFERS_STORAGE_KEY);
    if (!raw) return HR_OFFERS;
    const parsed = JSON.parse(raw) as HrOffer[];
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : HR_OFFERS;
  } catch {
    return HR_OFFERS;
  }
}

function saveHrOffers(offers: HrOffer[]) {
  try {
    localStorage.setItem(HR_OFFERS_STORAGE_KEY, JSON.stringify(offers));
  } catch {
    // Ignore storage errors
  }
}

export function useHrOffers() {
  return useQuery({
    queryKey: ["hr", "offers"],
    queryFn: async () => loadHrOffers(),
  });
}

export function useCreateHrOffers() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (newOffers: HrOffer[]) => newOffers,
    onSuccess: (newOffers) => {
      qc.setQueryData<HrOffer[]>(["hr", "offers"], (old) => {
        const next = [...newOffers, ...(old ?? loadHrOffers())];
        saveHrOffers(next);
        return next;
      });
    },
  });
}

export function useUpdateOfferStatus() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (payload: { id: string; status: HrOffer["status"] }) =>
      payload,
    onSuccess: ({ id, status }) => {
      qc.setQueryData<HrOffer[]>(["hr", "offers"], (old) => {
        const next = (old ?? loadHrOffers()).map((o) =>
          o.id === id ? { ...o, status } : o
        );
        saveHrOffers(next);
        return next;
      });
    },
  });
}

export function useCandidateJobs() {
  return useQuery({
    queryKey: ["candidate", "jobs"],
    queryFn: async () => loadCandidateJobs(),
  });
}

export function useToggleSavedJob() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => id,
    onSuccess: (id) => {
      qc.setQueryData<CandidateJob[]>(["candidate", "jobs"], (old) => {
        const next = (old ?? loadCandidateJobs()).map((j) =>
          j.id === id ? { ...j, saved: !j.saved } : j
        );
        saveCandidateJobs(next);
        return next;
      });
    },
  });
}

function loadCandidateApplications(): CandidateApplication[] {
  if (typeof window === "undefined") return CANDIDATE_APPLICATIONS;
  try {
    const raw = localStorage.getItem(CANDIDATE_APPLICATIONS_STORAGE_KEY);
    if (!raw) return CANDIDATE_APPLICATIONS;
    const parsed = JSON.parse(raw) as CandidateApplication[];
    return Array.isArray(parsed) && parsed.length > 0
      ? parsed
      : CANDIDATE_APPLICATIONS;
  } catch {
    return CANDIDATE_APPLICATIONS;
  }
}

function saveCandidateApplications(apps: CandidateApplication[]) {
  try {
    localStorage.setItem(
      CANDIDATE_APPLICATIONS_STORAGE_KEY,
      JSON.stringify(apps)
    );
  } catch {
    // Ignore storage errors
  }
}

export function useCandidateApplications() {
  return useQuery({
    queryKey: ["candidate", "applications"],
    queryFn: async () => loadCandidateApplications(),
  });
}

export function useCompleteApplicationAction() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => id,
    onSuccess: (id) => {
      qc.setQueryData<CandidateApplication[]>(
        ["candidate", "applications"],
        (old) => {
          const next: CandidateApplication[] = (
            old ?? loadCandidateApplications()
          ).map((app) =>
            app.id === id
              ? {
                  ...app,
                  currentStep: "reviewed",
                  statusBadge: "Reviewed",
                  actionCompleted: true,
                  actionNeededText: undefined,
                  interviewLabel: "Assessment submitted",
                }
              : app
          );
          saveCandidateApplications(next);
          return next;
        }
      );
    },
  });
}

const PROFILE_STORAGE_KEY = "rm360_candidate_profile";

function loadCandidateProfile(): CandidateProfile {
  if (typeof window === "undefined") return CANDIDATE_PROFILE;
  try {
    const raw = localStorage.getItem(PROFILE_STORAGE_KEY);
    if (!raw) return CANDIDATE_PROFILE;
    const parsed = JSON.parse(raw) as Partial<CandidateProfile>;
    return {
      ...CANDIDATE_PROFILE,
      ...parsed,
    };
  } catch {
    return CANDIDATE_PROFILE;
  }
}

export function useCandidateProfile() {
  return useQuery({
    queryKey: ["candidate", "profile"],
    queryFn: async () => loadCandidateProfile(),
  });
}

export function useUpdateCandidateProfile() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (patch: Partial<CandidateProfile>) => patch,
    onSuccess: (patch) => {
      qc.setQueryData<CandidateProfile>(["candidate", "profile"], (old) => {
        const next: CandidateProfile = {
          ...(old ?? loadCandidateProfile()),
          ...patch,
        };
        try {
          localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(next));
        } catch {
          // Ignore storage failures
        }
        return next;
      });
    },
  });
}

const POSTS_STORAGE_KEY = "rm360_candidate_posts_v2";

function loadCandidatePosts(): CandidatePost[] {
  if (typeof window === "undefined") {
    return CANDIDATE_POSTS.map(normalizePostAnalytics);
  }
  try {
    const raw = localStorage.getItem(POSTS_STORAGE_KEY);
    if (!raw) return CANDIDATE_POSTS.map(normalizePostAnalytics);
    const parsed = JSON.parse(raw) as CandidatePost[];
    if (!Array.isArray(parsed) || parsed.length === 0) {
      return CANDIDATE_POSTS.map(normalizePostAnalytics);
    }
    return parsed.map(normalizePostAnalytics);
  } catch {
    return CANDIDATE_POSTS.map(normalizePostAnalytics);
  }
}

function saveCandidatePosts(posts: CandidatePost[]) {
  try {
    localStorage.setItem(POSTS_STORAGE_KEY, JSON.stringify(posts));
  } catch {
    // Ignore storage quota errors
  }
}

export function useCandidatePosts() {
  return useQuery({
    queryKey: ["candidate", "posts"],
    queryFn: async () => loadCandidatePosts(),
  });
}

export function useCandidateProfileAnalytics() {
  return useQuery<ProfileAnalyticsData>({
    queryKey: ["candidate", "profile-analytics"],
    queryFn: async () => CANDIDATE_PROFILE_ANALYTICS,
  });
}

export function useCreateCandidatePost() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (post: CandidatePost) => normalizePostAnalytics(post),
    onSuccess: (post) => {
      qc.setQueryData<CandidatePost[]>(["candidate", "posts"], (old) => {
        const next = [post, ...(old ?? loadCandidatePosts())];
        saveCandidatePosts(next);
        return next;
      });
    },
  });
}

export function useUpdateCandidatePost() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (payload: {
      id: string;
      content: string;
      imageUrl?: string;
      videoUrl?: string;
    }) => payload,
    onSuccess: ({ id, content, imageUrl, videoUrl }) => {
      qc.setQueryData<CandidatePost[]>(["candidate", "posts"], (old) => {
        const next = (old ?? loadCandidatePosts()).map((p) =>
          p.id === id ? { ...p, content, imageUrl, videoUrl } : p
        );
        saveCandidatePosts(next);
        return next;
      });
    },
  });
}

export function useDeleteCandidatePost() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => id,
    onSuccess: (id) => {
      qc.setQueryData<CandidatePost[]>(["candidate", "posts"], (old) => {
        const next = (old ?? loadCandidatePosts()).filter((p) => p.id !== id);
        saveCandidatePosts(next);
        return next;
      });
    },
  });
}

export function useToggleLikePost() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => id,
    onSuccess: (id) => {
      qc.setQueryData<CandidatePost[]>(["candidate", "posts"], (old) => {
        const next = (old ?? loadCandidatePosts()).map((p) => {
          if (p.id !== id) return p;
          const liked = !p.liked;
          const likes = liked ? p.likes + 1 : Math.max(0, p.likes - 1);
          const base = normalizePostAnalytics(p);
          const impressions = liked ? base.impressions + 3 : base.impressions;
          return {
            ...base,
            liked,
            likes,
            impressions,
            analytics: {
              ...base.analytics,
              uniqueViewers: liked
                ? base.analytics.uniqueViewers + 2
                : base.analytics.uniqueViewers,
            },
          };
        });
        saveCandidatePosts(next);
        return next;
      });
    },
  });
}

export function useAddPostComment() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (payload: {
      postId: string;
      author: string;
      text: string;
    }) => payload,
    onSuccess: ({ postId, author, text }) => {
      qc.setQueryData<CandidatePost[]>(["candidate", "posts"], (old) => {
        const next = (old ?? loadCandidatePosts()).map((p) => {
          if (p.id !== postId) return p;
          const base = normalizePostAnalytics(p);
          return {
            ...base,
            impressions: base.impressions + 5,
            analytics: {
              ...base.analytics,
              uniqueViewers: base.analytics.uniqueViewers + 3,
            },
            comments: [
              ...base.comments,
              { id: `c-${Date.now()}`, author, text },
            ],
          };
        });
        saveCandidatePosts(next);
        return next;
      });
    },
  });
}

const SETTINGS_STORAGE_KEY = "rm360_candidate_settings";

function loadCandidateSettings(): CandidateSettings {
  if (typeof window === "undefined") return DEFAULT_CANDIDATE_SETTINGS;
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return DEFAULT_CANDIDATE_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<CandidateSettings>;
    return {
      ...DEFAULT_CANDIDATE_SETTINGS,
      ...parsed,
      communicationChannels: {
        ...DEFAULT_CANDIDATE_SETTINGS.communicationChannels,
        ...(parsed.communicationChannels ?? {}),
      },
      emailPreferences: {
        ...DEFAULT_CANDIDATE_SETTINGS.emailPreferences,
        ...(parsed.emailPreferences ?? {}),
      },
      account: {
        ...DEFAULT_CANDIDATE_SETTINGS.account,
        ...(parsed.account ?? {}),
      },
      security: {
        ...DEFAULT_CANDIDATE_SETTINGS.security,
        ...(parsed.security ?? {}),
      },
      jobPreferences: {
        ...DEFAULT_CANDIDATE_SETTINGS.jobPreferences,
        ...(parsed.jobPreferences ?? {}),
      },
      privacy: {
        ...DEFAULT_CANDIDATE_SETTINGS.privacy,
        ...(parsed.privacy ?? {}),
      },
      devices: parsed.devices ?? DEFAULT_CANDIDATE_SETTINGS.devices,
      blockedCompanies:
        parsed.blockedCompanies ?? DEFAULT_CANDIDATE_SETTINGS.blockedCompanies,
    };
  } catch {
    return DEFAULT_CANDIDATE_SETTINGS;
  }
}

export function useCandidateSettings() {
  return useQuery({
    queryKey: ["candidate", "settings"],
    queryFn: async () => loadCandidateSettings(),
  });
}

export function useUpdateCandidateSettings() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (patch: Partial<CandidateSettings>) => patch,
    onSuccess: (patch) => {
      qc.setQueryData<CandidateSettings>(["candidate", "settings"], (old) => {
        const current = old ?? loadCandidateSettings();
        const next: CandidateSettings = {
          ...current,
          ...patch,
        };
        try {
          localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(next));
        } catch {
          // Ignore storage failures
        }
        return next;
      });
    },
  });
}
