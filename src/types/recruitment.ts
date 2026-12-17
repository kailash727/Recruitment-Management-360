export type CandidateStage =
  | "Applied"
  | "Screening"
  | "Shortlisted"
  | "Interview"
  | "Hired";

export type JobHiringStatus =
  | "Interviewing"
  | "Screening"
  | "Offer stage"
  | "Active"
  | "In-progress"
  | "Waiting for approval"
  | "On-hold"
  | "Filled"
  | "Draft"
  | "Paused"
  | "Closed"
  | "Cancelled";

export type JobPriority = "High" | "Medium" | "Low";

export type JobPublishTarget =
  | "job-boards"
  | "career-site"
  | "career-and-free-boards"
  | "draft"
  | "internal";

export interface JobAttachmentMeta {
  name: string;
  sizeLabel: string;
  type: string;
}

export type JobCustomFieldType =
  | "Single Line"
  | "Multi-Line"
  | "Email"
  | "Phone"
  | "Pick List"
  | "Multi-Select"
  | "Date"
  | "Date/Time"
  | "Number"
  | "Auto-Number"
  | "Currency"
  | "Decimal"
  | "Percent"
  | "Long Int"
  | "Checkbox"
  | "URL"
  | "Formula"
  | "Lookup"
  | "Tabular"
  | "User";

export interface JobLayoutField {
  id: string;
  key: string;
  label: string;
  type: JobCustomFieldType | "Option 1" | "Rich Text";
  required?: boolean;
  locked?: boolean;
  hiddenOnCreate?: boolean;
  column: 1 | 2;
  isCustom?: boolean;
  options?: string[];
  visible: boolean;
}

export interface JobLayoutSection {
  id: string;
  title: string;
  columns: 1 | 2;
  isCustom?: boolean;
  fields: JobLayoutField[];
}

export interface JobPageLayout {
  id: string;
  name: string;
  sections: JobLayoutSection[];
  unusedFields: JobLayoutField[];
}

export interface JobTemplate {
  id: string;
  name: string;
  category: "Public Job Templates" | "Custom Templates";
  postingTitle: string;
  industry: string;
  jobType: string;
  workExperience: string;
  salaryRange: string;
  requiredSkills: string[];
  summary: string;
  responsibilities: string;
  requirements: string;
  benefits: string;
}

export type OfferStatus =
  | "Awaiting approval"
  | "Offer sent"
  | "In negotiation"
  | "Draft";

export interface HrJob {
  id: string;
  title: string;
  department: string;
  location: string;
  workMode: "Hybrid" | "Remote" | "On-site";
  applicants: number;
  hiringStatus: JobHiringStatus;
  postedDate: string;
  priority: JobPriority;
  salaryRange: string;
  employmentType: string;
  summary: string;
  responsibilities: string;
  requirements: string;
  // Extended Create Job Opening fields
  clientName?: string;
  contactName?: string;
  assignedRecruiters?: string[];
  targetDate?: string;
  dateOpened?: string;
  industry?: string;
  hiringPipeline?: string;
  accountManager?: string;
  workExperience?: string;
  requiredSkills?: string[];
  city?: string;
  province?: string;
  country?: string;
  postalCode?: string;
  isRemote?: boolean;
  revenuePerPosition?: number;
  expectedRevenue?: number;
  actualRevenue?: number;
  missedRevenue?: number;
  numberOfPositions?: number;
  benefits?: string;
  jobSummaryAttachment?: JobAttachmentMeta | null;
  otherAttachments?: JobAttachmentMeta[];
  publishTarget?: JobPublishTarget;
  templateId?: string;
  customFieldValues?: Record<string, string | boolean>;
}

export interface HrCandidate {
  id: string;
  name: string;
  role: string;
  jobId: string;
  aiMatch: number;
  stage: CandidateStage;
  experience: string;
  experienceYears?: number;
  location: string;
  workMode?: "Hybrid" | "Remote" | "On-site";
  currentCompany?: string;
  noticePeriod?: string;
  expectedSalary?: string;
  appliedDate: string;
  skills: string[];
  summary: string;
  matchReason: string;
  eligibilityNote: string;
  email: string;
  phone: string;
  portfolioUrl: string;
  githubUrl: string;
  bucket: "top" | "recent" | "review";
}

