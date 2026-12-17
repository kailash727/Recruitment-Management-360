"use client";

import React, { useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  Briefcase,
  Building2,
  ChevronDown,
  FileCheck,
  FileText,
  HelpCircle,
  Info,
  MapPin,
  Paperclip,
  ThumbsDown,
  ThumbsUp,
  UserCheck,
  Users,
  Video,
  X,
} from "lucide-react";
import { Modal } from "@/components/Modal";
import {
  ACCOUNT_MANAGER_OPTIONS,
  CLIENT_DIRECTORY,
  RECRUITER_OPTIONS,
} from "@/data/jobPostingData";
import type {
  HrCandidate,
  HrInterview,
  HrJob,
  InterviewScorecardResponse,
} from "@/types/recruitment";

type CreateStep = "select" | "in-person" | "video" | "log";
type ExpandedOption = "video" | "log" | null;

const INTERVIEW_NAME_OPTIONS = [
  "General Interview",
  "Technical Screen",
  "Portfolio Review",
  "Hiring Manager Interview",
  "Culture Interview",
  "Final Round",
];

const ASSESSMENT_OPTIONS = [
  "Screening Interview",
  "Technical Assessment",
  "Design Portfolio Rubric",
  "Culture Fit Evaluation",
];

const DURATION_OPTIONS = ["15 min", "30 min", "45 min", "60 min", "90 min"];

const TIME_SUGGESTIONS = [
  "09:00 AM",
  "10:00 AM",
  "10:30 AM",
  "11:00 AM",
  "12:00 PM",
  "01:00 PM",
  "02:00 PM",
  "03:00 PM",
  "04:00 PM",
  "05:00 PM",
  "06:00 PM",
];

const QUESTIONNAIRES: Record<string, string[]> = {
  "Screening Interview": [
    "How do you rate yourself for this position?",
    "Are you willing to relocate?",
    "What is your salary expectation?",
    "Why should we consider hiring you?",
  ],
  "Technical Assessment": [
    "How strong is the candidate's system design and problem-solving approach?",
    "Did they write clean, edge-case-aware code during the exercise?",
    "How effectively did they debug and explain trade-offs?",
    "Do they meet the technical bar for this role?",
  ],
  "Design Portfolio Rubric": [
    "How clearly did the candidate articulate user problems and constraints?",
    "Did the case studies show measurable product outcomes?",
    "How strong is their visual craft and systems thinking?",
    "Would you recommend advancing them to the next round?",
  ],
  "Culture Fit Evaluation": [
    "How well does the candidate align with team collaboration norms?",
    "Did they demonstrate ownership and constructive feedback habits?",
    "How clearly do they communicate across disciplines?",
    "Overall recommendation for team culture alignment?",
  ],
};

const INTERVIEWER_AVAILABILITY = [
  { name: "Alex Morgan", role: "HR manager", slots: "02:00 PM – 04:00 PM, 05:00 PM – 06:30 PM" },
  { name: "Taylor Brooks", role: "Product lead", slots: "11:00 AM – 01:00 PM, 04:30 PM – 06:00 PM" },
  { name: "Jordan Lee", role: "Analytics lead", slots: "09:30 AM – 12:00 PM, 03:00 PM – 05:30 PM" },
  { name: "Morgan Reed", role: "Engineering lead", slots: "01:00 PM – 03:30 PM, 05:00 PM – 06:00 PM" },
];

function computeEndTimeFromDuration(startTime: string, duration: string): string {
  const match = startTime.trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
  const minsMatch = duration.match(/(\d+)/);
  if (!match || !minsMatch) return "05:30 PM";
  let hours = Number(match[1]);
  const mins = Number(match[2]);
  const meridiem = match[3].toUpperCase();
  if (meridiem === "PM" && hours !== 12) hours += 12;
  if (meridiem === "AM" && hours === 12) hours = 0;

  const total = hours * 60 + mins + Number(minsMatch[1]);
  const endH24 = Math.floor(total / 60) % 24;
  const endM = total % 60;
  const endMeridiem = endH24 >= 12 ? "PM" : "AM";
  const endH12 = endH24 % 12 === 0 ? 12 : endH24 % 12;
  return `${String(endH12).padStart(2, "0")}:${String(endM).padStart(2, "0")} ${endMeridiem}`;
}

function buildScorecardState(assessment: string): InterviewScorecardResponse[] {
  const questions =
    QUESTIONNAIRES[assessment] ?? QUESTIONNAIRES["Screening Interview"];
  return questions.map((q) => ({ question: q, vote: null, comment: "" }));
}

