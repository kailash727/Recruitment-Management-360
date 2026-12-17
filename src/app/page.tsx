import Link from "next/link";
import { ArrowRight, Briefcase, User } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#F8FAFC] p-6">
      <div className="w-full max-w-[760px] rounded-2xl border border-[#E2E8F0] bg-white p-8 shadow-sm">
        <BrandLogo />
        <h1 className="mt-6 text-[28px] font-bold tracking-tight text-[#0F2942]">
          Select workspace
        </h1>
        <p className="mt-1 text-sm text-[#64748B]">
          Access the HR Recruiter workspace or Candidate workspace.
        </p>

        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Link
            href="/hr"
            className="group rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-6 transition-colors hover:border-[#0D7A6F] hover:bg-[#E6F4F1]/40"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#0D7A6F] text-white">
              <Briefcase className="h-5 w-5" />
            </div>
            <h2 className="mt-4 text-lg font-bold text-[#0F2942]">
              HR Workspace
            </h2>
            <p className="mt-1 text-xs text-[#64748B]">
              Overview, Jobs, Candidates, Interviews, Offers, Analytics &amp; AI
              assistant
            </p>
            <div className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#0D7A6F]">
              Open HR workspace <ArrowRight className="h-3.5 w-3.5" />
            </div>
          </Link>

          <Link
            href="/candidate"
            className="group rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-6 transition-colors hover:border-[#0D7A6F] hover:bg-[#E6F4F1]/40"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#0F2942] text-white">
              <User className="h-5 w-5" />
            </div>
            <h2 className="mt-4 text-lg font-bold text-[#0F2942]">
              Candidate Workspace
            </h2>
            <p className="mt-1 text-xs text-[#64748B]">
              Dashboard, Browse jobs, My applications &amp; My profile
            </p>
            <div className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#0D7A6F]">
              Open Candidate workspace <ArrowRight className="h-3.5 w-3.5" />
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
}
