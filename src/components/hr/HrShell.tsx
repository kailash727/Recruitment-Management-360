"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowLeftRight,
  Briefcase,
  Building2,
  Calendar,
  Check,
  ChevronDown,
  Copy,
  FileText,
  Globe,
  HelpCircle,
  LayoutGrid,
  LineChart,
  LogOut,
  Mail,
  MapPin,
  Menu,
  Phone,
  Settings,
  ShieldCheck,
  Sparkles,
  UserCheck,
  Users,
  X,
} from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { Modal } from "@/components/Modal";
import { NotificationsPopover } from "@/components/NotificationsPopover";

const NAV_ITEMS = [
  { label: "Overview", href: "/hr", icon: LayoutGrid },
  { label: "Jobs", href: "/hr/jobs", icon: Briefcase, badge: "24" },
  { label: "Candidates", href: "/hr/candidates", icon: Users, badge: "1,284" },
  { label: "Interviews", href: "/hr/interviews", icon: Calendar, badge: "18" },
  { label: "Offers", href: "/hr/offers", icon: FileText, badge: "8" },
  { label: "Analytics", href: "/hr/analytics", icon: LineChart },
  { label: "AI assistant", href: "/hr/ai-assistant", icon: Sparkles },
];

type RecruiterAvailability = "Available" | "In Interviews" | "Focus / DND";

interface HrProfileInfo {
  name: string;
  role: string;
  department: string;
  employeeId: string;
  email: string;
  phone: string;
  companyName: string;
  companyEmail: string;
  companyWebsite: string;
  officeLocation: string;
  bookingLink: string;
  signature: string;
  availability: RecruiterAvailability;
  instantAlerts: boolean;
  autoSyncCalendar: boolean;
}

const HR_PROFILE_STORAGE_KEY = "rm360_hr_profile_v1";

const DEFAULT_HR_PROFILE: HrProfileInfo = {
  name: "Alex Morgan",
  role: "HR manager",
  department: "Talent Acquisition & People Ops",
  employeeId: "EMP-HR-0142",
  email: "alex.morgan@acmetalent.com",
  phone: "+1 (415) 555-0194",
  companyName: "Acme Talent",
  companyEmail: "careers@acmetalent.com",
  companyWebsite: "https://acmetalent.example",
  officeLocation: "Bengaluru, India · San Francisco, US",
  bookingLink: "https://cal.acmetalent.example/alex-morgan",
  signature: "Best regards,\nAlex Morgan · HR Manager, Acme Talent",
  availability: "Available",
  instantAlerts: true,
  autoSyncCalendar: true,
};

const AVAILABILITY_DOT: Record<RecruiterAvailability, string> = {
  Available: "bg-[#10B981]",
  "In Interviews": "bg-[#F59E0B]",
  "Focus / DND": "bg-[#EF4444]",
};

