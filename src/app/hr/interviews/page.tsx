"use client";

import React, { useState } from "react";
import dynamic from "next/dynamic";
import { ArrowRight, Plus } from "lucide-react";
import { HrShell } from "@/components/hr/HrShell";
import {
  InterviewDetailsModal,
  NewTimePreviewModal,
  RescheduleInterviewModal,
  VideoMeetingModal,
} from "@/components/hr/HrModals";

const CreateInterviewModal = dynamic(
  () =>
    import("@/components/hr/CreateInterviewModal").then(
      (m) => m.CreateInterviewModal
    ),
  { ssr: false }
);
import {
  useCreateHrInterview,
  useHrCandidates,
  useHrInterviews,
  useHrJobs,
} from "@/hooks/useRecruitmentQueries";
import type { HrInterview } from "@/types/recruitment";

export default function HrInterviewsPage() {
  const { data: interviews = [] } = useHrInterviews();
  const { data: candidates = [] } = useHrCandidates();
  const { data: jobs = [] } = useHrJobs();
  const createInterview = useCreateHrInterview();
  const [search, setSearch] = useState("");
  const [viewMode, setViewMode] = useState<"Agenda view" | "Week view">(
    "Agenda view"
  );

  const [detailsInterview, setDetailsInterview] = useState<HrInterview | null>(
    null
  );
  const [rescheduleInterview, setRescheduleInterview] =
    useState<HrInterview | null>(null);
  const [newTimeInterview, setNewTimeInterview] = useState<HrInterview | null>(
    null
  );
  const [meetingInterview, setMeetingInterview] = useState<HrInterview | null>(
    null
  );

  const [scheduleOpen, setScheduleOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const filtered = interviews.filter((item) =>
    `${item.candidateName} ${item.role} ${item.interviewType} ${item.interviewerName}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const upNext = interviews.find((i) => i.time === "10:30 AM") ?? interviews[0];

  return (
    <HrShell searchValue={search} onSearchChange={setSearch}>
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-[28px] font-bold tracking-tight text-[#0F2942]">
            Interviews
          </h1>
          <p className="mt-0.5 text-[14px] text-[#64748B]">
            Create a thoughtful candidate experience, from first call to final
            round.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setScheduleOpen(true)}
          className="inline-flex items-center gap-1.5 self-start rounded-lg bg-[#0D7A6F] px-4 py-2 text-[13.5px] font-semibold text-white hover:bg-[#0A635A] sm:self-auto"
        >
          <Plus className="h-4 w-4" />
          Schedule interview
        </button>
      </div>

      {toastMessage && (
        <div className="mt-4 flex items-center justify-between rounded-xl border border-[#D1FAE5] bg-[#ECFDF5] px-4 py-2.5 text-xs font-medium text-[#065F46]">
          <span>{toastMessage}</span>
          <button
            type="button"
            onClick={() => setToastMessage(null)}
            className="ml-4 font-semibold text-[#0D7A6F] hover:underline"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* KPI Cards */}
      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-5">
          <div className="text-[13px] text-[#64748B]">Scheduled interviews</div>
          <div className="mt-2 text-[28px] font-bold text-[#0F2942]">18</div>
          <div className="mt-2 text-xs text-[#64748B]">
            6 today · 12 upcoming
          </div>
        </div>
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-5">
          <div className="text-[13px] text-[#64748B]">Today&apos;s agenda</div>
          <div className="mt-2 text-[28px] font-bold text-[#0F2942]">6</div>
          <div className="mt-2 text-xs text-[#64748B]">
            Tuesday, June 23, 2026
          </div>
        </div>
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-5">
          <div className="text-[13px] text-[#64748B]">Feedback pending</div>
          <div className="mt-2 text-[28px] font-bold text-[#0F2942]">4</div>
          <div className="mt-2 text-xs text-[#64748B]">
            Help your team decide sooner
          </div>
        </div>
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-5">
          <div className="text-[13px] text-[#64748B]">Interview completion</div>
          <div className="mt-2 text-[28px] font-bold text-[#0F2942]">94%</div>
          <div className="mt-2 text-xs font-medium text-[#0D7A6F]">
            This month&apos;s scheduled sessions
          </div>
        </div>
      </div>

      {/* Up Next Banner */}
      {upNext && (
        <div className="mt-4 flex flex-col justify-between gap-3 rounded-xl border border-[#D1FAE5] bg-[#ECFDF5] px-5 py-3.5 sm:flex-row sm:items-center">
          <div className="text-[13.5px] text-[#0F2942]">
            <span className="font-bold text-[#0D7A6F]">Up next</span> &nbsp;
            {upNext.candidateName} · {upNext.interviewType} · Today
          </div>
          <button
            type="button"
            onClick={() => setDetailsInterview(upNext)}
            className="inline-flex items-center gap-1 self-start rounded-lg border border-[#E2E8F0] bg-white px-4 py-1.5 text-xs font-semibold text-[#0F2942] hover:bg-[#F8FAFC] sm:self-auto"
          >
            View details <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Agenda / Week Card */}
      <div className="mt-6 rounded-xl border border-[#E2E8F0] bg-white">
        <div className="flex flex-col justify-between gap-3 p-5 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-base font-bold text-[#0F2942]">
              {viewMode === "Agenda view"
                ? "Tuesday, June 23"
                : "June 22–26, 2026"}
            </h2>
            <p className="mt-0.5 text-xs text-[#64748B]">
              All times are Eastern Time (ET) · Demo workspace
            </p>
          </div>
          <div className="flex items-center gap-2.5">
            <select
              defaultValue="Jun 23, 2026"
              className="rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-xs font-medium text-[#0F2942] focus:outline-none"
            >
              <option value="Jun 23, 2026">Jun 23, 2026</option>
              <option value="Jun 24, 2026">Jun 24, 2026</option>
            </select>
            <select
              value={viewMode}
              onChange={(e) =>
                setViewMode(e.target.value as "Agenda view" | "Week view")
              }
              className="rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-xs font-medium text-[#0F2942] focus:outline-none"
            >
              <option value="Agenda view">Agenda view</option>
              <option value="Week view">Week view</option>
            </select>
          </div>
        </div>

        {viewMode === "Agenda view" ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-y border-[#E2E8F0] bg-[#F8FAFC] text-[11px] font-semibold tracking-wider text-[#64748B] uppercase">
                  <th className="px-5 py-3">Time</th>
                  <th className="px-4 py-3">Candidate</th>
                  <th className="px-4 py-3">Interview</th>
                  <th className="px-4 py-3">Interviewer</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {filtered.map((item) => (
                  <tr key={item.id} className="hover:bg-[#F8FAFC]/70">
                    <td className="px-5 py-4">
                      <div className="text-sm font-bold text-[#0F2942]">
                        {item.time}
                      </div>
                      <div className="text-xs text-[#64748B]">
                        {item.endTime}
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <div className="text-sm font-bold text-[#0F2942]">
                        {item.candidateName}
                      </div>
                      <div className="text-xs text-[#64748B]">{item.role}</div>
                    </td>
                    <td className="px-4 py-4">
                      <div className="text-sm font-semibold text-[#0F2942]">
                        {item.interviewType}
                      </div>
                      <div className="text-xs text-[#64748B]">
                        {item.format}
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <div className="text-sm font-semibold text-[#0F2942]">
                        {item.interviewerName}
                      </div>
                      <div className="text-xs text-[#64748B]">
                        {item.interviewerRole}
                      </div>
                    </td>
                    <td className="px-5 py-4 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setDetailsInterview(item)}
                          className="rounded-lg border border-[#E2E8F0] bg-white px-3 py-1.5 text-xs font-semibold text-[#0F2942] hover:bg-[#F8FAFC]"
                        >
                          View details
                        </button>
                        {item.status === "Completed" ? (
                          <button
                            type="button"
                            onClick={() => setDetailsInterview(item)}
                            className="rounded-lg border border-[#E2E8F0] bg-white px-3 py-1.5 text-xs font-semibold text-[#0F2942] hover:bg-[#F8FAFC]"
                          >
                            View feedback
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setRescheduleInterview(item)}
                            className="rounded-lg border border-[#E2E8F0] bg-white px-3 py-1.5 text-xs font-semibold text-[#0F2942] hover:bg-[#F8FAFC]"
                          >
                            Reschedule
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 border-t border-[#E2E8F0] p-5 sm:grid-cols-5">
            {[
              { day: "MON", num: "22", items: [] },
              {
                day: "TUE",
                num: "23",
                items: filtered.slice(0, 4),
              },
              {
                day: "WED",
                num: "24",
                items: [
                  {
                    id: "wed-1",
                    time: "10:00 AM",
                    candidateName: "Olivia Bennett",
                    tag: "Draft",
                  },
                ],
              },
              {
                day: "THU",
                num: "25",
                items: [
                  {
                    id: "thu-1",
                    time: "2:00 PM",
                    candidateName: "Riley Foster",
                    tag: "Cancelled",
                  },
                ],
              },
              { day: "FRI", num: "26", items: [] },
            ].map((col) => (
              <div
                key={col.day}
                className="min-h-[220px] rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3"
              >
                <div className="text-[11px] font-semibold text-[#64748B]">
                  {col.day}
                </div>
                <div className="text-xl font-bold text-[#0F2942]">
                  {col.num}
                </div>
                <div className="mt-3 space-y-2">
                  {col.items.length === 0 ? (
                    <div className="text-xs text-[#94A3B8]">No interviews</div>
                  ) : (
                    col.items.map((it) => (
                      <div
                        key={it.id}
                        className="rounded-lg bg-[#E6F4F1] p-2.5 text-xs"
                      >
                        <div className="font-semibold text-[#0D7A6F]">
                          {it.time}
                        </div>
                        <div className="font-bold text-[#0F2942]">
                          {it.candidateName}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="flex flex-col justify-between gap-2 border-t border-[#E2E8F0] px-5 py-3.5 text-xs text-[#64748B] sm:flex-row sm:items-center">
          <span>
            6 interviews today · 4 hours 15 minutes of conversations
          </span>
          <span className="self-start rounded-md bg-[#F3E8FF] px-2.5 py-1 font-semibold text-[#7E22CE] sm:self-auto">
            12 upcoming this month
          </span>
        </div>
      </div>

      <InterviewDetailsModal
        interview={detailsInterview}
        open={Boolean(detailsInterview)}
        onClose={() => setDetailsInterview(null)}
        onReschedule={(i) => {
          setDetailsInterview(null);
          setRescheduleInterview(i);
        }}
        onMeetingPreview={(i) => {
          setDetailsInterview(null);
          setMeetingInterview(i);
        }}
      />
      <RescheduleInterviewModal
        interview={rescheduleInterview}
        open={Boolean(rescheduleInterview)}
        onClose={() => setRescheduleInterview(null)}
        onPreviewNewTime={(i) => {
          setRescheduleInterview(null);
          setNewTimeInterview(i);
        }}
      />
      <NewTimePreviewModal
        interview={newTimeInterview}
        open={Boolean(newTimeInterview)}
        onClose={() => setNewTimeInterview(null)}
      />
      <VideoMeetingModal
        interview={meetingInterview}
        open={Boolean(meetingInterview)}
        onClose={() => setMeetingInterview(null)}
      />
      {scheduleOpen && (
        <CreateInterviewModal
          open={scheduleOpen}
          onClose={() => setScheduleOpen(false)}
          candidates={candidates}
          jobs={jobs}
          onCreateInterview={(newInterview, msg) => {
            createInterview.mutate(newInterview);
            setToastMessage(msg);
          }}
        />
      )}
    </HrShell>
  );
}