export function CreateInterviewModal({
  open,
  onClose,
  candidates,
  jobs,
  onCreateInterview,
}: {
  open: boolean;
  onClose: () => void;
  candidates: HrCandidate[];
  jobs: HrJob[];
  onCreateInterview: (interview: HrInterview, modeLabel: string) => void;
}) {
  const [step, setStep] = useState<CreateStep>("select");
  const [expandedOption, setExpandedOption] = useState<ExpandedOption>(null);

  // Video Interview Provider State (Images 3 & 4)
  const [providerMenuOpen, setProviderMenuOpen] = useState(false);
  const [selectedProvider, setSelectedProvider] = useState("Zoho Recruit - Live");
  const [googleMeetEnabled, setGoogleMeetEnabled] = useState(false);
  const [teamsEnabled, setTeamsEnabled] = useState(false);
  const [creditsAvailable, setCreditsAvailable] = useState(0);
  const [creditsNotice, setCreditsNotice] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);

  // Log an Interview Assessment Selector (Image 7)
  const [logAssessmentSelect, setLogAssessmentSelect] = useState("Select");

  // Shared / Active Form State
  const [interviewName, setInterviewName] = useState("General Interview");
  const [clientName, setClientName] = useState("");
  const [candidateName, setCandidateName] = useState("");
  const [candidateEmail, setCandidateEmail] = useState("");
  const [postingTitle, setPostingTitle] = useState("");
  const [fromDate, setFromDate] = useState("16/12/2026");
  const [fromTime, setFromTime] = useState("05:00 PM");
  const [toDate, setToDate] = useState("16/12/2026");
  const [toTime, setToTime] = useState("06:00 PM");
  const [duration, setDuration] = useState("30 min");
  const [interviewers, setInterviewers] = useState("");
  const [interviewOwner, setInterviewOwner] = useState("Kailash N");
  const [location, setLocation] = useState("");
  const [scheduleComments, setScheduleComments] = useState("");
  const [assessmentName, setAssessmentName] = useState("");
  const [attachmentName, setAttachmentName] = useState("");
  const [showAvailability, setShowAvailability] = useState(false);
  const [scheduleMenuOpen, setScheduleMenuOpen] = useState(false);
  const [commentsTipOpen, setCommentsTipOpen] = useState(false);

  // Picker Popovers (for icon addon buttons)
  const [activePicker, setActivePicker] = useState<
    "client" | "candidate" | "posting" | "assessment" | null
  >(null);

  // Log Scorecard State (Image 8)
  const [questionnaireOpen, setQuestionnaireOpen] = useState(true);
  const [scorecard, setScorecard] = useState<InterviewScorecardResponse[]>(() =>
    buildScorecardState("Screening Interview")
  );
  const [openCommentIndexes, setOpenCommentIndexes] = useState<number[]>([]);

  const [formError, setFormError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const resetAll = () => {
    setStep("select");
    setExpandedOption(null);
    setProviderMenuOpen(false);
    setSelectedProvider("Zoho Recruit - Live");
    setCreditsNotice(false);
    setHelpOpen(false);
    setLogAssessmentSelect("Select");
    setInterviewName("General Interview");
    setClientName("");
    setCandidateName("");
    setCandidateEmail("");
    setPostingTitle("");
    setFromDate("16/12/2026");
    setFromTime("05:00 PM");
    setToDate("16/12/2026");
    setToTime("06:00 PM");
    setDuration("30 min");
    setInterviewers("");
    setInterviewOwner("Kailash N");
    setLocation("");
    setScheduleComments("");
    setAssessmentName("");
    setAttachmentName("");
    setShowAvailability(false);
    setScheduleMenuOpen(false);
    setCommentsTipOpen(false);
    setActivePicker(null);
    setQuestionnaireOpen(true);
    setScorecard(buildScorecardState("Screening Interview"));
    setOpenCommentIndexes([]);
    setFormError(null);
  };

  const handleClose = () => {
    resetAll();
    onClose();
  };

  const goBackToSelect = () => {
    setStep("select");
    setActivePicker(null);
    setFormError(null);
  };

  const selectCandidate = (c: HrCandidate) => {
    setCandidateName(c.name);
    setCandidateEmail(c.email);
    if (!postingTitle.trim()) {
      setPostingTitle(c.role);
    }
    setActivePicker(null);
  };

  const selectJob = (j: HrJob) => {
    setPostingTitle(j.title);
    if (!clientName.trim() && j.clientName) {
      setClientName(j.clientName);
    }
    setActivePicker(null);
  };

  const handleProceedVideo = () => {
    setFormError(null);
    setFromDate("16/12/2026");
    setFromTime("05:00 PM");
    setDuration("30 min");
    setStep("video");
  };

  const handleProceedLog = () => {
    const chosen =
      logAssessmentSelect === "Select"
        ? "Screening Interview"
        : logAssessmentSelect;
    setFormError(null);
    setAssessmentName(chosen);
    setFromDate("16/12/2026");
    setFromTime("03:00 PM");
    setToDate("16/12/2026");
    setToTime("04:00 PM");
    setScorecard(buildScorecardState(chosen));
    setOpenCommentIndexes([]);
    setStep("log");
  };

  const modalMaxWidth = useMemo(() => {
    if (step === "select") return "max-w-[560px]";
    if (step === "in-person") return "max-w-[920px]";
    if (step === "video") return "max-w-[780px]";
    return "max-w-[1040px]";
  }, [step]);

  const handleScheduleInPerson = (e: React.FormEvent) => {
    e.preventDefault();
    if (!candidateName.trim()) {
      setFormError("Please enter or select a Candidate Name.");
      return;
    }
    if (!postingTitle.trim()) {
      setFormError("Please enter or select a Posting Title.");
      return;
    }
    if (!interviewers.trim()) {
      setFormError("Please enter at least one Interviewer.");
      return;
    }
    const newInterview: HrInterview = {
      id: `int-${Date.now()}`,
      time: fromTime,
      endTime: `Until ${toTime}`,
      duration: "60 min",
      dateLabel: `${fromDate} · In-person`,
      candidateName: candidateName.trim(),
      role: postingTitle.trim(),
      interviewType: interviewName,
      format: location.trim()
        ? `In-person · ${location.trim()}`
        : "In-person interview",
      interviewerName: interviewers.trim(),
      interviewerRole: `Owner: ${interviewOwner}`,
      status: "Upcoming",
      preparationNote:
        scheduleComments.trim() ||
        "In-person interview scheduled with candidate and panel.",
      clientName: clientName.trim() || undefined,
      location: location.trim() || undefined,
      interviewOwner,
      assessmentName: assessmentName.trim() || undefined,
      attachmentName: attachmentName || undefined,
    };
    onCreateInterview(
      newInterview,
      `In-person interview scheduled for ${newInterview.candidateName}`
    );
    handleClose();
  };

  const handleScheduleVideo = (asDraft = false) => {
    if (!postingTitle.trim()) {
      setFormError("Please enter or select a Posting Title.");
      return;
    }
    if (!candidateName.trim()) {
      setFormError("Please enter or select a Candidate Name.");
      return;
    }
    const matchedCandidate = candidates.find(
      (c) => c.name.toLowerCase() === candidateName.trim().toLowerCase()
    );
    const resolvedEmail = candidateEmail.trim() || matchedCandidate?.email || "";
    if (!resolvedEmail) {
      setFormError(
        "Live Interviews require a candidate email address. Pick a candidate or enter their email."
      );
      return;
    }
    const computedEnd = computeEndTimeFromDuration(fromTime, duration);
    const newInterview: HrInterview = {
      id: `int-${Date.now()}`,
      time: fromTime,
      endTime: `Until ${computedEnd}`,
      duration,
      dateLabel: `${fromDate} · ${selectedProvider}`,
      candidateName: candidateName.trim(),
      role: postingTitle.trim(),
      interviewType: interviewName,
      format: selectedProvider,
      interviewerName: interviewers.trim() || "Alex Morgan",
      interviewerRole: `Invite sent to ${resolvedEmail}`,
      status: asDraft ? "Draft" : "Upcoming",
      preparationNote:
        scheduleComments.trim() ||
        `Live interview link will be sent via email to ${resolvedEmail} and interviewer.`,
      provider: selectedProvider,
    };
    onCreateInterview(
      newInterview,
      asDraft
        ? `Draft video interview saved for ${newInterview.candidateName}`
        : `${selectedProvider} interview scheduled for ${newInterview.candidateName}`
    );
    handleClose();
  };

  const handleSubmitLog = (e: React.FormEvent) => {
    e.preventDefault();
    if (!candidateName.trim()) {
      setFormError("Please enter or select a Candidate Name.");
      return;
    }
    const thumbsUp = scorecard.filter((s) => s.vote === "up").length;
    const thumbsDown = scorecard.filter((s) => s.vote === "down").length;
    const commentParts = scorecard
      .map((s, idx) =>
        s.comment.trim() ? `Q${idx + 1}: ${s.comment.trim()}` : null
      )
      .filter(Boolean);
    const feedbackSummary = [
      `Scorecard (${assessmentName || "General"}): ${thumbsUp} positive, ${thumbsDown} concern(s).`,
      commentParts.length > 0 ? commentParts.join(" · ") : null,
      scheduleComments.trim() ? `Notes: ${scheduleComments.trim()}` : null,
    ]
      .filter(Boolean)
      .join(" ");

    const newInterview: HrInterview = {
      id: `int-${Date.now()}`,
      time: fromTime,
      endTime: `Until ${toTime}`,
      duration: "60 min",
      dateLabel: `${fromDate} · Logged interview`,
      candidateName: candidateName.trim(),
      role: postingTitle.trim() || "Candidate",
      interviewType: interviewName,
      format: location.trim()
        ? `Logged · ${location.trim()}`
        : "Logged interview",
      interviewerName: interviewOwner,
      interviewerRole: assessmentName || "Scorecard logged",
      status: "Completed",
      feedback: feedbackSummary,
      preparationNote:
        scheduleComments.trim() || "Logged interview record and scorecard.",
      location: location.trim() || undefined,
      assessmentName: assessmentName || undefined,
      scorecardResponses: scorecard,
    };
    onCreateInterview(
      newInterview,
      `Interview logged with scorecard for ${newInterview.candidateName}`
    );
    handleClose();
  };

  return (
    <Modal open={open} onClose={handleClose} maxWidth={modalMaxWidth}>
      {/* STEP 1: Create Interview Options (Images 1, 3, 4, 7) */}
      {step === "select" && (
        <div>
          <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-4">
            <h2 className="text-[20px] font-bold text-[#0F2942]">
              Create Interview
            </h2>
            <button
              type="button"
              onClick={handleClose}
              aria-label="Close Create Interview"
              className="rounded-lg p-1.5 text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#0F2942]"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="mt-5 space-y-4">
            {/* Option 1: In-person Interview */}
            <button
              type="button"
              onClick={() => {
                setFormError(null);
                setStep("in-person");
              }}
              className="flex w-full items-center gap-5 rounded-xl border border-[#E2E8F0] bg-white px-5 py-4 text-left shadow-2xs transition-all hover:border-[#FF6B4A]/60 hover:bg-[#FFF9F7]"
            >
              <div className="flex h-12 w-12 shrink-0 items-center justify-center text-[#FF6B4A]">
                <Users className="h-7 w-7" />
              </div>
              <div className="h-12 w-px shrink-0 bg-[#E2E8F0]" />
              <div className="min-w-0 flex-1">
                <div className="text-[15px] font-bold text-[#0F2942]">
                  In-person Interview
                </div>
                <p className="mt-0.5 text-[13px] leading-snug text-[#475569]">
                  Schedule and conduct Interviews with Candidates, Interviewers,
                  Recruiters and Contacts.
                </p>
              </div>
            </button>

            {/* Option 2: Video Interview (Images 3 & 4) */}
            <div
              className={`rounded-xl border bg-white px-5 py-4 shadow-2xs transition-all ${
                expandedOption === "video"
                  ? "border-[#2563EB]/50 ring-1 ring-[#2563EB]/15"
                  : "border-[#E2E8F0] hover:border-[#FF6B4A]/60 hover:bg-[#FFF9F7]"
              }`}
            >
              <button
                type="button"
                onClick={() =>
                  setExpandedOption((prev) =>
                    prev === "video" ? null : "video"
                  )
                }
                className="flex w-full items-center gap-5 text-left"
              >
                <div className="flex h-12 w-12 shrink-0 items-center justify-center text-[#FF6B4A]">
                  <Video className="h-7 w-7" />
                </div>
                <div className="h-12 w-px shrink-0 bg-[#E2E8F0]" />
                <div className="min-w-0 flex-1">
                  <div className="text-[15px] font-bold text-[#0F2942]">
                    Video Interview
                  </div>
                  <p className="mt-0.5 text-[13px] leading-snug text-[#475569]">
                    Schedule and conduct both recorded and live video Interviews
                    with Candidates, Recruiters and Interviewers.
                  </p>
                </div>
              </button>

              {expandedOption === "video" && (
                <div className="mt-4 border-t border-[#F1F5F9] pt-4 pl-[84px]">
                  <label className="block text-[13px] font-semibold text-[#0F2942]">
                    Select Provider
                  </label>

                  <div className="relative mt-1.5">
                    <button
                      type="button"
                      onClick={() => setProviderMenuOpen((v) => !v)}
                      className="flex w-full items-center justify-between rounded-lg border border-[#2563EB] bg-white px-3.5 py-2 text-left text-[13.5px] font-medium text-[#0F2942] focus:outline-none"
                    >
                      <span>{selectedProvider}</span>
                      <ChevronDown className="h-4 w-4 text-[#475569]" />
                    </button>

                    {providerMenuOpen && (
                      <div className="absolute left-0 right-0 top-[calc(100%+4px)] z-30 rounded-lg border border-[#2563EB]/50 bg-white py-1 shadow-lg">
                        {[
                          "Zoho Recruit - Live",
                          "Zoho Recruit - Recorded",
                        ].map((prov) => (
                          <button
                            key={prov}
                            type="button"
                            onClick={() => {
                              setSelectedProvider(prov);
                              setProviderMenuOpen(false);
                            }}
                            className={`flex w-full items-center px-3.5 py-2 text-left text-[13px] hover:bg-[#F8FAFC] ${
                              selectedProvider === prov
                                ? "font-semibold text-[#0F2942]"
                                : "text-[#334155]"
                            }`}
                          >
                            {prov}
                          </button>
                        ))}
                        <div className="my-1 border-t border-dashed border-[#E2E8F0]" />
                        <div className="flex items-center justify-between px-3.5 py-2 text-[13px]">
                          <button
                            type="button"
                            disabled={!googleMeetEnabled}
                            onClick={() => {
                              if (googleMeetEnabled) {
                                setSelectedProvider("Google Meet");
                                setProviderMenuOpen(false);
                              }
                            }}
                            className={
                              googleMeetEnabled
                                ? "font-medium text-[#0F2942] hover:underline"
                                : "cursor-default text-[#94A3B8]"
                            }
                          >
                            Google Meet
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setGoogleMeetEnabled(true);
                              setSelectedProvider("Google Meet");
                              setProviderMenuOpen(false);
                            }}
                            className="text-xs font-semibold text-[#16A34A] hover:underline"
                          >
                            {googleMeetEnabled ? "Enabled" : "Enable"}
                          </button>
                        </div>
                        <div className="flex items-center justify-between px-3.5 py-2 text-[13px]">
                          <button
                            type="button"
                            disabled={!teamsEnabled}
                            onClick={() => {
                              if (teamsEnabled) {
                                setSelectedProvider("Microsoft Teams");
                                setProviderMenuOpen(false);
                              }
                            }}
                            className={
                              teamsEnabled
                                ? "font-medium text-[#0F2942] hover:underline"
                                : "cursor-default text-[#94A3B8]"
                            }
                          >
                            Microsoft Teams
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setTeamsEnabled(true);
                              setSelectedProvider("Microsoft Teams");
                              setProviderMenuOpen(false);
                            }}
                            className="text-xs font-semibold text-[#16A34A] hover:underline"
                          >
                            {teamsEnabled ? "Enabled" : "Enable"}
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="mt-3 flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-[#334155]">Credits</span>
                      <span className="rounded-full bg-[#EDE9FE] px-2.5 py-0.5 text-[11px] font-semibold text-[#5B21B6]">
                        {creditsAvailable}/1
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setCreditsAvailable((c) => c + 1);
                        setCreditsNotice(true);
                      }}
                      className="font-medium text-[#2563EB] hover:underline"
                    >
                      Buy more Credits
                    </button>
                  </div>

                  {creditsNotice && (
                    <div className="mt-2 rounded-lg bg-[#EFF6FF] px-3 py-1.5 text-[11.5px] text-[#1D4ED8]">
                      +1 video interview credit added to your workspace.
                    </div>
                  )}

                  <div className="mt-4 flex justify-end">
                    <button
                      type="button"
                      onClick={handleProceedVideo}
                      className="rounded-lg bg-[#007BFF] px-5 py-2 text-[13px] font-semibold text-white shadow-xs hover:bg-[#0069D9]"
                    >
                      Proceed
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Option 3: Log an Interview (Image 7) */}
            <div
              className={`rounded-xl border bg-white px-5 py-4 shadow-2xs transition-all ${
                expandedOption === "log"
                  ? "border-[#2563EB]/50 ring-1 ring-[#2563EB]/15"
                  : "border-[#E2E8F0] hover:border-[#FF6B4A]/60 hover:bg-[#FFF9F7]"
              }`}
            >
              <button
                type="button"
                onClick={() =>
                  setExpandedOption((prev) => (prev === "log" ? null : "log"))
                }
                className="flex w-full items-center gap-5 text-left"
              >
                <div className="flex h-12 w-12 shrink-0 items-center justify-center text-[#FF6B4A]">
                  <FileText className="h-7 w-7" />
                </div>
                <div className="h-12 w-px shrink-0 bg-[#E2E8F0]" />
                <div className="min-w-0 flex-1">
                  <div className="text-[15px] font-bold text-[#0F2942]">
                    Log an Interview
                  </div>
                  <p className="mt-0.5 text-[13px] leading-snug text-[#475569]">
                    Log Interview data that had happened in the past or
                    spontaneously
                  </p>
                </div>
              </button>

              {expandedOption === "log" && (
                <div className="mt-4 border-t border-[#F1F5F9] pt-4 pl-[84px]">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <label className="text-[13px] font-medium text-[#475569]">
                      Choose Assessment
                    </label>
                    <select
                      value={logAssessmentSelect}
                      onChange={(e) => setLogAssessmentSelect(e.target.value)}
                      className="w-full rounded-lg border-b-2 border-[#CBD5E1] bg-white px-2 py-1.5 text-[13.5px] font-medium text-[#0F2942] focus:border-[#2563EB] focus:outline-none sm:w-[220px]"
                    >
                      <option value="Select">Select</option>
                      {ASSESSMENT_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="mt-4 flex justify-end">
                    <button
                      type="button"
                      onClick={handleProceedLog}
                      className="rounded-lg bg-[#007BFF] px-5 py-2 text-[13px] font-semibold text-white shadow-xs hover:bg-[#0069D9]"
                    >
                      Proceed
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* STEP 2: In-person Interview Form (Image 2) */}
      {step === "in-person" && (
        <form
          onSubmit={handleScheduleInPerson}
          className="max-h-[82vh] overflow-y-auto pr-1"
        >
          <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3">
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={goBackToSelect}
                aria-label="Back to Create Interview options"
                className="rounded-lg p-1.5 text-[#475569] hover:bg-[#F1F5F9]"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
              <h2 className="text-[18px] font-bold text-[#0F2942]">
                In-person Interview
              </h2>
            </div>
            <button
              type="button"
              onClick={handleClose}
              aria-label="Close"
              className="rounded-lg p-1.5 text-[#64748B] hover:bg-[#F1F5F9]"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <h3 className="mt-5 text-[15px] font-bold text-[#0F2942]">
            Interview Information
          </h3>

          <div className="mt-4 grid grid-cols-1 gap-x-8 gap-y-4 md:grid-cols-2">
            {/* Left Column */}
            <div className="space-y-4">
              {/* Interview Name * */}
              <div className="grid grid-cols-1 items-center gap-2 sm:grid-cols-[135px_1fr]">
                <label className="text-[13px] text-[#334155] sm:text-right">
                  Interview Name <span className="text-[#EF4444]">*</span>
                </label>
                <select
                  value={interviewName}
                  onChange={(e) => setInterviewName(e.target.value)}
                  className="w-full rounded-md border border-[#CBD5E1] bg-white px-3 py-2 text-[13px] text-[#0F2942] focus:border-[#2563EB] focus:outline-none"
                >
                  {INTERVIEW_NAME_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>

              {/* Client Name */}
              <div className="relative grid grid-cols-1 items-center gap-2 sm:grid-cols-[135px_1fr]">
                <label className="text-[13px] text-[#334155] sm:text-right">
                  Client Name
                </label>
                <div className="flex items-stretch">
                  <input
                    type="text"
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    placeholder="Select or type client"
                    className="w-full rounded-l-md border border-r-0 border-[#CBD5E1] bg-white px-3 py-2 text-[13px] text-[#0F2942] placeholder:text-[#94A3B8] focus:border-[#2563EB] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setActivePicker((p) => (p === "client" ? null : "client"))
                    }
                    title="Browse clients"
                    className="flex items-center justify-center rounded-r-md border border-[#CBD5E1] bg-[#F8FAFC] px-2.5 text-[#64748B] hover:bg-[#F1F5F9]"
                  >
                    <Building2 className="h-4 w-4" />
                  </button>
                </div>
                {activePicker === "client" && (
                  <div className="absolute right-0 top-[calc(100%+4px)] z-30 w-full max-w-[280px] rounded-xl border border-[#E2E8F0] bg-white p-1.5 shadow-lg">
                    {CLIENT_DIRECTORY.map((cl) => (
                      <button
                        key={cl.id}
                        type="button"
                        onClick={() => {
                          setClientName(cl.name);
                          setActivePicker(null);
                        }}
                        className="block w-full rounded-lg px-3 py-1.5 text-left text-xs hover:bg-[#F8FAFC]"
                      >
                        <div className="font-semibold text-[#0F2942]">
                          {cl.name}
                        </div>
                        <div className="text-[11px] text-[#64748B]">
                          {cl.city}, {cl.country}
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* From * */}
              <div className="grid grid-cols-1 items-center gap-2 sm:grid-cols-[135px_1fr]">
                <label className="text-[13px] text-[#334155] sm:text-right">
                  From <span className="text-[#EF4444]">*</span>
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={fromDate}
                    onChange={(e) => setFromDate(e.target.value)}
                    placeholder="DD/MM/YYYY"
                    className="w-full rounded-md border border-[#CBD5E1] bg-white px-3 py-2 text-[13px] text-[#0F2942] focus:border-[#2563EB] focus:outline-none"
                  />
                  <select
                    value={fromTime}
                    onChange={(e) => setFromTime(e.target.value)}
                    className="w-[125px] shrink-0 rounded-md border border-[#CBD5E1] bg-white px-2.5 py-2 text-[13px] text-[#0F2942] focus:border-[#2563EB] focus:outline-none"
                  >
                    {TIME_SUGGESTIONS.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Interviewer(s) * */}
              <div className="grid grid-cols-1 items-start gap-2 sm:grid-cols-[135px_1fr]">
                <label className="pt-2 text-[13px] text-[#334155] sm:text-right">
                  Interviewer(s) <span className="text-[#EF4444]">*</span>
                </label>
                <div>
                  <textarea
                    rows={2}
                    value={interviewers}
                    onChange={(e) => setInterviewers(e.target.value)}
                    placeholder="Enter interviewer names"
                    className="w-full rounded-md border border-[#CBD5E1] bg-white px-3 py-2 text-[13px] text-[#0F2942] placeholder:text-[#94A3B8] focus:border-[#2563EB] focus:outline-none"
                  />
                  <div className="mt-1 flex justify-end">
                    <button
                      type="button"
                      onClick={() => setShowAvailability((v) => !v)}
                      className="text-xs font-medium text-[#2563EB] hover:underline"
                    >
                      {showAvailability
                        ? "Hide Availability"
                        : "Show Availability"}
                    </button>
                  </div>
                  {showAvailability && (
                    <div className="mt-2 space-y-1.5 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-2.5 text-xs">
                      <div className="font-semibold text-[#0F2942]">
                        Interviewer availability ({fromDate})
                      </div>
                      {INTERVIEWER_AVAILABILITY.map((item) => (
                        <button
                          key={item.name}
                          type="button"
                          onClick={() =>
                            setInterviewers((prev) =>
                              prev.includes(item.name)
                                ? prev
                                : prev.trim()
                                ? `${prev.trim()}, ${item.name}`
                                : item.name
                            )
                          }
                          className="block w-full rounded-md bg-white px-2.5 py-1.5 text-left hover:bg-[#EFF6FF]"
                        >
                          <div className="font-semibold text-[#0F2942]">
                            {item.name} ·{" "}
                            <span className="font-normal text-[#64748B]">
                              {item.role}
                            </span>
                          </div>
                          <div className="text-[11px] text-[#0D7A6F]">
                            Open: {item.slots}
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Location */}
              <div className="grid grid-cols-1 items-center gap-2 sm:grid-cols-[135px_1fr]">
                <label className="text-[13px] text-[#334155] sm:text-right">
                  Location
                </label>
                <div className="flex items-stretch">
                  <input
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="Office room or street address"
                    className="w-full rounded-l-md border border-r-0 border-[#CBD5E1] bg-white px-3 py-2 text-[13px] text-[#0F2942] placeholder:text-[#94A3B8] focus:border-[#2563EB] focus:outline-none"
                  />
                  <span className="flex items-center justify-center rounded-r-md border border-[#CBD5E1] bg-[#F8FAFC] px-2.5 text-[#64748B]">
                    <MapPin className="h-4 w-4" />
                  </span>
                </div>
              </div>
            </div>

            {/* Right Column */}
            <div className="space-y-4">
              {/* Candidate Name * */}
              <div className="relative grid grid-cols-1 items-center gap-2 sm:grid-cols-[145px_1fr]">
                <label className="text-[13px] text-[#334155] sm:text-right">
                  Candidate Name <span className="text-[#EF4444]">*</span>
                </label>
                <div className="flex items-stretch">
                  <input
                    type="text"
                    value={candidateName}
                    onChange={(e) => setCandidateName(e.target.value)}
                    placeholder="Select or type candidate"
                    className="w-full rounded-l-md border border-r-0 border-[#CBD5E1] bg-white px-3 py-2 text-[13px] text-[#0F2942] placeholder:text-[#94A3B8] focus:border-[#2563EB] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setActivePicker((p) =>
                        p === "candidate" ? null : "candidate"
                      )
                    }
                    title="Select candidate"
                    className="flex items-center justify-center rounded-r-md border border-[#CBD5E1] bg-[#F8FAFC] px-2.5 text-[#64748B] hover:bg-[#F1F5F9]"
                  >
                    <UserCheck className="h-4 w-4" />
                  </button>
                </div>
                {activePicker === "candidate" && (
                  <div className="absolute right-0 top-[calc(100%+4px)] z-30 max-h-52 w-full max-w-[290px] overflow-y-auto rounded-xl border border-[#E2E8F0] bg-white p-1.5 shadow-lg">
                    {candidates.map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => selectCandidate(c)}
                        className="block w-full rounded-lg px-3 py-1.5 text-left text-xs hover:bg-[#F8FAFC]"
                      >
                        <div className="font-semibold text-[#0F2942]">
                          {c.name}
                        </div>
                        <div className="text-[11px] text-[#64748B]">
                          {c.role} · {c.email}
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Posting Title * */}
              <div className="relative grid grid-cols-1 items-center gap-2 sm:grid-cols-[145px_1fr]">
                <label className="text-[13px] text-[#334155] sm:text-right">
                  Posting Title <span className="text-[#EF4444]">*</span>
                </label>
                <div className="flex items-stretch">
                  <input
                    type="text"
                    value={postingTitle}
                    onChange={(e) => setPostingTitle(e.target.value)}
                    placeholder="Select or type job posting"
                    className="w-full rounded-l-md border border-r-0 border-[#CBD5E1] bg-white px-3 py-2 text-[13px] text-[#0F2942] placeholder:text-[#94A3B8] focus:border-[#2563EB] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setActivePicker((p) =>
                        p === "posting" ? null : "posting"
                      )
                    }
                    title="Select job posting"
                    className="flex items-center justify-center rounded-r-md border border-[#CBD5E1] bg-[#F8FAFC] px-2.5 text-[#64748B] hover:bg-[#F1F5F9]"
                  >
                    <Briefcase className="h-4 w-4" />
                  </button>
                </div>
                {activePicker === "posting" && (
                  <div className="absolute right-0 top-[calc(100%+4px)] z-30 max-h-52 w-full max-w-[290px] overflow-y-auto rounded-xl border border-[#E2E8F0] bg-white p-1.5 shadow-lg">
                    {jobs.map((j) => (
                      <button
                        key={j.id}
                        type="button"
                        onClick={() => selectJob(j)}
                        className="block w-full rounded-lg px-3 py-1.5 text-left text-xs hover:bg-[#F8FAFC]"
                      >
                        <div className="font-semibold text-[#0F2942]">
                          {j.title}
                        </div>
                        <div className="text-[11px] text-[#64748B]">
                          {j.department} · {j.location}
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* To * */}
              <div className="grid grid-cols-1 items-center gap-2 sm:grid-cols-[145px_1fr]">
                <label className="text-[13px] text-[#334155] sm:text-right">
                  To <span className="text-[#EF4444]">*</span>
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={toDate}
                    onChange={(e) => setToDate(e.target.value)}
                    placeholder="DD/MM/YYYY"
                    className="w-full rounded-md border border-[#CBD5E1] bg-white px-3 py-2 text-[13px] text-[#0F2942] focus:border-[#2563EB] focus:outline-none"
                  />
                  <select
                    value={toTime}
                    onChange={(e) => setToTime(e.target.value)}
                    className="w-[125px] shrink-0 rounded-md border border-[#CBD5E1] bg-white px-2.5 py-2 text-[13px] text-[#0F2942] focus:border-[#2563EB] focus:outline-none"
                  >
                    {TIME_SUGGESTIONS.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Interview Owner */}
              <div className="grid grid-cols-1 items-center gap-2 sm:grid-cols-[145px_1fr]">
                <label className="text-[13px] text-[#334155] sm:text-right">
                  Interview Owner
                </label>
                <select
                  value={interviewOwner}
                  onChange={(e) => setInterviewOwner(e.target.value)}
                  className="w-full rounded-md border border-[#CBD5E1] bg-white px-3 py-2 text-[13px] text-[#0F2942] focus:border-[#2563EB] focus:outline-none"
                >
                  {Array.from(
                    new Set([
                      ...ACCOUNT_MANAGER_OPTIONS,
                      ...RECRUITER_OPTIONS,
                    ])
                  ).map((owner) => (
                    <option key={owner} value={owner}>
                      {owner}
                    </option>
                  ))}
                </select>
              </div>

              {/* Schedule Comments */}
              <div className="grid grid-cols-1 items-start gap-2 sm:grid-cols-[145px_1fr]">
                <label className="flex items-center gap-1 pt-2 text-[13px] text-[#334155] sm:justify-end">
                  <span>Schedule Comments</span>
                  <button
                    type="button"
                    onClick={() => setCommentsTipOpen((v) => !v)}
                    aria-label="Schedule comments info"
                    className="text-[#94A3B8] hover:text-[#475569]"
                  >
                    <Info className="h-3.5 w-3.5" />
                  </button>
                </label>
                <div>
                  <textarea
                    rows={2}
                    value={scheduleComments}
                    onChange={(e) => setScheduleComments(e.target.value)}
                    className="w-full rounded-md border border-[#CBD5E1] bg-white px-3 py-2 text-[13px] text-[#0F2942] focus:border-[#2563EB] focus:outline-none"
                  />
                  {commentsTipOpen && (
                    <p className="mt-1 text-[11px] text-[#64748B]">
                      Shared with interviewers and included in calendar prep
                      notes.
                    </p>
                  )}
                </div>
              </div>

              {/* Assessment Name */}
              <div className="relative grid grid-cols-1 items-center gap-2 sm:grid-cols-[145px_1fr]">
                <label className="text-[13px] text-[#334155] sm:text-right">
                  Assessment Name
                </label>
                <div className="flex items-stretch">
                  <input
                    type="text"
                    value={assessmentName}
                    onChange={(e) => setAssessmentName(e.target.value)}
                    placeholder="Optional assessment"
                    className="w-full rounded-l-md border border-r-0 border-[#CBD5E1] bg-white px-3 py-2 text-[13px] text-[#0F2942] placeholder:text-[#94A3B8] focus:border-[#2563EB] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setActivePicker((p) =>
                        p === "assessment" ? null : "assessment"
                      )
                    }
                    title="Select assessment"
                    className="flex items-center justify-center rounded-r-md border border-[#CBD5E1] bg-[#F8FAFC] px-2.5 text-[#64748B] hover:bg-[#F1F5F9]"
                  >
                    <FileCheck className="h-4 w-4" />
                  </button>
                </div>
                {activePicker === "assessment" && (
                  <div className="absolute right-0 top-[calc(100%+4px)] z-30 w-full max-w-[260px] rounded-xl border border-[#E2E8F0] bg-white p-1.5 shadow-lg">
                    {ASSESSMENT_OPTIONS.map((a) => (
                      <button
                        key={a}
                        type="button"
                        onClick={() => {
                          setAssessmentName(a);
                          setActivePicker(null);
                        }}
                        className="block w-full rounded-lg px-3 py-1.5 text-left text-xs font-medium text-[#0F2942] hover:bg-[#F8FAFC]"
                      >
                        {a}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Attachment Information */}
          <div className="mt-6 border-t border-[#E2E8F0] pt-5">
            <h3 className="text-[15px] font-bold text-[#0F2942]">
              Attachment Information
            </h3>
            <div className="mt-3 grid grid-cols-1 items-center gap-2 sm:max-w-[420px] sm:grid-cols-[135px_1fr]">
              <label className="text-[13px] text-[#334155] sm:text-right">
                Others
              </label>
              <div>
                <input
                  ref={fileInputRef}
                  type="file"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) setAttachmentName(f.name);
                    e.target.value = "";
                  }}
                />
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="flex w-full items-center justify-between rounded-md border border-[#CBD5E1] bg-white px-3 py-2 text-[13px] text-[#0F2942] hover:bg-[#F8FAFC]"
                  >
                    <span className="flex items-center gap-2">
                      <Paperclip className="h-3.5 w-3.5 text-[#64748B]" />
                      {attachmentName ? attachmentName : "Browse"}
                    </span>
                    <ChevronDown className="h-4 w-4 text-[#64748B]" />
                  </button>
                  {attachmentName && (
                    <button
                      type="button"
                      onClick={() => setAttachmentName("")}
                      className="rounded-md p-1.5 text-[#64748B] hover:bg-[#F1F5F9]"
                      aria-label="Remove attachment"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>

          {formError && (
            <div className="mt-4 rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-2 text-xs font-medium text-[#B91C1C]">
              {formError}
            </div>
          )}

          <div className="mt-6 flex items-center justify-end gap-2.5 border-t border-[#E2E8F0] pt-4">
            <button
              type="button"
              onClick={handleClose}
              className="rounded-lg border border-[#CBD5E1] bg-white px-5 py-2 text-[13px] font-semibold text-[#334155] hover:bg-[#F8FAFC]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-[#007BFF] px-5 py-2 text-[13px] font-semibold text-white hover:bg-[#0069D9]"
            >
              Schedule
            </button>
          </div>
        </form>
      )}

      {/* STEP 3: Video / Live Interview Form (Images 5 & 6) */}
      {step === "video" && (
        <div>
          <div className="flex items-start justify-between border-b border-[#E2E8F0] pb-3">
            <div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={goBackToSelect}
                  aria-label="Back to Create Interview options"
                  className="rounded-lg p-1 text-[#475569] hover:bg-[#F1F5F9]"
                >
                  <ArrowLeft className="h-4 w-4" />
                </button>
                <h2 className="text-[17px] font-bold text-[#0F2942]">
                  {selectedProvider}
                </h2>
              </div>
              <div className="mt-1 flex items-center gap-2 pl-7 text-xs">
                <span className="text-[#475569]">Credits</span>
                <span className="rounded-full bg-[#EDE9FE] px-2.5 py-0.5 text-[11px] font-semibold text-[#5B21B6]">
                  {creditsAvailable}/1
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2.5 text-xs">
              <button
                type="button"
                onClick={() => {
                  setCreditsAvailable((c) => c + 1);
                  setCreditsNotice(true);
                }}
                className="font-medium text-[#2563EB] hover:underline"
              >
                Buy more Credits
              </button>
              <span className="text-[#CBD5E1]">|</span>
              <button
                type="button"
                onClick={() => setHelpOpen((v) => !v)}
                aria-label="Video interview help"
                className="rounded-full p-1 text-[#64748B] hover:bg-[#F1F5F9]"
              >
                <HelpCircle className="h-4 w-4" />
              </button>
            </div>
          </div>

          {creditsNotice && (
            <div className="mt-3 rounded-lg bg-[#EFF6FF] px-3.5 py-2 text-xs text-[#1D4ED8]">
              +1 video interview credit added to your workspace.
            </div>
          )}

          {helpOpen && (
            <div className="mt-3 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2.5 text-xs text-[#475569]">
              Select a candidate with an email address and pick a job posting to
              generate and send a live interview invitation link.
            </div>
          )}

          {/* Yellow Note Banner (Images 5 & 6) */}
          <div className="mt-4 rounded-xl border border-[#FDE68A] bg-[#FEF9E7] px-4 py-3 text-[13px] text-[#334155]">
            <div className="font-bold text-[#0F2942]">Note:</div>
            <ul className="mt-1.5 list-disc space-y-1 pl-5">
              <li>
                Live Interviews can be scheduled only if the candidate record
                has an email address.
              </li>
              <li>
                After scheduling , the interviewer and candidate will receive
                the link to attend the interview via mail
              </li>
            </ul>
          </div>

          <h3 className="mt-5 text-[15px] font-bold text-[#0F2942]">
            Interview Information
          </h3>

          <div className="mt-4 max-w-[620px] space-y-4">
            {/* Interview Name * */}
            <div className="grid grid-cols-1 items-center gap-2 sm:grid-cols-[140px_1fr]">
              <label className="text-[13px] text-[#334155] sm:text-right">
                Interview Name <span className="text-[#EF4444]">*</span>
              </label>
              <select
                value={interviewName}
                onChange={(e) => setInterviewName(e.target.value)}
                className="w-full rounded-md border border-[#CBD5E1] bg-white px-3 py-2 text-[13px] text-[#0F2942] focus:border-[#2563EB] focus:outline-none"
              >
                {INTERVIEW_NAME_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>

            {/* Date and Time * */}
            <div className="grid grid-cols-1 items-center gap-2 sm:grid-cols-[140px_1fr]">
              <label className="text-[13px] text-[#334155] sm:text-right">
                Date and Time <span className="text-[#EF4444]">*</span>
              </label>
              <div className="flex flex-wrap gap-2">
                <input
                  type="text"
                  value={fromDate}
                  onChange={(e) => setFromDate(e.target.value)}
                  className="w-[125px] rounded-md border border-[#CBD5E1] bg-white px-3 py-2 text-[13px] text-[#0F2942] focus:border-[#2563EB] focus:outline-none"
                />
                <select
                  value={fromTime}
                  onChange={(e) => setFromTime(e.target.value)}
                  className="w-[115px] rounded-md border border-[#CBD5E1] bg-white px-2.5 py-2 text-[13px] text-[#0F2942] focus:border-[#2563EB] focus:outline-none"
                >
                  {TIME_SUGGESTIONS.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
                <select
                  value={duration}
                  onChange={(e) => setDuration(e.target.value)}
                  className="w-[100px] rounded-md border border-[#CBD5E1] bg-white px-2.5 py-2 text-[13px] text-[#0F2942] focus:border-[#2563EB] focus:outline-none"
                >
                  {DURATION_OPTIONS.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Posting Title * */}
            <div className="relative grid grid-cols-1 items-center gap-2 sm:grid-cols-[140px_1fr]">
              <label className="text-[13px] text-[#334155] sm:text-right">
                Posting Title <span className="text-[#EF4444]">*</span>
              </label>
              <div className="flex items-stretch">
                <input
                  type="text"
                  value={postingTitle}
                  onChange={(e) => setPostingTitle(e.target.value)}
                  placeholder="Select or type job posting"
                  className="w-full rounded-l-md border border-r-0 border-[#CBD5E1] bg-white px-3 py-2 text-[13px] text-[#0F2942] placeholder:text-[#94A3B8] focus:border-[#2563EB] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() =>
                    setActivePicker((p) => (p === "posting" ? null : "posting"))
                  }
                  title="Select job posting"
                  className="flex items-center justify-center rounded-r-md border border-[#CBD5E1] bg-[#F8FAFC] px-2.5 text-[#64748B] hover:bg-[#F1F5F9]"
                >
                  <Briefcase className="h-4 w-4" />
                </button>
              </div>
              {activePicker === "posting" && (
                <div className="absolute right-0 top-[calc(100%+4px)] z-30 max-h-48 w-full max-w-[340px] overflow-y-auto rounded-xl border border-[#E2E8F0] bg-white p-1.5 shadow-lg">
                  {jobs.map((j) => (
                    <button
                      key={j.id}
                      type="button"
                      onClick={() => selectJob(j)}
                      className="block w-full rounded-lg px-3 py-1.5 text-left text-xs hover:bg-[#F8FAFC]"
                    >
                      <div className="font-semibold text-[#0F2942]">
                        {j.title}
                      </div>
                      <div className="text-[11px] text-[#64748B]">
                        {j.department} · {j.workMode}
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Candidate Name * */}
            <div className="relative grid grid-cols-1 items-center gap-2 sm:grid-cols-[140px_1fr]">
              <label className="text-[13px] text-[#334155] sm:text-right">
                Candidate Name <span className="text-[#EF4444]">*</span>
              </label>
              <div className="flex items-stretch">
                <input
                  type="text"
                  value={candidateName}
                  onChange={(e) => setCandidateName(e.target.value)}
                  placeholder="Select or type candidate"
                  className="w-full rounded-l-md border border-r-0 border-[#CBD5E1] bg-white px-3 py-2 text-[13px] text-[#0F2942] placeholder:text-[#94A3B8] focus:border-[#2563EB] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() =>
                    setActivePicker((p) =>
                      p === "candidate" ? null : "candidate"
                    )
                  }
                  title="Select candidate"
                  className="flex items-center justify-center rounded-r-md border border-[#CBD5E1] bg-[#F8FAFC] px-2.5 text-[#64748B] hover:bg-[#F1F5F9]"
                >
                  <UserCheck className="h-4 w-4" />
                </button>
              </div>
              {activePicker === "candidate" && (
                <div className="absolute right-0 top-[calc(100%+4px)] z-30 max-h-48 w-full max-w-[340px] overflow-y-auto rounded-xl border border-[#E2E8F0] bg-white p-1.5 shadow-lg">
                  {candidates.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => selectCandidate(c)}
                      className="block w-full rounded-lg px-3 py-1.5 text-left text-xs hover:bg-[#F8FAFC]"
                    >
                      <div className="font-semibold text-[#0F2942]">
                        {c.name}
                      </div>
                      <div className="text-[11px] text-[#64748B]">
                        {c.role} · {c.email}
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Candidate Email */}
            <div className="grid grid-cols-1 items-center gap-2 sm:grid-cols-[140px_1fr]">
              <label className="text-[13px] text-[#334155] sm:text-right">
                Candidate Email
              </label>
              <input
                type="email"
                value={candidateEmail}
                onChange={(e) => setCandidateEmail(e.target.value)}
                placeholder="Required for video invite link"
                className="w-full rounded-md border border-[#CBD5E1] bg-white px-3 py-2 text-[13px] text-[#0F2942] placeholder:text-[#94A3B8] focus:border-[#2563EB] focus:outline-none"
              />
            </div>

            {/* Interviewer(s) */}
            <div className="grid grid-cols-1 items-center gap-2 sm:grid-cols-[140px_1fr]">
              <label className="text-[13px] text-[#334155] sm:text-right">
                Interviewer(s)
              </label>
              <input
                type="text"
                value={interviewers}
                onChange={(e) => setInterviewers(e.target.value)}
                placeholder="Alex Morgan"
                className="w-full rounded-md border border-[#CBD5E1] bg-white px-3 py-2 text-[13px] text-[#0F2942] placeholder:text-[#94A3B8] focus:border-[#2563EB] focus:outline-none"
              />
            </div>
          </div>

          {formError && (
            <div className="mt-4 rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-2 text-xs font-medium text-[#B91C1C]">
              {formError}
            </div>
          )}

          {/* Footer with Cancel + Schedule split button (Images 5 & 6) */}
          <div className="mt-6 flex items-center justify-end gap-2.5 border-t border-[#E2E8F0] pt-4">
            <button
              type="button"
              onClick={handleClose}
              className="rounded-lg border border-[#CBD5E1] bg-white px-5 py-2 text-[13px] font-semibold text-[#334155] hover:bg-[#F8FAFC]"
            >
              Cancel
            </button>
            <div className="relative inline-flex rounded-lg shadow-xs">
              <button
                type="button"
                onClick={() => handleScheduleVideo(false)}
                className="rounded-l-lg bg-[#007BFF] px-5 py-2 text-[13px] font-semibold text-white hover:bg-[#0069D9]"
              >
                Schedule
              </button>
              <button
                type="button"
                onClick={() => setScheduleMenuOpen((v) => !v)}
                aria-label="Schedule options"
                className="rounded-r-lg border-l border-white/25 bg-[#007BFF] px-2 py-2 text-white hover:bg-[#0069D9]"
              >
                <ChevronDown className="h-4 w-4" />
              </button>
              {scheduleMenuOpen && (
                <div className="absolute right-0 bottom-[calc(100%+4px)] z-30 w-48 rounded-lg border border-[#E2E8F0] bg-white py-1 shadow-lg">
                  <button
                    type="button"
                    onClick={() => {
                      setScheduleMenuOpen(false);
                      handleScheduleVideo(false);
                    }}
                    className="block w-full px-3.5 py-2 text-left text-xs font-medium text-[#0F2942] hover:bg-[#F8FAFC]"
                  >
                    Schedule &amp; Send Invite
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setScheduleMenuOpen(false);
                      handleScheduleVideo(true);
                    }}
                    className="block w-full px-3.5 py-2 text-left text-xs font-medium text-[#0F2942] hover:bg-[#F8FAFC]"
                  >
                    Save as Draft
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* STEP 4: Log an Interview + Interview Scorecard (Image 8) */}
      {step === "log" && (
        <form
          onSubmit={handleSubmitLog}
          className="max-h-[82vh] overflow-y-auto pr-1"
        >
          <div className="mb-4 flex items-center justify-between">
            <button
              type="button"
              onClick={goBackToSelect}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#475569] hover:text-[#0F2942]"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Create Interview
            </button>
            <button
              type="button"
              onClick={handleClose}
              aria-label="Close"
              className="rounded-lg p-1 text-[#64748B] hover:bg-[#F1F5F9]"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            {/* Left Panel: Interview Information */}
            <div className="flex flex-col rounded-xl border border-[#E2E8F0] bg-white">
              <div className="flex items-center gap-3 border-b border-[#E2E8F0] px-4 py-3">
                <Users className="h-5 w-5 text-[#64748B]" />
                <div className="h-5 w-px bg-[#E2E8F0]" />
                <h3 className="text-[14.5px] font-bold text-[#0F2942]">
                  Interview Information
                </h3>
              </div>

              <div className="space-y-4 p-4">
                {/* Interview Name * */}
                <div className="grid grid-cols-1 items-center gap-2 sm:grid-cols-[130px_1fr]">
                  <label className="text-[13px] text-[#334155] sm:text-right">
                    Interview Name <span className="text-[#EF4444]">*</span>
                  </label>
                  <select
                    value={interviewName}
                    onChange={(e) => setInterviewName(e.target.value)}
                    className="w-full rounded-md border border-[#CBD5E1] bg-white px-3 py-2 text-[13px] text-[#0F2942] focus:border-[#2563EB] focus:outline-none"
                  >
                    {INTERVIEW_NAME_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Posting Title */}
                <div className="relative grid grid-cols-1 items-center gap-2 sm:grid-cols-[130px_1fr]">
                  <label className="text-[13px] text-[#334155] sm:text-right">
                    Posting Title
                  </label>
                  <div className="flex items-stretch">
                    <input
                      type="text"
                      value={postingTitle}
                      onChange={(e) => setPostingTitle(e.target.value)}
                      placeholder="Select or type posting"
                      className="w-full rounded-l-md border border-r-0 border-[#CBD5E1] bg-white px-3 py-2 text-[13px] text-[#0F2942] placeholder:text-[#94A3B8] focus:border-[#2563EB] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setActivePicker((p) =>
                          p === "posting" ? null : "posting"
                        )
                      }
                      className="flex items-center justify-center rounded-r-md border border-[#CBD5E1] bg-[#F8FAFC] px-2.5 text-[#64748B] hover:bg-[#F1F5F9]"
                    >
                      <Briefcase className="h-4 w-4" />
                    </button>
                  </div>
                  {activePicker === "posting" && (
                    <div className="absolute right-0 top-[calc(100%+4px)] z-30 max-h-44 w-full max-w-[270px] overflow-y-auto rounded-xl border border-[#E2E8F0] bg-white p-1.5 shadow-lg">
                      {jobs.map((j) => (
                        <button
                          key={j.id}
                          type="button"
                          onClick={() => selectJob(j)}
                          className="block w-full rounded-lg px-3 py-1.5 text-left text-xs hover:bg-[#F8FAFC]"
                        >
                          <div className="font-semibold text-[#0F2942]">
                            {j.title}
                          </div>
                          <div className="text-[11px] text-[#64748B]">
                            {j.department}
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Candidate Name * */}
                <div className="relative grid grid-cols-1 items-center gap-2 sm:grid-cols-[130px_1fr]">
                  <label className="text-[13px] text-[#334155] sm:text-right">
                    Candidate Name <span className="text-[#EF4444]">*</span>
                  </label>
                  <div className="flex items-stretch">
                    <input
                      type="text"
                      value={candidateName}
                      onChange={(e) => setCandidateName(e.target.value)}
                      placeholder="Select or type candidate"
                      className="w-full rounded-l-md border border-r-0 border-[#CBD5E1] bg-white px-3 py-2 text-[13px] text-[#0F2942] placeholder:text-[#94A3B8] focus:border-[#2563EB] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setActivePicker((p) =>
                          p === "candidate" ? null : "candidate"
                        )
                      }
                      className="flex items-center justify-center rounded-r-md border border-[#CBD5E1] bg-[#F8FAFC] px-2.5 text-[#64748B] hover:bg-[#F1F5F9]"
                    >
                      <UserCheck className="h-4 w-4" />
                    </button>
                  </div>
                  {activePicker === "candidate" && (
                    <div className="absolute right-0 top-[calc(100%+4px)] z-30 max-h-44 w-full max-w-[270px] overflow-y-auto rounded-xl border border-[#E2E8F0] bg-white p-1.5 shadow-lg">
                      {candidates.map((c) => (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => selectCandidate(c)}
                          className="block w-full rounded-lg px-3 py-1.5 text-left text-xs hover:bg-[#F8FAFC]"
                        >
                          <div className="font-semibold text-[#0F2942]">
                            {c.name}
                          </div>
                          <div className="text-[11px] text-[#64748B]">
                            {c.role}
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Assessment Name */}
                <div className="relative grid grid-cols-1 items-center gap-2 sm:grid-cols-[130px_1fr]">
                  <label className="text-[13px] text-[#334155] sm:text-right">
                    Assessment Name
                  </label>
                  <div className="flex items-stretch">
                    <div className="flex min-h-[38px] w-full items-center justify-between rounded-l-md border border-r-0 border-[#CBD5E1] bg-white px-3 py-1.5 text-[13px] text-[#0F2942]">
                      <span className="truncate">
                        {assessmentName || "Select assessment"}
                      </span>
                      {assessmentName && (
                        <button
                          type="button"
                          onClick={() => setAssessmentName("")}
                          aria-label="Clear assessment"
                          className="ml-2 text-[#64748B] hover:text-[#0F2942]"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setActivePicker((p) =>
                          p === "assessment" ? null : "assessment"
                        )
                      }
                      className="flex items-center justify-center rounded-r-md border border-[#CBD5E1] bg-[#F8FAFC] px-2.5 text-[#64748B] hover:bg-[#F1F5F9]"
                    >
                      <FileCheck className="h-4 w-4" />
                    </button>
                  </div>
                  {activePicker === "assessment" && (
                    <div className="absolute right-0 top-[calc(100%+4px)] z-30 w-full max-w-[260px] rounded-xl border border-[#E2E8F0] bg-white p-1.5 shadow-lg">
                      {ASSESSMENT_OPTIONS.map((a) => (
                        <button
                          key={a}
                          type="button"
                          onClick={() => {
                            setAssessmentName(a);
                            setScorecard(buildScorecardState(a));
                            setOpenCommentIndexes([]);
                            setActivePicker(null);
                          }}
                          className="block w-full rounded-lg px-3 py-1.5 text-left text-xs font-medium text-[#0F2942] hover:bg-[#F8FAFC]"
                        >
                          {a}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* From * */}
                <div className="grid grid-cols-1 items-center gap-2 sm:grid-cols-[130px_1fr]">
                  <label className="text-[13px] text-[#334155] sm:text-right">
                    From <span className="text-[#EF4444]">*</span>
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={fromDate}
                      onChange={(e) => setFromDate(e.target.value)}
                      className="w-full rounded-md border border-[#CBD5E1] bg-white px-3 py-2 text-[13px] text-[#0F2942] focus:border-[#2563EB] focus:outline-none"
                    />
                    <select
                      value={fromTime}
                      onChange={(e) => setFromTime(e.target.value)}
                      className="w-[115px] shrink-0 rounded-md border border-[#CBD5E1] bg-white px-2.5 py-2 text-[13px] text-[#0F2942] focus:border-[#2563EB] focus:outline-none"
                    >
                      {TIME_SUGGESTIONS.map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* To * */}
                <div className="grid grid-cols-1 items-center gap-2 sm:grid-cols-[130px_1fr]">
                  <label className="text-[13px] text-[#334155] sm:text-right">
                    To <span className="text-[#EF4444]">*</span>
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={toDate}
                      onChange={(e) => setToDate(e.target.value)}
                      className="w-full rounded-md border border-[#CBD5E1] bg-white px-3 py-2 text-[13px] text-[#0F2942] focus:border-[#2563EB] focus:outline-none"
                    />
                    <select
                      value={toTime}
                      onChange={(e) => setToTime(e.target.value)}
                      className="w-[115px] shrink-0 rounded-md border border-[#CBD5E1] bg-white px-2.5 py-2 text-[13px] text-[#0F2942] focus:border-[#2563EB] focus:outline-none"
                    >
                      {TIME_SUGGESTIONS.map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Location */}
                <div className="grid grid-cols-1 items-center gap-2 sm:grid-cols-[130px_1fr]">
                  <label className="text-[13px] text-[#334155] sm:text-right">
                    Location
                  </label>
                  <div className="flex items-stretch">
                    <input
                      type="text"
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      placeholder="Location"
                      className="w-full rounded-l-md border border-r-0 border-[#CBD5E1] bg-white px-3 py-2 text-[13px] text-[#0F2942] placeholder:text-[#94A3B8] focus:border-[#2563EB] focus:outline-none"
                    />
                    <span className="flex items-center justify-center rounded-r-md border border-[#CBD5E1] bg-[#F8FAFC] px-2.5 text-[#64748B]">
                      <MapPin className="h-4 w-4" />
                    </span>
                  </div>
                </div>

                {/* Schedule Comments */}
                <div className="grid grid-cols-1 items-start gap-2 sm:grid-cols-[130px_1fr]">
                  <label className="pt-2 text-[13px] text-[#334155] sm:text-right">
                    Schedule Comments
                  </label>
                  <textarea
                    rows={2}
                    value={scheduleComments}
                    onChange={(e) => setScheduleComments(e.target.value)}
                    className="w-full rounded-md border border-[#CBD5E1] bg-white px-3 py-2 text-[13px] text-[#0F2942] focus:border-[#2563EB] focus:outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Right Panel: Interview Scorecard */}
            <div className="flex flex-col justify-between rounded-xl border border-[#E2E8F0] bg-white">
              <div>
                <div className="border-b border-[#E2E8F0] px-4 py-3">
                  <h3 className="text-[14.5px] font-bold text-[#0F2942]">
                    Interview Scorecard
                  </h3>
                </div>

                <div className="p-4">
                  <div className="overflow-hidden rounded-lg border border-[#E2E8F0]">
                    <button
                      type="button"
                      onClick={() => setQuestionnaireOpen((v) => !v)}
                      className="flex w-full items-center justify-between bg-[#F8FAFC] px-3.5 py-2.5 text-left text-[13px] font-medium text-[#475569]"
                    >
                      <span>
                        {assessmentName &&
                        assessmentName !== "Screening Interview"
                          ? `${assessmentName} Questionnaire`
                          : "Screening Questionnaire"}
                      </span>
                      <ChevronDown
                        className={`h-4 w-4 transition-transform ${
                          questionnaireOpen ? "rotate-180" : ""
                        }`}
                      />
                    </button>

                    {questionnaireOpen && (
                      <div className="divide-y divide-[#F1F5F9]">
                        {scorecard.map((item, idx) => {
                          const commentOpen = openCommentIndexes.includes(idx);
                          return (
                            <div key={item.question} className="px-4 py-3">
                              <div className="text-[13px] font-medium text-[#0F2942]">
                                {idx + 1}. {item.question}
                              </div>
                              <div className="mt-2 flex items-center gap-3 text-xs">
                                <button
                                  type="button"
                                  onClick={() =>
                                    setScorecard((prev) =>
                                      prev.map((q, i) =>
                                        i === idx
                                          ? {
                                              ...q,
                                              vote:
                                                q.vote === "up" ? null : "up",
                                            }
                                          : q
                                      )
                                    )
                                  }
                                  className={`inline-flex items-center gap-1 rounded px-1.5 py-0.5 transition-colors ${
                                    item.vote === "up"
                                      ? "bg-[#ECFDF5] font-semibold text-[#0D7A6F]"
                                      : "text-[#64748B] hover:bg-[#F8FAFC]"
                                  }`}
                                >
                                  <ThumbsUp className="h-3.5 w-3.5" />
                                  <span>{item.vote === "up" ? 1 : 0}</span>
                                </button>

                                <button
                                  type="button"
                                  onClick={() =>
                                    setScorecard((prev) =>
                                      prev.map((q, i) =>
                                        i === idx
                                          ? {
                                              ...q,
                                              vote:
                                                q.vote === "down"
                                                  ? null
                                                  : "down",
                                            }
                                          : q
                                      )
                                    )
                                  }
                                  className={`inline-flex items-center gap-1 rounded px-1.5 py-0.5 transition-colors ${
                                    item.vote === "down"
                                      ? "bg-[#FEF2F2] font-semibold text-[#DC2626]"
                                      : "text-[#64748B] hover:bg-[#F8FAFC]"
                                  }`}
                                >
                                  <ThumbsDown className="h-3.5 w-3.5" />
                                  <span>{item.vote === "down" ? 1 : 0}</span>
                                </button>

                                <button
                                  type="button"
                                  onClick={() =>
                                    setOpenCommentIndexes((prev) =>
                                      prev.includes(idx)
                                        ? prev.filter((x) => x !== idx)
                                        : [...prev, idx]
                                    )
                                  }
                                  className="font-medium text-[#2563EB] hover:underline"
                                >
                                  {item.comment.trim()
                                    ? "Edit Comment"
                                    : "Add Comments"}
                                </button>
                              </div>

                              {(commentOpen || item.comment.trim()) && (
                                <input
                                  type="text"
                                  value={item.comment}
                                  onChange={(e) =>
                                    setScorecard((prev) =>
                                      prev.map((q, i) =>
                                        i === idx
                                          ? { ...q, comment: e.target.value }
                                          : q
                                      )
                                    )
                                  }
                                  placeholder="Add interviewer note..."
                                  className="mt-2 w-full rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-1.5 text-xs text-[#0F2942] placeholder:text-[#94A3B8] focus:border-[#2563EB] focus:bg-white focus:outline-none"
                                />
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="border-t border-[#E2E8F0] px-4 py-3">
                {formError && (
                  <div className="mb-3 rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-3 py-2 text-xs font-medium text-[#B91C1C]">
                    {formError}
                  </div>
                )}
                <div className="flex justify-end">
                  <button
                    type="submit"
                    className="rounded-lg bg-[#007BFF] px-5 py-2 text-[13px] font-semibold text-white hover:bg-[#0069D9]"
                  >
                    Submit
                  </button>
                </div>
              </div>
            </div>
          </div>
        </form>
      )}
    </Modal>
  );
}