export function HrShell({
  children,
}: {
  children: React.ReactNode;
  searchValue?: string;
  onSearchChange?: (val: string) => void;
}) {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [messagesOpen, setMessagesOpen] = useState(false);
  const [profileDrawerOpen, setProfileDrawerOpen] = useState(false);
  const [editProfileOpen, setEditProfileOpen] = useState(false);
  const [hrHelpOpen, setHrHelpOpen] = useState(false);

  // HR Recruiter & Company Profile State
  const [hrProfile, setHrProfile] = useState<HrProfileInfo>(DEFAULT_HR_PROFILE);
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [profileSavedToast, setProfileSavedToast] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(HR_PROFILE_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<HrProfileInfo>;
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setHrProfile((prev) => ({ ...prev, ...parsed }));
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  const updateHrProfile = (patch: Partial<HrProfileInfo>) => {
    setHrProfile((prev) => {
      const next = { ...prev, ...patch };
      try {
        localStorage.setItem(HR_PROFILE_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  };

  const handleCopy = (label: string, value: string) => {
    navigator.clipboard?.writeText(value).catch(() => {});
    setCopiedField(label);
    setTimeout(() => setCopiedField(null), 1600);
  };

  const initials = hrProfile.name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");

  const isActive = (href: string) => {
    if (href === "/hr") return pathname === "/hr";
    return pathname.startsWith(href);
  };

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-white px-3 py-4">
      <div>
        <div className="mb-6 px-2">
          <Link href="/hr" onClick={() => setMobileMenuOpen(false)}>
            <BrandLogo />
          </Link>
        </div>

        <nav className="space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className={`flex items-center justify-between rounded-lg px-3 py-2 text-[13.5px] font-medium transition-colors ${
                  active
                    ? "bg-[#E6F4F1] text-[#0D7A6F]"
                    : "text-[#475569] hover:bg-[#F8FAFC] hover:text-[#0F2942]"
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon
                    className={`h-4 w-4 ${
                      active ? "text-[#0D7A6F]" : "text-[#64748B]"
                    }`}
                  />
                  {item.label}
                </span>
                {item.badge && (
                  <span
                    className={`text-xs font-medium ${
                      active ? "text-[#0D7A6F]" : "text-[#64748B]"
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="space-y-1 pt-4">
        <Link
          href="/hr/settings"
          onClick={() => setMobileMenuOpen(false)}
          className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-[13.5px] font-medium transition-colors ${
            pathname.startsWith("/hr/settings")
              ? "bg-[#E6F4F1] text-[#0D7A6F]"
              : "text-[#475569] hover:bg-[#F8FAFC] hover:text-[#0F2942]"
          }`}
        >
          <Settings className="h-4 w-4 text-[#64748B]" />
          Settings
        </Link>
        <Link
          href="/hr/help"
          onClick={() => setMobileMenuOpen(false)}
          className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-[13.5px] font-medium transition-colors ${
            pathname.startsWith("/hr/help")
              ? "bg-[#E6F4F1] text-[#0D7A6F]"
              : "text-[#475569] hover:bg-[#F8FAFC] hover:text-[#0F2942]"
          }`}
        >
          <HelpCircle className="h-4 w-4 text-[#64748B]" />
          Help &amp; resources
        </Link>

        <div className="mt-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3">
          <div className="text-[13px] font-semibold text-[#0F2942]">
            {hrProfile.companyName}
          </div>
          <div className="text-[11.5px] text-[#64748B]">
            Professional workspace
          </div>
          <div className="mt-2 flex items-center gap-1.5 text-[11px] font-medium text-[#0D7A6F]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#10B981]" />
            All systems operational
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#F8FAFC]">
      <aside className="hidden w-[228px] shrink-0 border-r border-[#E2E8F0] bg-white lg:block">
        <div className="sticky top-0 h-screen">{sidebarContent}</div>
      </aside>

      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-[#0F2942]/30"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative z-10 w-[240px] border-r border-[#E2E8F0] bg-white">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              className="absolute right-3 top-4 rounded-lg p-1 text-[#64748B] hover:bg-[#F1F5F9]"
              aria-label="Close navigation"
            >
              <X className="h-5 w-5" />
            </button>
            {sidebarContent}
          </div>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 border-b border-[#E2E8F0] bg-white px-4 sm:px-8">
          <div className="flex h-16 items-center justify-between gap-3">
            <div className="flex flex-1 items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                className="rounded-lg p-2 text-[#475569] hover:bg-[#F1F5F9] lg:hidden"
                aria-label="Open navigation"
              >
                <Menu className="h-5 w-5" />
              </button>
            </div>

            <div className="flex items-center gap-3 sm:gap-4">
              <span className="hidden text-[11px] font-semibold tracking-wider text-[#64748B] uppercase sm:inline">
                RECRUITER WORKSPACE
              </span>
              <button
                type="button"
                onClick={() => setMessagesOpen(true)}
                className="relative inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] px-2.5 py-2 text-[13px] font-medium text-[#475569] transition-colors hover:bg-[#F8FAFC] hover:text-[#0F2942]"
                aria-label="Messages"
              >
                <Mail className="h-4 w-4" />
                <span className="hidden md:inline">Messages</span>
                <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-[#0D7A6F] px-1 text-[10px] font-bold text-white">
                  2
                </span>
              </button>
              <NotificationsPopover variant="hr" />
              <button
                type="button"
                onClick={() => setProfileDrawerOpen(true)}
                aria-label="Open HR profile menu"
                className="flex items-center gap-2.5 rounded-xl border border-transparent px-2 py-1.5 text-left transition-colors hover:border-[#E2E8F0] hover:bg-[#F8FAFC]"
              >
                <div className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#0F2942] text-xs font-bold text-white">
                  {initials || "AM"}
                  <span
                    className={`absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full ring-2 ring-white ${AVAILABILITY_DOT[hrProfile.availability]}`}
                  />
                </div>
                <div className="hidden text-right leading-tight sm:block">
                  <div className="text-[13px] font-semibold text-[#0F2942]">
                    {hrProfile.name}
                  </div>
                  <div className="text-[11.5px] text-[#64748B]">
                    {hrProfile.role}
                  </div>
                </div>
                <ChevronDown className="hidden h-3.5 w-3.5 text-[#64748B] sm:inline" />
              </button>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1212px] flex-1 px-4 py-6 sm:px-8">
          {children}
        </main>
      </div>

      {/* HR Messages Modal */}
      <Modal
        open={messagesOpen}
        onClose={() => setMessagesOpen(false)}
        maxWidth="max-w-[520px]"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-[#0F2942]">Messages</h2>
          <button
            type="button"
            onClick={() => setMessagesOpen(false)}
            className="rounded-lg border border-[#E2E8F0] px-3 py-1 text-xs font-medium text-[#0F2942] hover:bg-[#F8FAFC]"
          >
            Close
          </button>
        </div>
        <div className="mt-4 space-y-3">
          {[
            {
              sender: "Olivia Bennett",
              role: "Senior Product Designer",
              msg: "Thank you for the interview invitation! Looking forward to Wednesday.",
              time: "18m ago",
            },
            {
              sender: "Sophia Chen",
              role: "Product Manager",
              msg: "I have uploaded my updated portfolio deck ahead of Tuesday's review.",
              time: "2h ago",
            },
          ].map((m) => (
            <div
              key={m.sender}
              className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5"
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold text-[#0F2942]">
                  {m.sender}
                </span>
                <span className="text-[11px] text-[#64748B]">{m.time}</span>
              </div>
              <div className="text-xs text-[#0D7A6F]">{m.role}</div>
              <p className="mt-1.5 text-xs text-[#475569]">{m.msg}</p>
            </div>
          ))}
        </div>
      </Modal>

      {/* HR Profile Slide-Over Drawer */}
      {profileDrawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div
            className="fixed inset-0 bg-[#0F2942]/30 backdrop-blur-[1px]"
            onClick={() => setProfileDrawerOpen(false)}
          />
          <div className="relative z-10 flex h-full w-full max-w-[390px] flex-col overflow-y-auto bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold tracking-wider text-[#64748B] uppercase">
                Recruiter Profile
              </span>
              <button
                type="button"
                onClick={() => setProfileDrawerOpen(false)}
                aria-label="Close profile menu"
                className="rounded-lg p-1.5 text-[#64748B] hover:bg-[#F1F5F9]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Identity Summary */}
            <div className="mt-3 flex items-start gap-3.5 border-b border-[#E2E8F0] pb-4">
              <div className="relative flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#0F2942] text-base font-bold text-white">
                {initials || "AM"}
                <span
                  className={`absolute bottom-0 right-0 h-3.5 w-3.5 rounded-full ring-2 ring-white ${AVAILABILITY_DOT[hrProfile.availability]}`}
                />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <h2 className="truncate text-lg font-bold text-[#0F2942]">
                    {hrProfile.name}
                  </h2>
                  <span className="rounded-md bg-[#F1F5F9] px-1.5 py-0.5 text-[10px] font-semibold text-[#475569]">
                    {hrProfile.employeeId}
                  </span>
                </div>
                <div className="text-xs font-medium text-[#0D7A6F]">
                  {hrProfile.role} · {hrProfile.department}
                </div>
                <div className="mt-1 flex items-center gap-1.5 text-xs text-[#64748B]">
                  <Mail className="h-3 w-3 shrink-0" />
                  <span className="truncate">{hrProfile.email}</span>
                  <button
                    type="button"
                    onClick={() => handleCopy("email", hrProfile.email)}
                    title="Copy email"
                    className="shrink-0 text-[#94A3B8] hover:text-[#0F2942]"
                  >
                    {copiedField === "email" ? (
                      <Check className="h-3 w-3 text-[#0D7A6F]" />
                    ) : (
                      <Copy className="h-3 w-3" />
                    )}
                  </button>
                </div>
                <div className="mt-0.5 flex items-center gap-1.5 text-xs text-[#64748B]">
                  <Phone className="h-3 w-3 shrink-0" />
                  <span>{hrProfile.phone}</span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setProfileSavedToast(false);
                    setEditProfileOpen(true);
                  }}
                  className="mt-2.5 text-xs font-semibold text-[#2563EB] hover:underline"
                >
                  Edit profile &amp; company info
                </button>
              </div>
            </div>

            {/* Company & Workspace Details */}
            <div className="mt-4 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-xs font-bold text-[#0F2942]">
                  <Building2 className="h-3.5 w-3.5 text-[#0D7A6F]" />
                  {hrProfile.companyName}
                </div>
                <span className="rounded-full bg-[#E6F4F1] px-2 py-0.5 text-[10px] font-semibold text-[#0D7A6F]">
                  Professional
                </span>
              </div>
              <div className="mt-2.5 space-y-1.5 text-[11.5px] text-[#475569]">
                <div className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-1.5 truncate">
                    <Mail className="h-3 w-3 shrink-0 text-[#64748B]" />
                    <span className="truncate">Company Email: {hrProfile.companyEmail}</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopy("companyEmail", hrProfile.companyEmail)}
                    title="Copy company email"
                    className="shrink-0 text-[#94A3B8] hover:text-[#0F2942]"
                  >
                    {copiedField === "companyEmail" ? (
                      <Check className="h-3 w-3 text-[#0D7A6F]" />
                    ) : (
                      <Copy className="h-3 w-3" />
                    )}
                  </button>
                </div>
                <div className="flex items-center gap-1.5 truncate">
                  <Globe className="h-3 w-3 shrink-0 text-[#64748B]" />
                  <span className="truncate">{hrProfile.companyWebsite}</span>
                </div>
                <div className="flex items-center gap-1.5 truncate">
                  <MapPin className="h-3 w-3 shrink-0 text-[#64748B]" />
                  <span className="truncate">{hrProfile.officeLocation}</span>
                </div>
                <div className="flex items-center justify-between gap-2 border-t border-[#E2E8F0] pt-1.5">
                  <span className="flex items-center gap-1.5 truncate text-[#2563EB]">
                    <Calendar className="h-3 w-3 shrink-0" />
                    <span className="truncate">Booking Link</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopy("bookingLink", hrProfile.bookingLink)}
                    className="inline-flex items-center gap-1 font-semibold text-[#2563EB] hover:underline"
                  >
                    {copiedField === "bookingLink" ? (
                      <>
                        <Check className="h-3 w-3 text-[#0D7A6F]" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="h-3 w-3" />
                        Copy link
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>

            {/* Availability Status Selector */}
            <div className="mt-4">
              <div className="text-xs font-bold text-[#0F2942]">
                Availability Status
              </div>
              <div className="mt-2 grid grid-cols-3 gap-1.5">
                {(
                  ["Available", "In Interviews", "Focus / DND"] as const
                ).map((status) => {
                  const active = hrProfile.availability === status;
                  return (
                    <button
                      key={status}
                      type="button"
                      onClick={() => updateHrProfile({ availability: status })}
                      className={`flex items-center justify-center gap-1.5 rounded-lg border px-2 py-1.5 text-[11px] font-semibold transition-colors ${
                        active
                          ? "border-[#0D7A6F] bg-[#E6F4F1] text-[#0D7A6F]"
                          : "border-[#E2E8F0] bg-white text-[#475569] hover:bg-[#F8FAFC]"
                      }`}
                    >
                      <span
                        className={`h-2 w-2 rounded-full ${AVAILABILITY_DOT[status]}`}
                      />
                      <span className="truncate">{status}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Today's Recruiting Snapshot */}
            <div className="mt-5">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold tracking-wider text-[#64748B] uppercase">
                  Today&apos;s Recruiting Snapshot
                </h3>
                <span className="text-[11px] text-[#0D7A6F] font-semibold">
                  Live
                </span>
              </div>
              <div className="mt-2.5 grid grid-cols-2 gap-2.5">
                <Link
                  href="/hr/interviews"
                  onClick={() => setProfileDrawerOpen(false)}
                  className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3 transition-colors hover:border-[#0D7A6F]"
                >
                  <div className="text-lg font-bold text-[#0F2942]">6</div>
                  <div className="text-[11.5px] text-[#64748B]">
                    Today&apos;s interviews
                  </div>
                </Link>
                <Link
                  href="/hr/offers"
                  onClick={() => setProfileDrawerOpen(false)}
                  className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3 transition-colors hover:border-[#0D7A6F]"
                >
                  <div className="text-lg font-bold text-[#B45309]">3</div>
                  <div className="text-[11.5px] text-[#64748B]">
                    Offer approvals
                  </div>
                </Link>
                <Link
                  href="/hr/jobs"
                  onClick={() => setProfileDrawerOpen(false)}
                  className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3 transition-colors hover:border-[#0D7A6F]"
                >
                  <div className="text-lg font-bold text-[#0F2942]">24</div>
                  <div className="text-[11.5px] text-[#64748B]">
                    Active openings
                  </div>
                </Link>
                <Link
                  href="/hr/candidates"
                  onClick={() => setProfileDrawerOpen(false)}
                  className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3 transition-colors hover:border-[#0D7A6F]"
                >
                  <div className="text-lg font-bold text-[#0D7A6F]">18</div>
                  <div className="text-[11.5px] text-[#64748B]">
                    Top AI matches
                  </div>
                </Link>
              </div>
            </div>

            {/* Quick Preferences */}
            <div className="mt-5 space-y-2.5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <div className="text-xs font-semibold text-[#0F2942]">
                    Instant Hiring Alerts
                  </div>
                  <div className="text-[11px] text-[#64748B]">
                    Offers, scorecards &amp; candidate replies
                  </div>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={hrProfile.instantAlerts}
                  onClick={() =>
                    updateHrProfile({ instantAlerts: !hrProfile.instantAlerts })
                  }
                  className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors ${
                    hrProfile.instantAlerts ? "bg-[#0D7A6F]" : "bg-[#CBD5E1]"
                  }`}
                >
                  <span
                    className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${
                      hrProfile.instantAlerts ? "translate-x-4.5" : "translate-x-1"
                    }`}
                  />
                </button>
              </div>

              <div className="flex items-center justify-between gap-3 border-t border-[#E2E8F0] pt-2.5">
                <div>
                  <div className="text-xs font-semibold text-[#0F2942]">
                    Auto-Sync Calendar
                  </div>
                  <div className="text-[11px] text-[#64748B]">
                    Share open interview slots with team
                  </div>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={hrProfile.autoSyncCalendar}
                  onClick={() =>
                    updateHrProfile({
                      autoSyncCalendar: !hrProfile.autoSyncCalendar,
                    })
                  }
                  className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors ${
                    hrProfile.autoSyncCalendar ? "bg-[#0D7A6F]" : "bg-[#CBD5E1]"
                  }`}
                >
                  <span
                    className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${
                      hrProfile.autoSyncCalendar ? "translate-x-4.5" : "translate-x-1"
                    }`}
                  />
                </button>
              </div>
            </div>

            {/* Menu Actions */}
            <div className="mt-5 space-y-1 border-t border-[#E2E8F0] pt-4">
              <Link
                href="/hr/settings"
                onClick={() => setProfileDrawerOpen(false)}
                className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-[#334155] transition-colors hover:bg-[#F8FAFC]"
              >
                <Settings className="h-4 w-4 text-[#64748B]" />
                Workspace Settings
              </Link>
              <Link
                href="/hr/analytics"
                onClick={() => setProfileDrawerOpen(false)}
                className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-[#334155] transition-colors hover:bg-[#F8FAFC]"
              >
                <LineChart className="h-4 w-4 text-[#64748B]" />
                Hiring Analytics
              </Link>
              <Link
                href="/hr/ai-assistant"
                onClick={() => setProfileDrawerOpen(false)}
                className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-[#334155] transition-colors hover:bg-[#F8FAFC]"
              >
                <Sparkles className="h-4 w-4 text-[#0D7A6F]" />
                AI Assistant Chatbot
              </Link>
              <button
                type="button"
                onClick={() => {
                  setProfileDrawerOpen(false);
                  setHrHelpOpen(true);
                }}
                className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left text-sm font-medium text-[#334155] transition-colors hover:bg-[#F8FAFC]"
              >
                <HelpCircle className="h-4 w-4 text-[#64748B]" />
                Team Guide &amp; FAQs
              </button>
              <Link
                href="/candidate"
                onClick={() => setProfileDrawerOpen(false)}
                className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-[#2563EB] transition-colors hover:bg-[#EFF6FF]"
              >
                <ArrowLeftRight className="h-4 w-4" />
                Switch to Candidate Portal
              </Link>
            </div>

            {/* Logout */}
            <div className="mt-auto border-t border-[#E2E8F0] pt-4">
              <Link
                href="/"
                onClick={() => setProfileDrawerOpen(false)}
                className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-[#DC2626] transition-colors hover:bg-[#FEF2F2]"
              >
                <LogOut className="h-4 w-4" />
                Log out
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Edit Recruiter & Company Profile Modal */}
      <Modal
        open={editProfileOpen}
        onClose={() => setEditProfileOpen(false)}
        maxWidth="max-w-[580px]"
      >
        <div className="max-h-[82vh] overflow-y-auto pr-1">
          <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3">
            <h2 className="text-lg font-bold text-[#0F2942]">
              Edit Recruiter &amp; Company Profile
            </h2>
            <button
              type="button"
              onClick={() => setEditProfileOpen(false)}
              className="rounded-lg p-1 text-[#64748B] hover:bg-[#F1F5F9]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-4 space-y-4">
            <div className="text-xs font-bold tracking-wider text-[#64748B] uppercase">
              Personal Details
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-[#334155]">
                  Full Name
                </label>
                <input
                  type="text"
                  value={hrProfile.name}
                  onChange={(e) => updateHrProfile({ name: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-xs text-[#0F2942] focus:border-[#0D7A6F] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#334155]">
                  Title / Role
                </label>
                <input
                  type="text"
                  value={hrProfile.role}
                  onChange={(e) => updateHrProfile({ role: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-xs text-[#0F2942] focus:border-[#0D7A6F] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#334155]">
                  Department
                </label>
                <input
                  type="text"
                  value={hrProfile.department}
                  onChange={(e) =>
                    updateHrProfile({ department: e.target.value })
                  }
                  className="mt-1 w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-xs text-[#0F2942] focus:border-[#0D7A6F] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#334155]">
                  Employee ID
                </label>
                <input
                  type="text"
                  value={hrProfile.employeeId}
                  onChange={(e) =>
                    updateHrProfile({ employeeId: e.target.value })
                  }
                  className="mt-1 w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-xs text-[#0F2942] focus:border-[#0D7A6F] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#334155]">
                  Work Email
                </label>
                <input
                  type="email"
                  value={hrProfile.email}
                  onChange={(e) => updateHrProfile({ email: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-xs text-[#0F2942] focus:border-[#0D7A6F] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#334155]">
                  Work Phone
                </label>
                <input
                  type="text"
                  value={hrProfile.phone}
                  onChange={(e) => updateHrProfile({ phone: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-xs text-[#0F2942] focus:border-[#0D7A6F] focus:outline-none"
                />
              </div>
            </div>

            <div className="border-t border-[#E2E8F0] pt-3 text-xs font-bold tracking-wider text-[#64748B] uppercase">
              Company Information
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-[#334155]">
                  Company Name
                </label>
                <input
                  type="text"
                  value={hrProfile.companyName}
                  onChange={(e) =>
                    updateHrProfile({ companyName: e.target.value })
                  }
                  className="mt-1 w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-xs text-[#0F2942] focus:border-[#0D7A6F] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#334155]">
                  Company HR Email
                </label>
                <input
                  type="email"
                  value={hrProfile.companyEmail}
                  onChange={(e) =>
                    updateHrProfile({ companyEmail: e.target.value })
                  }
                  className="mt-1 w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-xs text-[#0F2942] focus:border-[#0D7A6F] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#334155]">
                  Company Website
                </label>
                <input
                  type="url"
                  value={hrProfile.companyWebsite}
                  onChange={(e) =>
                    updateHrProfile({ companyWebsite: e.target.value })
                  }
                  className="mt-1 w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-xs text-[#0F2942] focus:border-[#0D7A6F] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#334155]">
                  Office Location
                </label>
                <input
                  type="text"
                  value={hrProfile.officeLocation}
                  onChange={(e) =>
                    updateHrProfile({ officeLocation: e.target.value })
                  }
                  className="mt-1 w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-xs text-[#0F2942] focus:border-[#0D7A6F] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#334155]">
                Calendar Booking Link
              </label>
              <input
                type="url"
                value={hrProfile.bookingLink}
                onChange={(e) =>
                  updateHrProfile({ bookingLink: e.target.value })
                }
                className="mt-1 w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-xs text-[#0F2942] focus:border-[#0D7A6F] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#334155]">
                Email &amp; Offer Signature
              </label>
              <textarea
                rows={2}
                value={hrProfile.signature}
                onChange={(e) =>
                  updateHrProfile({ signature: e.target.value })
                }
                className="mt-1 w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-xs text-[#0F2942] focus:border-[#0D7A6F] focus:outline-none"
              />
            </div>

            {profileSavedToast && (
              <div className="flex items-center gap-1.5 rounded-lg bg-[#ECFDF5] px-3 py-2 text-xs font-medium text-[#0D7A6F]">
                <Check className="h-4 w-4" />
                Recruiter &amp; company profile saved.
              </div>
            )}
          </div>

          <div className="mt-5 flex justify-end gap-2 border-t border-[#E2E8F0] pt-3">
            <button
              type="button"
              onClick={() => setEditProfileOpen(false)}
              className="rounded-lg border border-[#E2E8F0] px-4 py-2 text-xs font-semibold text-[#0F2942] hover:bg-[#F8FAFC]"
            >
              Close
            </button>
            <button
              type="button"
              onClick={() => {
                setProfileSavedToast(true);
                setTimeout(() => setEditProfileOpen(false), 700);
              }}
              className="rounded-lg bg-[#0D7A6F] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0A635A]"
            >
              Save profile
            </button>
          </div>
        </div>
      </Modal>

      {/* HR Team Guide & FAQs Modal */}
      <Modal
        open={hrHelpOpen}
        onClose={() => setHrHelpOpen(false)}
        maxWidth="max-w-[480px]"
      >
        <div className="flex items-center gap-2 text-lg font-bold text-[#0F2942]">
          <ShieldCheck className="h-5 w-5 text-[#0D7A6F]" />
          HR Team Quick Guide
        </div>
        <div className="mt-4 space-y-3 text-xs">
          <div className="rounded-xl bg-[#F8FAFC] p-3.5">
            <div className="flex items-center gap-1.5 font-bold text-[#0F2942]">
              <UserCheck className="h-4 w-4 text-[#0D7A6F]" />
              Scheduling &amp; Logging Interviews
            </div>
            <p className="mt-1 text-[#64748B]">
              Use Interviews → Schedule interview to create In-person, Live
              Video, or Log an Interview scorecards.
            </p>
          </div>
          <div className="rounded-xl bg-[#F8FAFC] p-3.5">
            <div className="flex items-center gap-1.5 font-bold text-[#0F2942]">
              <FileText className="h-4 w-4 text-[#0D7A6F]" />
              AI Offer Letters &amp; Onboarding
            </div>
            <p className="mt-1 text-[#64748B]">
              Generate personalized offers for multiple candidates at once in
              Offers → Create Offer by AI, and track onboarding documents below.
            </p>
          </div>
        </div>
        <div className="mt-5 flex justify-end">
          <button
            type="button"
            onClick={() => setHrHelpOpen(false)}
            className="rounded-lg bg-[#0D7A6F] px-5 py-2 text-xs font-semibold text-white hover:bg-[#0A635A]"
          >
            Got it
          </button>
        </div>
      </Modal>
    </div>
  );
}
