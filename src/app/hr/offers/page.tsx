"use client";

import React, { useState } from "react";
import dynamic from "next/dynamic";
import { ArrowRight, Plus, Sparkles } from "lucide-react";
import { HrShell } from "@/components/hr/HrShell";
import { StatusPill } from "@/components/Badges";
import {
  CreateOfferModal,
  OfferReadyApprovalModal,
  ReviewOfferModal,
} from "@/components/hr/HrModals";
import { OnboardingProgressSection } from "@/components/hr/OnboardingProgressSection";

const CreateOfferAiModal = dynamic(
  () =>
    import("@/components/hr/CreateOfferAiModal").then(
      (m) => m.CreateOfferAiModal
    ),
  { ssr: false }
);
import {
  useCreateHrOffers,
  useHrCandidates,
  useHrOffers,
  useUpdateOfferStatus,
} from "@/hooks/useRecruitmentQueries";
import type { HrOffer } from "@/types/recruitment";

export default function HrOffersPage() {
  const { data: offers = [] } = useHrOffers();
  const { data: candidates = [] } = useHrCandidates();
  const createOffers = useCreateHrOffers();
  const updateOfferStatus = useUpdateOfferStatus();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("Status: All");

  const [reviewOffer, setReviewOffer] = useState<HrOffer | null>(null);
  const [readyApprovalOffer, setReadyApprovalOffer] = useState<HrOffer | null>(
    null
  );
  const [createOfferOpen, setCreateOfferOpen] = useState(false);
  const [aiOfferOpen, setAiOfferOpen] = useState(false);
  const [offerToast, setOfferToast] = useState<string | null>(null);

  const awaitingCount = offers.filter(
    (o) => o.status === "Awaiting approval"
  ).length;
  const sentCount = offers.filter((o) => o.status === "Offer sent").length;
  const negotiationCount = offers.filter(
    (o) => o.status === "In negotiation"
  ).length;

  const filtered = offers.filter((o) => {
    const matchesSearch = `${o.candidateName} ${o.role}`
      .toLowerCase()
      .includes(search.toLowerCase());
    const matchesStatus =
      statusFilter === "Status: All" || o.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <HrShell searchValue={search} onSearchChange={setSearch}>
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-[28px] font-bold tracking-tight text-[#0F2942]">
            Offer management
          </h1>
          <p className="mt-0.5 text-[14px] text-[#64748B]">
            Move from a great match to a great hire.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setAiOfferOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#0D7A6F] bg-white px-4 py-2 text-[13.5px] font-semibold text-[#0D7A6F] hover:bg-[#E6F4F1]/60"
          >
            <Sparkles className="h-4 w-4" />
            Create Offer by AI
          </button>
          <button
            type="button"
            onClick={() => setCreateOfferOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#0D7A6F] px-4 py-2 text-[13.5px] font-semibold text-white hover:bg-[#0A635A]"
          >
            <Plus className="h-4 w-4" />
            Create offer
          </button>
        </div>
      </div>

      {offerToast && (
        <div className="mt-4 flex items-center justify-between rounded-xl border border-[#D1FAE5] bg-[#ECFDF5] px-4 py-2.5 text-xs font-medium text-[#065F46]">
          <span>{offerToast}</span>
          <button
            type="button"
            onClick={() => setOfferToast(null)}
            className="ml-4 font-semibold text-[#0D7A6F] hover:underline"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* KPI Row */}
      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-5">
          <div className="text-[13px] text-[#64748B]">Offers in progress</div>
          <div className="mt-2 text-[28px] font-bold text-[#0F2942]">
            {offers.length}
          </div>
          <div className="mt-2 text-xs text-[#64748B]">
            Across your active roles
          </div>
        </div>
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-5">
          <div className="text-[13px] text-[#64748B]">Awaiting approval</div>
          <div className="mt-2 text-[28px] font-bold text-[#0F2942]">
            {awaitingCount}
          </div>
          <div className="mt-2 text-xs font-medium text-[#B45309]">
            Ready for your review
          </div>
        </div>
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-5">
          <div className="text-[13px] text-[#64748B]">Sent to candidates</div>
          <div className="mt-2 text-[28px] font-bold text-[#0F2942]">
            {sentCount}
          </div>
          <div className="mt-2 text-xs text-[#64748B]">
            Waiting for a response
          </div>
        </div>
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-5">
          <div className="text-[13px] text-[#64748B]">In negotiation</div>
          <div className="mt-2 text-[28px] font-bold text-[#0F2942]">
            {negotiationCount}
          </div>
          <div className="mt-2 text-xs text-[#64748B]">
            Keep the conversation moving
          </div>
        </div>
      </div>

      {/* Amber Banner */}
      <div className="mt-4 flex flex-col justify-between gap-3 rounded-xl border border-[#FDE68A] bg-[#FEF9E7] px-5 py-3.5 sm:flex-row sm:items-center">
        <div className="text-[13.5px] text-[#92400E]">
          <span className="font-bold">Review pending offer approvals</span>{" "}
          &nbsp;Review compensation and start dates before sending to
          candidates.
        </div>
        <button
          type="button"
          onClick={() => setReviewOffer(offers[0] ?? null)}
          className="inline-flex items-center gap-1 self-start rounded-lg border border-[#E2E8F0] bg-white px-4 py-1.5 text-xs font-semibold text-[#0F2942] hover:bg-[#F8FAFC] sm:self-auto"
        >
          Review approvals <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* All Offers Table */}
      <div className="mt-6 rounded-xl border border-[#E2E8F0] bg-white">
        <div className="flex flex-col justify-between gap-3 p-5 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-base font-bold text-[#0F2942]">All offers</h2>
            <p className="mt-0.5 text-xs text-[#64748B]">
              {offers.length} offers in progress · Sample compensation data
            </p>
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="self-start rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-xs font-medium text-[#0F2942] focus:outline-none sm:self-auto"
          >
            <option value="Status: All">Status: All</option>
            <option value="Awaiting approval">Awaiting approval</option>
            <option value="Offer sent">Offer sent</option>
            <option value="In negotiation">In negotiation</option>
            <option value="Draft">Draft</option>
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-y border-[#E2E8F0] bg-[#F8FAFC] text-[11px] font-semibold tracking-wider text-[#64748B] uppercase">
                <th className="px-5 py-3">Candidate / Role</th>
                <th className="px-4 py-3">Annual salary</th>
                <th className="px-4 py-3">Start date</th>
                <th className="px-4 py-3">Last updated</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {filtered.map((offer) => (
                <tr key={offer.id} className="hover:bg-[#F8FAFC]/70">
                  <td className="px-5 py-4">
                    <div className="text-sm font-bold text-[#0F2942]">
                      {offer.candidateName}
                    </div>
                    <div className="text-xs text-[#64748B]">{offer.role}</div>
                  </td>
                  <td className="px-4 py-4">
                    <div className="text-sm font-bold text-[#0F2942]">
                      {offer.annualSalary}
                    </div>
                    <div className="text-xs text-[#64748B]">USD / year</div>
                  </td>
                  <td className="px-4 py-4 text-xs text-[#64748B]">
                    {offer.startDate}
                  </td>
                  <td className="px-4 py-4 text-xs text-[#64748B]">
                    {offer.lastUpdated}
                  </td>
                  <td className="px-4 py-4">
                    <StatusPill label={offer.status} />
                  </td>
                  <td className="px-5 py-4 text-right">
                    <button
                      type="button"
                      onClick={() => setReviewOffer(offer)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#0D7A6F] hover:underline"
                    >
                      Review offer <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex items-center justify-between border-t border-[#E2E8F0] px-5 py-3.5 text-xs text-[#64748B]">
          <span>Showing all {filtered.length} offers in progress</span>
          <span>Compensation shown in USD</span>
        </div>
      </div>

      {/* Onboarding Progress Section (Image 1) */}
      <OnboardingProgressSection />

      <ReviewOfferModal
        offer={reviewOffer}
        open={Boolean(reviewOffer)}
        onClose={() => setReviewOffer(null)}
        onApprove={(o) => {
          setReviewOffer(null);
          setReadyApprovalOffer(o);
        }}
      />
      <OfferReadyApprovalModal
        offer={readyApprovalOffer}
        open={Boolean(readyApprovalOffer)}
        onClose={() => setReadyApprovalOffer(null)}
        onSendOffer={(o) => {
          updateOfferStatus.mutate({ id: o.id, status: "Offer sent" });
          setReadyApprovalOffer(null);
          setOfferToast(`Offer approved and sent to ${o.candidateName}.`);
        }}
      />
      <CreateOfferModal
        open={createOfferOpen}
        onClose={() => setCreateOfferOpen(false)}
        onReviewDraft={() => {
          setCreateOfferOpen(false);
          setReviewOffer(offers.find((o) => o.status === "Draft") ?? offers[0] ?? null);
        }}
      />
      {aiOfferOpen && (
        <CreateOfferAiModal
          open={aiOfferOpen}
          onClose={() => setAiOfferOpen(false)}
          candidates={candidates}
          onSaveOffers={(newOffers, action) => {
            createOffers.mutate(newOffers);
            setOfferToast(
              action === "draft"
                ? `Saved ${newOffers.length} AI offer draft(s).`
                : `Generated and sent ${newOffers.length} offer letter(s).`
            );
          }}
        />
      )}
    </HrShell>
  );
}