export interface InterviewScorecardResponse {
  question: string;
  vote: "up" | "down" | null;
  comment: string;
}

export interface HrInterview {
  id: string;
  time: string;
  endTime: string;
  duration: string;
  dateLabel: string;
  candidateName: string;
  role: string;
  interviewType: string;
  format: string;
  interviewerName: string;
  interviewerRole: string;
  status: "Upcoming" | "Completed" | "Cancelled" | "Draft";
  feedback?: string;
  preparationNote: string;
  rescheduleNewTime?: string;
  rescheduleNewEnd?: string;
  clientName?: string;
  location?: string;
  interviewOwner?: string;
  assessmentName?: string;
  provider?: string;
  attachmentName?: string;
  scorecardResponses?: InterviewScorecardResponse[];
}

export interface HrOffer {
  id: string;
  candidateName: string;
  role: string;
  annualSalary: string;
  startDate: string;
  lastUpdated: string;
  status: OfferStatus;
  employmentType: string;
}

export interface CandidateJob {
  id: string;
  title: string;
  company: string;
  department: string;
  location: string;
  workMode: "Hybrid" | "Remote" | "On-site";
  salaryRange: string;
  level: string;
  employmentType: string;
  postedAgo: string;
  matchPercent: number;
  logoColor: string;
  logoInitial: string;
  about: string;
  whatYoullDo: string;
  whatYoullBring: string;
  easilyApply?: boolean;
  tags?: string[];
  saved?: boolean;
  applied?: boolean;
  rating?: number;
  reviewsCount?: number;
  experienceLevel?: "Fresher" | "Beginner" | "Intermediate" | "Expert";
  salaryK?: number;
  companySize?: string;
  category?: "recommended" | "might-like" | "explore";
}

export interface PostAnalyticsPoint {
  label: string;
  impressions: number;
  viewers: number;
}

export interface PostAnalyticsBreakdown {
  uniqueViewers: number;
  profileVisitsFromPost: number;
  reposts: number;
  saves: number;
  impressionsTrend: PostAnalyticsPoint[];
  topRoles: { role: string; percent: number }[];
  topCompanies: { company: string; count: number }[];
  topLocations: { location: string; percent: number }[];
}

export interface CandidatePost {
  id: string;
  authorName: string;
  authorRole: string;
  authorInitials: string;
  createdAt: string;
  content: string;
  imageUrl?: string;
  videoUrl?: string;
  likes: number;
  liked?: boolean;
  comments: { id: string; author: string; text: string }[];
  impressions?: number;
  analytics?: PostAnalyticsBreakdown;
}

export interface ProfileViewer {
  id: string;
  viewerName: string;
  viewerRole: string;
  company: string;
  companyInitials: string;
  companyColor: string;
  location: string;
  viewedAt: string;
  source: "Search results" | "Post engagement" | "Job application" | "Direct profile";
}

export interface ProfileAnalyticsData {
  profileViews: number;
  profileViewsDelta: string;
  searchAppearances: number;
  searchAppearancesDelta: string;
  weeklyTrend: {
    label: string;
    profileViews: number;
    searchAppearances: number;
    postImpressions: number;
  }[];
  topSearchKeywords: { keyword: string; count: number; percent: number }[];
  recentViewers: ProfileViewer[];
}

export type ApplicationStepKey =
  | "sent"
  | "confirmed"
  | "reviewed"
  | "action_needed"
  | "interview"
  | "offer";

export interface CompetitiveIntelligence {
  topPercentile: number;
  totalApplicants: number;
  matchSegments: {
    pastExperience: number; // out of 5
    currentRole: number; // out of 5
    skills: number; // out of 5
  };
  matchedSkillsCount: number;
  totalTopSkillsCount: number;
  topSkills: { name: string; matched: boolean }[];
  seniorityLevels: { label: string; count: number }[];
  educationBreakdown: {
    percent: number;
    label: string;
    highlight?: boolean;
  }[];
}

