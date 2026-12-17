"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { CandidateShell } from "@/components/candidate/CandidateShell";
import { ProfileActivityInsights } from "@/components/candidate/profile/ProfileActivityInsights";
import { ProfileHeaderCard } from "@/components/candidate/profile/ProfileHeaderCard";
import { ProfileSectionsColumn } from "@/components/candidate/profile/ProfileSectionsColumn";
import { ResumeAnalyzerSection } from "@/components/candidate/profile/ResumeAnalyzerSection";
import {
  useCandidateProfile,
  useUpdateCandidateProfile,
} from "@/hooks/useRecruitmentQueries";
import type { CandidateProfile } from "@/types/recruitment";

export default function CandidateProfilePage() {
  const { data: profile } = useCandidateProfile();
  const updateProfile = useUpdateCandidateProfile();

  const [activeTab, setActiveTab] = useState<"edit" | "insights">("edit");
  const [toast, setToast] = useState<string | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setToast(null), 2800);
  }, []);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const handleUpdate = useCallback(
    (patch: Partial<CandidateProfile>) => {
      updateProfile.mutate(patch);
    },
    [updateProfile]
  );

  const jumpToSection = useCallback((sectionId: string) => {
    setTimeout(() => {
      const el = document.getElementById(sectionId);
      if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 60);
  }, []);

  if (!profile) return null;

  return (
    <CandidateShell>
      <ProfileHeaderCard
        profile={profile}
        activeTab={activeTab}
        onTabChange={setActiveTab}
        onUpdate={handleUpdate}
        onJumpToSection={jumpToSection}
        onNotify={showToast}
      />

      {activeTab === "edit" ? (
        <ProfileSectionsColumn
          profile={profile}
          onUpdate={handleUpdate}
          onNotify={showToast}
          resumeSection={
            <ResumeAnalyzerSection
              profile={profile}
              onUpdate={handleUpdate}
              onNotify={showToast}
            />
          }
        />
      ) : (
        <ProfileActivityInsights
          profile={profile}
          onSwitchToEdit={() => {
            setActiveTab("edit");
            jumpToSection("section-resume");
          }}
        />
      )}

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-xl bg-[#0F2942] px-4 py-3 text-sm font-medium text-white shadow-lg dark:bg-emerald-950"
        >
          <CheckCircle2 className="h-4 w-4 text-emerald-400" />
          <span>{toast}</span>
        </div>
      )}
    </CandidateShell>
  );
}
