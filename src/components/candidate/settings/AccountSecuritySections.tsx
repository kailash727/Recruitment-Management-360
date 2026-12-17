"use client";

import React, { useState } from "react";
import {
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  Pencil,
  ShieldAlert,
  ShieldCheck,
  Smartphone,
} from "lucide-react";
import { Modal } from "@/components/Modal";
import {
  SettingsCard,
  ToggleSwitch,
} from "@/components/candidate/settings/SettingsPrimitives";
import type { CandidateSettings } from "@/types/recruitment";

export function AccountSection({
  settings,
  onUpdate,
  onNotify,
}: {
  settings: CandidateSettings;
  onUpdate: (patch: Partial<CandidateSettings>) => void;
  onNotify: (msg: string) => void;
}) {
  // Email editor
  const [editingEmail, setEditingEmail] = useState(false);
  const [newEmail, setNewEmail] = useState(settings.account.email);
  const [emailError, setEmailError] = useState<string | null>(null);

  // Mobile editor & OTP verify
  const [editingPhone, setEditingPhone] = useState(false);
  const [newPhone, setNewPhone] = useState(settings.account.phone);
  const [verifyModalOpen, setVerifyModalOpen] = useState(false);
  const [otpCode, setOtpCode] = useState("");
  const [otpError, setOtpError] = useState<string | null>(null);

  // Password editor
  const [passwordModalOpen, setPasswordModalOpen] = useState(false);
  const [currentPw, setCurrentPw] = useState("");
  const [nextPw, setNextPw] = useState("");
  const [confirmPw, setConfirmPw] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [pwError, setPwError] = useState<string | null>(null);

  const handleSaveEmail = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newEmail.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setEmailError("Please enter a valid email address.");
      return;
    }
    setEmailError(null);
    onUpdate({
      account: { ...settings.account, email: trimmed },
    });
    setEditingEmail(false);
    onNotify("Email address updated");
  };

  const handleSavePhone = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newPhone.trim();
    if (trimmed.length < 7) return;
    onUpdate({
      account: {
        ...settings.account,
        phone: trimmed,
        phoneVerified: trimmed === settings.account.phone && settings.account.phoneVerified,
      },
    });
    setEditingPhone(false);
    onNotify("Mobile number updated");
  };

  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (otpCode.trim().length < 4) {
      setOtpError("Enter the 6-digit verification code (e.g. 123456).");
      return;
    }
    setOtpError(null);
    onUpdate({
      account: { ...settings.account, phoneVerified: true },
    });
    setOtpCode("");
    setVerifyModalOpen(false);
    onNotify("Mobile number verified");
  };

  const handleChangePassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPw) {
      setPwError("Enter your current password.");
      return;
    }
    if (nextPw.length < 8) {
      setPwError("New password must be at least 8 characters.");
      return;
    }
    if (nextPw !== confirmPw) {
      setPwError("Passwords do not match.");
      return;
    }
    setPwError(null);
    const today = new Date().toLocaleDateString("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric",
    });
    onUpdate({
      account: { ...settings.account, lastPasswordChanged: today },
    });
    setCurrentPw("");
    setNextPw("");
    setConfirmPw("");
    setPasswordModalOpen(false);
    onNotify("Password updated successfully");
  };

  return (
    <SettingsCard>
      <h2 className="text-xl font-bold text-[#0F2942] dark:text-white">
        Account Settings
      </h2>
      <p className="mt-1 text-sm text-[#64748B] dark:text-slate-400">
        Change your email, mobile number or password.
      </p>

      <div className="mt-6 space-y-6 divide-y divide-[#E2E8F0] dark:divide-slate-800">
        {/* Email Address */}
        <div className="pt-1">
          <div className="text-sm font-bold text-[#0F2942] dark:text-white">
            Email Address
          </div>
          {!editingEmail ? (
            <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2">
              <span className="text-sm text-[#475569] dark:text-slate-300">
                {settings.account.email}
              </span>
              <button
                type="button"
                onClick={() => {
                  setNewEmail(settings.account.email);
                  setEmailError(null);
                  setEditingEmail(true);
                }}
                className="text-sm font-semibold text-[#2563EB] hover:underline dark:text-blue-400"
              >
                Change Email
              </button>
            </div>
          ) : (
            <form onSubmit={handleSaveEmail} className="mt-2.5 space-y-2.5">
              <div className="flex flex-col gap-2 sm:flex-row">
                <input
                  type="email"
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  className="flex-1 rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm text-[#0F2942] focus:border-[#2563EB] focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  placeholder="Enter new email address"
                />
                <div className="flex gap-2">
                  <button
                    type="submit"
                    className="rounded-lg bg-[#2563EB] px-4 py-2 text-sm font-semibold text-white hover:bg-[#1D4ED8]"
                  >
                    Save
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingEmail(false)}
                    className="rounded-lg border border-[#E2E8F0] px-4 py-2 text-sm font-semibold text-[#475569] hover:bg-[#F8FAFC] dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                  >
                    Cancel
                  </button>
                </div>
              </div>
              {emailError && (
                <p className="text-xs text-rose-600 dark:text-rose-400">
                  {emailError}
                </p>
              )}
            </form>
          )}
        </div>

        {/* Mobile Number */}
        <div className="pt-5">
          <div className="text-sm font-bold text-[#0F2942] dark:text-white">
            Mobile number
          </div>
          {!editingPhone ? (
            <div className="mt-1.5 flex flex-wrap items-center gap-3">
              <span className="text-sm text-[#475569] dark:text-slate-300">
                {settings.account.phone}
              </span>
              <button
                type="button"
                onClick={() => {
                  setNewPhone(settings.account.phone);
                  setEditingPhone(true);
                }}
                aria-label="Edit mobile number"
                className="rounded-md p-1 text-[#2563EB] hover:bg-[#EFF6FF] dark:text-blue-400 dark:hover:bg-slate-800"
              >
                <Pencil className="h-3.5 w-3.5" />
              </button>
              {settings.account.phoneVerified ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Verified
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setOtpCode("");
                    setOtpError(null);
                    setVerifyModalOpen(true);
                  }}
                  className="text-sm font-semibold text-[#2563EB] hover:underline dark:text-blue-400"
                >
                  Verify
                </button>
              )}
            </div>
          ) : (
            <form
              onSubmit={handleSavePhone}
              className="mt-2.5 flex flex-col gap-2 sm:flex-row"
            >
              <input
                type="tel"
                value={newPhone}
                onChange={(e) => setNewPhone(e.target.value)}
                className="flex-1 rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm text-[#0F2942] focus:border-[#2563EB] focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                placeholder="Enter mobile number"
              />
              <div className="flex gap-2">
                <button
                  type="submit"
                  className="rounded-lg bg-[#2563EB] px-4 py-2 text-sm font-semibold text-white hover:bg-[#1D4ED8]"
                >
                  Save
                </button>
                <button
                  type="button"
                  onClick={() => setEditingPhone(false)}
                  className="rounded-lg border border-[#E2E8F0] px-4 py-2 text-sm font-semibold text-[#475569] hover:bg-[#F8FAFC] dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}
        </div>

        {/* Password */}
        <div className="pt-5">
          <div className="text-sm font-bold text-[#0F2942] dark:text-white">
            Password
          </div>
          <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs text-[#64748B] dark:text-slate-400">
              Last changed on {settings.account.lastPasswordChanged}
            </span>
            <button
              type="button"
              onClick={() => {
                setPwError(null);
                setPasswordModalOpen(true);
              }}
              className="text-sm font-semibold text-[#2563EB] hover:underline dark:text-blue-400"
            >
              Change Password
            </button>
          </div>
        </div>
      </div>

      {/* Verify Phone OTP Modal */}
      <Modal
        open={verifyModalOpen}
        onClose={() => setVerifyModalOpen(false)}
        maxWidth="max-w-[420px]"
      >
        <div className="flex items-center gap-2.5">
          <Smartphone className="h-5 w-5 text-[#2563EB]" />
          <h3 className="text-lg font-bold text-[#0F2942] dark:text-white">
            Verify mobile number
          </h3>
        </div>
        <p className="mt-2 text-xs text-[#64748B] dark:text-slate-400">
          Enter the 6-digit OTP sent to{" "}
          <strong className="text-[#0F2942] dark:text-slate-200">
            {settings.account.phone}
          </strong>
          . (Demo code: <code>123456</code>)
        </p>
        <form onSubmit={handleVerifyOtp} className="mt-4 space-y-3">
          <div className="flex gap-2">
            <input
              type="text"
              maxLength={6}
              value={otpCode}
              onChange={(e) => setOtpCode(e.target.value)}
              placeholder="Enter 6-digit OTP"
              className="flex-1 rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm tracking-widest text-[#0F2942] focus:border-[#2563EB] focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
            <button
              type="button"
              onClick={() => setOtpCode("123456")}
              className="rounded-lg border border-[#E2E8F0] px-3 py-2 text-xs font-semibold text-[#2563EB] hover:bg-[#EFF6FF] dark:border-slate-700 dark:text-blue-400 dark:hover:bg-slate-800"
            >
              Auto-fill
            </button>
          </div>
          {otpError && (
            <p className="text-xs text-rose-600 dark:text-rose-400">
              {otpError}
            </p>
          )}
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setVerifyModalOpen(false)}
              className="rounded-lg border border-[#E2E8F0] px-4 py-2 text-sm font-semibold text-[#475569] dark:border-slate-700 dark:text-slate-300"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-[#2563EB] px-4 py-2 text-sm font-semibold text-white hover:bg-[#1D4ED8]"
            >
              Verify OTP
            </button>
          </div>
        </form>
      </Modal>

      {/* Change Password Modal */}
      <Modal
        open={passwordModalOpen}
        onClose={() => setPasswordModalOpen(false)}
        maxWidth="max-w-[440px]"
      >
        <div className="flex items-center gap-2.5">
          <KeyRound className="h-5 w-5 text-[#2563EB]" />
          <h3 className="text-lg font-bold text-[#0F2942] dark:text-white">
            Change Password
          </h3>
        </div>
        <form onSubmit={handleChangePassword} className="mt-4 space-y-3">
          <div>
            <label className="text-xs font-semibold text-[#475569] dark:text-slate-300">
              Current password
            </label>
            <input
              type={showPw ? "text" : "password"}
              value={currentPw}
              onChange={(e) => setCurrentPw(e.target.value)}
              className="mt-1 w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm text-[#0F2942] focus:border-[#2563EB] focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-[#475569] dark:text-slate-300">
              New password
            </label>
            <div className="relative mt-1">
              <input
                type={showPw ? "text" : "password"}
                value={nextPw}
                onChange={(e) => setNextPw(e.target.value)}
                className="w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 pr-10 text-sm text-[#0F2942] focus:border-[#2563EB] focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
              <button
                type="button"
                onClick={() => setShowPw((v) => !v)}
                className="absolute right-2.5 top-2.5 text-[#64748B]"
                aria-label="Toggle password visibility"
              >
                {showPw ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>
          <div>
            <label className="text-xs font-semibold text-[#475569] dark:text-slate-300">
              Confirm new password
            </label>
            <input
              type={showPw ? "text" : "password"}
              value={confirmPw}
              onChange={(e) => setConfirmPw(e.target.value)}
              className="mt-1 w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm text-[#0F2942] focus:border-[#2563EB] focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
          </div>
          {pwError && (
            <p className="text-xs text-rose-600 dark:text-rose-400">
              {pwError}
            </p>
          )}
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setPasswordModalOpen(false)}
              className="rounded-lg border border-[#E2E8F0] px-4 py-2 text-sm font-semibold text-[#475569] dark:border-slate-700 dark:text-slate-300"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-[#2563EB] px-4 py-2 text-sm font-semibold text-white hover:bg-[#1D4ED8]"
            >
              Update password
            </button>
          </div>
        </form>
      </Modal>
    </SettingsCard>
  );
}

export function SecuritySection({
  settings,
  onUpdate,
  onNotify,
}: {
  settings: CandidateSettings;
  onUpdate: (patch: Partial<CandidateSettings>) => void;
  onNotify: (msg: string) => void;
}) {
  const [recoveryInput, setRecoveryInput] = useState(
    settings.security.recoveryEmail
  );
  const [editingRecovery, setEditingRecovery] = useState(false);

  const checksPassed = [
    true, // Strong password
    settings.security.loginAlerts,
    settings.security.twoFactorEnabled,
    settings.account.phoneVerified,
  ].filter(Boolean).length;

  return (
    <div className="space-y-5">
      <SettingsCard>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <h2 className="text-xl font-bold text-[#0F2942] dark:text-white">
              Security settings
            </h2>
            <span className="rounded-md bg-[#2563EB] px-2 py-0.5 text-[11px] font-bold text-white">
              New
            </span>
          </div>
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
              checksPassed >= 3
                ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300"
                : "bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300"
            }`}
          >
            {checksPassed >= 3 ? (
              <ShieldCheck className="h-3.5 w-3.5" />
            ) : (
              <ShieldAlert className="h-3.5 w-3.5" />
            )}
            {checksPassed}/4 protections active
          </span>
        </div>
        <p className="mt-1 text-sm text-[#64748B] dark:text-slate-400">
          Protect your candidate account with two-factor authentication and
          real-time sign-in alerts.
        </p>

        <div className="mt-6 divide-y divide-[#E2E8F0] dark:divide-slate-800">
          {/* Two-factor authentication */}
          <div className="pb-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 text-sm font-bold text-[#0F2942] dark:text-white">
                  <Lock className="h-4 w-4 text-[#0D7A6F]" />
                  Two-factor authentication (2FA)
                </div>
                <p className="mt-1 text-xs text-[#64748B] dark:text-slate-400">
                  Add an extra verification step when signing in from an
                  unrecognized browser or device.
                </p>
              </div>
              <ToggleSwitch
                checked={settings.security.twoFactorEnabled}
                ariaLabel="Two-factor authentication"
                onChange={(next) => {
                  onUpdate({
                    security: { ...settings.security, twoFactorEnabled: next },
                  });
                  onNotify(
                    `Two-factor authentication ${next ? "enabled" : "disabled"}`
                  );
                }}
              />
            </div>

            {settings.security.twoFactorEnabled && (
              <div className="mt-4 flex flex-wrap gap-2">
                {(
                  [
                    { id: "authenticator", label: "Authenticator App (TOTP)" },
                    { id: "sms", label: "SMS Verification Code" },
                  ] as const
                ).map((method) => {
                  const active = settings.security.twoFactorMethod === method.id;
                  return (
                    <button
                      key={method.id}
                      type="button"
                      onClick={() => {
                        onUpdate({
                          security: {
                            ...settings.security,
                            twoFactorMethod: method.id,
                          },
                        });
                        onNotify(`2FA method set to ${method.label}`);
                      }}
                      className={`rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors ${
                        active
                          ? "border-[#2563EB] bg-[#EFF6FF] text-[#1D4ED8] dark:border-blue-500 dark:bg-blue-950/60 dark:text-blue-300"
                          : "border-[#E2E8F0] bg-[#F8FAFC] text-[#475569] hover:bg-white dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                      }`}
                    >
                      {method.label}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Login Alerts */}
          <div className="flex items-start justify-between gap-4 py-5">
            <div>
              <div className="text-sm font-bold text-[#0F2942] dark:text-white">
                Unrecognized sign-in alerts
              </div>
              <p className="mt-1 text-xs text-[#64748B] dark:text-slate-400">
                Receive an immediate email notification whenever a new device or
                location signs into your account.
              </p>
            </div>
            <ToggleSwitch
              checked={settings.security.loginAlerts}
              ariaLabel="Unrecognized sign-in alerts"
              onChange={(next) => {
                onUpdate({
                  security: { ...settings.security, loginAlerts: next },
                });
                onNotify(`Sign-in alerts ${next ? "enabled" : "disabled"}`);
              }}
            />
          </div>

          {/* Recovery Email */}
          <div className="pt-5">
            <div className="text-sm font-bold text-[#0F2942] dark:text-white">
              Recovery email
            </div>
            {!editingRecovery ? (
              <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2">
                <span className="text-sm text-[#475569] dark:text-slate-300">
                  {settings.security.recoveryEmail}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setRecoveryInput(settings.security.recoveryEmail);
                    setEditingRecovery(true);
                  }}
                  className="text-sm font-semibold text-[#2563EB] hover:underline dark:text-blue-400"
                >
                  Update recovery email
                </button>
              </div>
            ) : (
              <div className="mt-2.5 flex flex-col gap-2 sm:flex-row">
                <input
                  type="email"
                  value={recoveryInput}
                  onChange={(e) => setRecoveryInput(e.target.value)}
                  className="flex-1 rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm text-[#0F2942] focus:border-[#2563EB] focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onUpdate({
                        security: {
                          ...settings.security,
                          recoveryEmail: recoveryInput.trim(),
                        },
                      });
                      setEditingRecovery(false);
                      onNotify("Recovery email updated");
                    }}
                    className="rounded-lg bg-[#2563EB] px-4 py-2 text-sm font-semibold text-white hover:bg-[#1D4ED8]"
                  >
                    Save
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingRecovery(false)}
                    className="rounded-lg border border-[#E2E8F0] px-4 py-2 text-sm font-semibold text-[#475569] dark:border-slate-700 dark:text-slate-300"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </SettingsCard>
    </div>
  );
}