export interface CandidateApplication {
  id: string;
  jobId: string;
  jobTitle: string;
  company: string;
  companyInitials: string;
  companyColor: string;
  location: string;
  appliedDate: string;
  shortDate: string;
  applyType: "Easy Apply" | "External";
  statusBadge: string;
  currentStep: "sent" | "confirmed" | "reviewed" | "action_needed" | "interview" | "offer";
  actionNeededText?: string;
  actionCompleted?: boolean;
  submittedLabel: string;
  interviewLabel: string;
  interviewTitle: string;
  interviewTime: string;
  competitiveIntelligence: CompetitiveIntelligence;
}

export interface ResumeAnalysisResult {
  atsScore: number;
  detectedSkills: string[];
  experienceLevel: string;
  wordCount: number;
  strengths: string[];
  suggestions: string[];
}

export interface CandidateResumeData {
  fileName: string;
  fileSizeLabel: string;
  fileType: string;
  uploadedAt: string;
  rawText: string;
  summaryNote: string;
  analyzed: ResumeAnalysisResult;
}

export interface CandidateProfile {
  name: string;
  title: string;
  location: string;
  bio: string;
  completionPercent: number;
  visibleToRecruiters: boolean;
  portfolio: string;
  github: string;
  linkedin: string;
  avatarUrl?: string;
  degreeHeadline?: string;
  collegeLine?: string;
  gender?: string;
  birthday?: string;
  phone?: string;
  phoneVerified?: boolean;
  email?: string;
  emailVerified?: boolean;
  careerPreferences?: {
    jobType: string;
    availability: string;
    preferredLocation: string;
  };
  educationDetails?: {
    graduation?: string;
    classXII?: string;
    classX?: string;
  };
  languages?: { name: string; proficiency: string }[];
  internships?: {
    id: string;
    company: string;
    role: string;
    duration: string;
    description: string;
  }[];
  accomplishments?: {
    awards: string[];
    clubs: string[];
  };
  competitiveExams?: {
    id: string;
    exam: string;
    year: string;
    score: string;
  }[];
  academicAchievements?: string[];
  resume?: CandidateResumeData | null;
  skills: string[];
  workExperience: {
    role: string;
    company: string;
    period: string;
    description: string;
  }[];
  education: {
    degree: string;
    school: string;
  };
  projects: {
    title: string;
    subtitle: string;
  }[];
  certifications: string[];
}

export type JobSearchUrgency = "immediately" | "open";

export interface CandidateDeviceSession {
  id: string;
  browser: string;
  os: string;
  dateLoggedIn: string;
  ipAddress: string;
  location: string;
  isCurrent: boolean;
}

export interface CandidateSettings {
  jobSearchUrgency: JobSearchUrgency;
  communicationChannels: {
    jobRecommendations: boolean;
    jobStatusUpdates: boolean;
    promotionalMails: boolean;
    recruiterMessages: boolean;
    profileViews: boolean;
    profileVisibleToAll: boolean;
  };
  emailPreferences: {
    jobAlerts: boolean;
    applicationUpdates: boolean;
    recruiterOutreach: boolean;
    weeklyDigest: boolean;
  };
  showOnlineStatus: boolean;
  showReadReceipts: boolean;
  accountStatus: "active" | "deactivated";
  account: {
    email: string;
    phone: string;
    phoneVerified: boolean;
    lastPasswordChanged: string;
  };
  security: {
    twoFactorEnabled: boolean;
    twoFactorMethod: "authenticator" | "sms";
    loginAlerts: boolean;
    recoveryEmail: string;
  };
  jobPreferences: {
    preferredLocations: string[];
    expectedSalaryAnnual: string;
    salaryCurrency: "USD" | "INR" | "EUR" | "GBP";
    workModes: string[];
    noticePeriod: string;
  };
  blockedCompanies: string[];
  hideFromCurrentCompany: boolean;
  devices: CandidateDeviceSession[];
  privacy: {
    allowPersonalizedMatching: boolean;
    allowRecruiterDirectory: boolean;
    analyticsCookies: boolean;
    functionalCookies: boolean;
  };
}
