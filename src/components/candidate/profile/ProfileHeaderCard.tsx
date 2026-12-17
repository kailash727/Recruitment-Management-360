"use client";

import React, { useRef, useState } from "react";
import {
  ArrowUp,
  Cake,
  CheckCircle2,
  FileText,
  GraduationCap,
  Mail,
  MapPin,
  Pencil,
  Phone,
  Plus,
  Smartphone,
  User,
} from "lucide-react";
import { Modal } from "@/components/Modal";
import { computeProfileCompletion } from "@/lib/resumeAnalyzer";
import type { CandidateProfile } from "@/types/recruitment";

export function ProfileHeaderCard({
  profile,
  activeTab,
  onTabChange,
  onUpdate,
  onJumpToSection,
  onNotify,
}: {
  profile: CandidateProfile;
  activeTab: "edit" | "insights";
  onTabChange: (tab: "edit" | "insights") => void;
  onUpdate: (patch: Partial<CandidateProfile>) => void;
  onJumpToSection: (sectionId: string) => void;
  onNotify: (msg: string) => void;
}) {
  const photoInputRef = useRef<HTMLInputElement>(null);
  const [editOpen, setEditOpen] = useState(false);
  const [verifyOpen, setVerifyOpen] = useState(false);
  const [otp, setOtp] = useState("");
  const [birthdayOpen, setBirthdayOpen] = useState(false);
  const [birthdayDraft, setBirthdayDraft] = useState(profile.birthday ?? "");

  // Basic Info form state
  const [nameDraft, setNameDraft] = useState(profile.name);
  const [headlineDraft, setHeadlineDraft] = useState(
    profile.degreeHeadline ?? profile.title
  );
  const [collegeDraft, setCollegeDraft] = useState(profile.collegeLine ?? "");
  const [locationDraft, setLocationDraft] = useState(profile.location);
  const [genderDraft, setGenderDraft] = useState(profile.gender ?? "");
  const [phoneDraft, setPhoneDraft] = useState(profile.phone ?? "");
  const [emailDraft, setEmailDraft] = useState(profile.email ?? "");

  const { percent, missingItems } = computeProfileCompletion(profile);

  // SVG Ring math
  const radius = 50;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (percent / 100) * circumference;
  const ringColor =
    percent >= 80 ? "#0D7A6F" : percent >= 55 ? "#F59E0B" : "#EF4444";

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        onUpdate({ avatarUrl: reader.result });
        onNotify("Profile photo updated");
      }
    };
    reader.readAsDataURL(file);
  };

  const openEditBasic = () => {
    setNameDraft(profile.name);
    setHeadlineDraft(profile.degreeHeadline ?? profile.title);
    setCollegeDraft(profile.collegeLine ?? "");
    setLocationDraft(profile.location);
    setGenderDraft(profile.gender ?? "");
    setPhoneDraft(profile.phone ?? "");
    setEmailDraft(profile.email ?? "");
    setEditOpen(true);
  };

  const saveBasicInfo = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdate({
      name: nameDraft.trim() || profile.name,
      degreeHeadline: headlineDraft.trim(),
      title: headlineDraft.trim() || profile.title,
      collegeLine: collegeDraft.trim(),
      location: locationDraft.trim() || profile.location,
      gender: genderDraft.trim(),
      phone: phoneDraft.trim(),
      email: emailDraft.trim(),
    });
    setEditOpen(false);
    onNotify("Basic profile details updated");
  };

  const handleMissingClick = (item: (typeof missingItems)[number]) => {
    if (item.id === "photo") {
      photoInputRef.current?.click();
    } else if (item.id === "phone") {
      setOtp("");
      setVerifyOpen(true);
    } else if (item.id === "birthday") {
      setBirthdayDraft(profile.birthday ?? "");
      setBirthdayOpen(true);
    } else {
      onTabChange("edit");
      onJumpToSection(item.sectionId);
    }
  };

  return (
    <div id="profile-top">
      {/* Main Hero Profile Card (Image 1) */}
      <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs sm:p-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-[auto_1fr_320px]">
          {/* Left: Circular Progress Ring + Add Photo */}
          <div className="flex flex-col items-center">
            <div className="relative flex h-28 w-28 items-center justify-center">
              <svg className="h-28 w-28 -rotate-90" viewBox="0 0 112 112">
                <circle
                  cx="56"
                  cy="56"
                  r={radius}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="5"
                  className="text-[#E2E8F0] dark:text-slate-700"
                />
                <circle
                  cx="56"
                  cy="56"
                  r={radius}
                  fill="none"
                  stroke={ringColor}
                  strokeWidth="5"
                  strokeDasharray={circumference}
                  strokeDashoffset={dashOffset}
                  strokeLinecap="round"
                />
              </svg>

              <button
                type="button"
                onClick={() => photoInputRef.current?.click()}
                className="group absolute inset-2.5 flex flex-col items-center justify-center overflow-hidden rounded-full bg-[#6B7280] text-white transition-opacity hover:opacity-90 dark:bg-slate-700"
              >
                {profile.avatarUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={profile.avatarUrl}
                    alt={profile.name}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <>
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white text-[#475569]">
                      <Plus className="h-3.5 w-3.5" />
                    </span>
                    <span className="mt-1 text-[11px] font-medium">
                      Add photo
                    </span>
                  </>
                )}
              </button>

              <input
                ref={photoInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handlePhotoChange}
              />

              <span
                style={{ borderColor: ringColor, color: ringColor }}
                className="absolute -bottom-1.5 rounded-full border bg-white px-2.5 py-0.5 text-[11px] font-bold shadow-2xs dark:bg-slate-900"
              >
                {percent}%
              </span>
            </div>
          </div>

          {/* Middle: Name, Headline & Metadata */}
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="truncate text-2xl font-bold tracking-tight text-[#0F2942] dark:text-white">
                {profile.name}
              </h1>
              <button
                type="button"
                onClick={openEditBasic}
                aria-label="Edit basic profile info"
                className="rounded-lg p-1.5 text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#0F2942] dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
              >
                <Pencil className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-0.5 text-sm font-semibold text-[#334155] dark:text-slate-200">
              {profile.degreeHeadline || profile.title}
            </div>
            <div className="text-xs text-[#64748B] dark:text-slate-400">
              {profile.collegeLine || profile.education.school}
            </div>

            <div className="mt-4 grid grid-cols-1 gap-3 border-t border-[#F1F5F9] pt-4 text-xs sm:grid-cols-2 dark:border-slate-800">
              <div className="space-y-2 sm:border-r sm:border-[#F1F5F9] sm:pr-4 dark:sm:border-slate-800">
                <div className="flex items-center gap-2 text-[#475569] dark:text-slate-300">
                  <MapPin className="h-3.5 w-3.5 shrink-0 text-[#64748B]" />
                  <span className="truncate">{profile.location}</span>
                </div>
                <div className="flex items-center gap-2 text-[#475569] dark:text-slate-300">
                  <User className="h-3.5 w-3.5 shrink-0 text-[#64748B]" />
                  <span>{profile.gender || "Not specified"}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Cake className="h-3.5 w-3.5 shrink-0 text-[#64748B]" />
                  {profile.birthday ? (
                    <button
                      type="button"
                      onClick={() => {
                        setBirthdayDraft(profile.birthday ?? "");
                        setBirthdayOpen(true);
                      }}
                      className="text-[#475569] hover:underline dark:text-slate-300"
                    >
                      {profile.birthday}
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setBirthdayDraft("");
                        setBirthdayOpen(true);
                      }}
                      className="font-semibold text-[#2563EB] hover:underline dark:text-blue-400"
                    >
                      Add birthday
                    </button>
                  )}
                </div>
              </div>

              <div className="space-y-2 sm:pl-2">
                <div className="flex items-center gap-2 text-[#475569] dark:text-slate-300">
                  <Phone className="h-3.5 w-3.5 shrink-0 text-[#64748B]" />
                  <span>{profile.phone || "Add phone"}</span>
                  {profile.phoneVerified ? (
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setOtp("");
                        setVerifyOpen(true);
                      }}
                      className="font-semibold text-[#2563EB] hover:underline dark:text-blue-400"
                    >
                      Verify
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-2 text-[#475569] dark:text-slate-300">
                  <Mail className="h-3.5 w-3.5 shrink-0 text-[#64748B]" />
                  <span className="truncate">
                    {profile.email || "sophia.chen@example.com"}
                  </span>
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                </div>
              </div>
            </div>
          </div>

          {/* Right: Warm Peach Missing Details Card (Image 1) */}
          <div className="rounded-2xl bg-[#FFF3EA] p-4 dark:bg-amber-950/35">
            {missingItems.length === 0 ? (
              <div className="py-4 text-center">
                <CheckCircle2 className="mx-auto h-7 w-7 text-emerald-600 dark:text-emerald-400" />
                <div className="mt-2 text-sm font-bold text-[#0F2942] dark:text-white">
                  Profile 100% Complete
                </div>
                <p className="mt-0.5 text-xs text-[#64748B] dark:text-slate-300">
                  Your profile &amp; resume are fully optimized for recruiters.
                </p>
              </div>
            ) : (
              <>
                <div className="space-y-2.5">
                  {missingItems.slice(0, 3).map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleMissingClick(item)}
                      className="flex w-full items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-left transition-colors hover:bg-white/60 dark:hover:bg-slate-900/40"
                    >
                      <span className="flex items-center gap-2.5 text-xs font-medium text-[#334155] dark:text-slate-200">
                        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white text-[#64748B] shadow-2xs dark:bg-slate-800 dark:text-slate-300">
                          {item.id === "phone" ? (
                            <Smartphone className="h-3.5 w-3.5" />
                          ) : item.id === "resume" ? (
                            <FileText className="h-3.5 w-3.5" />
                          ) : (
                            <GraduationCap className="h-3.5 w-3.5" />
                          )}
                        </span>
                        <span className="truncate">{item.label}</span>
                      </span>
                      <span className="inline-flex shrink-0 items-center gap-0.5 rounded-full bg-white px-2 py-0.5 text-[11px] font-bold text-emerald-600 shadow-2xs dark:bg-slate-800 dark:text-emerald-400">
                        <ArrowUp className="h-2.5 w-2.5" />
                        {item.boost}%
                      </span>
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => handleMissingClick(missingItems[0])}
                  className="mt-3.5 w-full rounded-full bg-[#F05A37] px-4 py-2 text-xs font-bold text-white shadow-xs transition-colors hover:bg-[#DC4826]"
                >
                  Add {missingItems.length} missing detail
                  {missingItems.length > 1 ? "s" : ""}
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Tabs: View & Edit | Activity insights (Image 1 & 2) */}
      <div className="mt-5 flex items-center gap-6 border-b border-[#E2E8F0] dark:border-slate-800">
        <button
          type="button"
          onClick={() => onTabChange("edit")}
          className={`border-b-2 pb-2.5 text-sm font-bold transition-colors ${
            activeTab === "edit"
              ? "border-[#0F2942] text-[#0F2942] dark:border-white dark:text-white"
              : "border-transparent text-[#64748B] hover:text-[#0F2942] dark:text-slate-400 dark:hover:text-white"
          }`}
        >
          View &amp; Edit
        </button>
        <button
          type="button"
          onClick={() => onTabChange("insights")}
          className={`border-b-2 pb-2.5 text-sm font-bold transition-colors ${
            activeTab === "insights"
              ? "border-[#0F2942] text-[#0F2942] dark:border-white dark:text-white"
              : "border-transparent text-[#64748B] hover:text-[#0F2942] dark:text-slate-400 dark:hover:text-white"
          }`}
        >
          Activity insights
        </button>
      </div>

      {/* Edit Basic Info Modal */}
      <Modal
        open={editOpen}
        onClose={() => setEditOpen(false)}
        maxWidth="max-w-[520px]"
      >
        <h2 className="text-lg font-bold text-[#0F2942] dark:text-white">
          Edit basic details
        </h2>
        <form onSubmit={saveBasicInfo} className="mt-4 space-y-3">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="text-xs font-semibold text-[#475569] dark:text-slate-300">
                Full name
              </label>
              <input
                type="text"
                value={nameDraft}
                onChange={(e) => setNameDraft(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm text-[#0F2942] focus:border-[#2563EB] focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-[#475569] dark:text-slate-300">
                Degree / Role headline
              </label>
              <input
                type="text"
                value={headlineDraft}
                onChange={(e) => setHeadlineDraft(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm text-[#0F2942] focus:border-[#2563EB] focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-[#475569] dark:text-slate-300">
              College / Current organization
            </label>
            <input
              type="text"
              value={collegeDraft}
              onChange={(e) => setCollegeDraft(e.target.value)}
              className="mt-1 w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm text-[#0F2942] focus:border-[#2563EB] focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="text-xs font-semibold text-[#475569] dark:text-slate-300">
                Location
              </label>
              <input
                type="text"
                value={locationDraft}
                onChange={(e) => setLocationDraft(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm text-[#0F2942] focus:border-[#2563EB] focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-[#475569] dark:text-slate-300">
                Gender
              </label>
              <select
                value={genderDraft}
                onChange={(e) => setGenderDraft(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm text-[#0F2942] focus:border-[#2563EB] focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              >
                <option value="Female">Female</option>
                <option value="Male">Male</option>
                <option value="Non-binary">Non-binary</option>
                <option value="Prefer not to say">Prefer not to say</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="text-xs font-semibold text-[#475569] dark:text-slate-300">
                Mobile number
              </label>
              <input
                type="tel"
                value={phoneDraft}
                onChange={(e) => setPhoneDraft(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm text-[#0F2942] focus:border-[#2563EB] focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-[#475569] dark:text-slate-300">
                Email address
              </label>
              <input
                type="email"
                value={emailDraft}
                onChange={(e) => setEmailDraft(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm text-[#0F2942] focus:border-[#2563EB] focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setEditOpen(false)}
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
      </Modal>

      {/* Verify Phone Modal */}
      <Modal
        open={verifyOpen}
        onClose={() => setVerifyOpen(false)}
        maxWidth="max-w-[400px]"
      >
        <h2 className="text-lg font-bold text-[#0F2942] dark:text-white">
          Verify mobile number
        </h2>
        <p className="mt-1 text-xs text-[#64748B] dark:text-slate-400">
          Enter the 6-digit OTP sent to {profile.phone}. (Demo: 123456)
        </p>
        <div className="mt-3 flex gap-2">
          <input
            type="text"
            maxLength={6}
            value={otp}
            onChange={(e) => setOtp(e.target.value)}
            placeholder="123456"
            className="flex-1 rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm tracking-widest dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          />
          <button
            type="button"
            onClick={() => setOtp("123456")}
            className="rounded-lg border border-[#E2E8F0] px-3 py-2 text-xs font-semibold text-[#2563EB] dark:border-slate-700 dark:text-blue-400"
          >
            Auto-fill
          </button>
        </div>
        <div className="mt-4 flex justify-end gap-2">
          <button
            type="button"
            onClick={() => setVerifyOpen(false)}
            className="rounded-lg border border-[#E2E8F0] px-4 py-2 text-sm font-semibold text-[#475569] dark:border-slate-700 dark:text-slate-300"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={otp.trim().length < 4}
            onClick={() => {
              onUpdate({ phoneVerified: true });
              setVerifyOpen(false);
              onNotify("Mobile number verified (+4% profile score)");
            }}
            className="rounded-lg bg-[#2563EB] px-4 py-2 text-sm font-semibold text-white hover:bg-[#1D4ED8] disabled:opacity-40"
          >
            Verify
          </button>
        </div>
      </Modal>

      {/* Add/Edit Birthday Modal */}
      <Modal
        open={birthdayOpen}
        onClose={() => setBirthdayOpen(false)}
        maxWidth="max-w-[380px]"
      >
        <h2 className="text-lg font-bold text-[#0F2942] dark:text-white">
          Date of birth
        </h2>
        <input
          type="date"
          value={birthdayDraft}
          onChange={(e) => setBirthdayDraft(e.target.value)}
          className="mt-3 w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm text-[#0F2942] dark:border-slate-700 dark:bg-slate-800 dark:text-white"
        />
        <div className="mt-4 flex justify-end gap-2">
          <button
            type="button"
            onClick={() => setBirthdayOpen(false)}
            className="rounded-lg border border-[#E2E8F0] px-4 py-2 text-sm font-semibold text-[#475569] dark:border-slate-700 dark:text-slate-300"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={!birthdayDraft}
            onClick={() => {
              onUpdate({ birthday: birthdayDraft });
              setBirthdayOpen(false);
              onNotify("Birthday added (+4% profile score)");
            }}
            className="rounded-lg bg-[#2563EB] px-4 py-2 text-sm font-semibold text-white hover:bg-[#1D4ED8] disabled:opacity-40"
          >
            Save
          </button>
        </div>
      </Modal>
    </div>
  );
}
