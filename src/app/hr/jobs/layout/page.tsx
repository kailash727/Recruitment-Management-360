"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlignLeft,
  Calendar,
  CalendarClock,
  CheckSquare,
  ChevronDown,
  ChevronRight,
  DollarSign,
  EyeOff,
  FunctionSquare,
  Hash,
  Info,
  Link2,
  ListChecks,
  ListFilter,
  Lock,
  Mail,
  Percent,
  Phone,
  Plus,
  RotateCcw,
  SearchCode,
  Settings,
  Table2,
  Trash2,
  Type,
  User,
} from "lucide-react";
import { HrShell } from "@/components/hr/HrShell";
import { Modal } from "@/components/Modal";
import {
  DEFAULT_JOB_PAGE_LAYOUT,
  NEW_FIELD_PALETTE,
} from "@/data/jobPostingData";
import {
  useJobPageLayout,
  useSaveJobPageLayout,
} from "@/hooks/useRecruitmentQueries";
import type {
  JobCustomFieldType,
  JobLayoutField,
  JobPageLayout,
} from "@/types/recruitment";

const FIELD_ICON_MAP: Record<JobCustomFieldType, React.ReactNode> = {
  "Single Line": <Type className="h-3.5 w-3.5" />,
  "Multi-Line": <AlignLeft className="h-3.5 w-3.5" />,
  Email: <Mail className="h-3.5 w-3.5" />,
  Phone: <Phone className="h-3.5 w-3.5" />,
  "Pick List": <ListFilter className="h-3.5 w-3.5" />,
  "Multi-Select": <ListChecks className="h-3.5 w-3.5" />,
  Date: <Calendar className="h-3.5 w-3.5" />,
  "Date/Time": <CalendarClock className="h-3.5 w-3.5" />,
  Number: <Hash className="h-3.5 w-3.5" />,
  "Auto-Number": <Hash className="h-3.5 w-3.5" />,
  Currency: <DollarSign className="h-3.5 w-3.5" />,
  Decimal: <span className="text-[11px] font-bold">.00</span>,
  Percent: <Percent className="h-3.5 w-3.5" />,
  "Long Int": <span className="text-[10px] font-bold">9..9</span>,
  Checkbox: <CheckSquare className="h-3.5 w-3.5" />,
  URL: <Link2 className="h-3.5 w-3.5" />,
  Formula: <FunctionSquare className="h-3.5 w-3.5" />,
  Lookup: <SearchCode className="h-3.5 w-3.5" />,
  Tabular: <Table2 className="h-3.5 w-3.5" />,
  User: <User className="h-3.5 w-3.5" />,
};

export default function EditJobPageLayoutPage() {
  const router = useRouter();
  const { data: savedLayout } = useJobPageLayout();
  const saveLayout = useSaveJobPageLayout();

  const [layout, setLayout] = useState<JobPageLayout>(DEFAULT_JOB_PAGE_LAYOUT);
  const [newFieldsOpen, setNewFieldsOpen] = useState(true);
  const [unusedFieldsOpen, setUnusedFieldsOpen] = useState(false);
  const [unusedTabularOpen, setUnusedTabularOpen] = useState(false);
  const [remotePreviewToggle, setRemotePreviewToggle] = useState(true);

  const [pendingFieldType, setPendingFieldType] =
    useState<JobCustomFieldType | null>(null);
  const [targetSectionId, setTargetSectionId] = useState("sec-job-info");
  const [newFieldLabel, setNewFieldLabel] = useState("");
  const [newFieldRequired, setNewFieldRequired] = useState(false);
  const [newFieldOptions, setNewFieldOptions] = useState("Option 1, Option 2");

  const [newSectionModal, setNewSectionModal] = useState(false);
  const [newSectionTitle, setNewSectionTitle] = useState("");
  const [settingsOpen, setSettingsOpen] = useState(false);

  useEffect(() => {
    if (savedLayout) {
      setLayout(JSON.parse(JSON.stringify(savedLayout)) as JobPageLayout);
    }
  }, [savedLayout]);

  const openAddFieldDialog = (
    type: JobCustomFieldType,
    sectionId?: string
  ) => {
    setPendingFieldType(type);
    setTargetSectionId(
      sectionId ?? layout.sections[0]?.id ?? "sec-job-info"
    );
    setNewFieldLabel(`${type} Field`);
    setNewFieldRequired(false);
    setNewFieldOptions("Option 1, Option 2, Option 3");
  };

  const handleConfirmAddField = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pendingFieldType || !newFieldLabel.trim()) return;
    const key = `custom_${newFieldLabel
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "_")}_${Date.now().toString().slice(-4)}`;

    const field: JobLayoutField = {
      id: `cf-${Date.now()}`,
      key,
      label: newFieldLabel.trim(),
      type: pendingFieldType,
      required: newFieldRequired,
      column: 1,
      isCustom: true,
      visible: true,
      options:
        pendingFieldType === "Pick List" ||
        pendingFieldType === "Multi-Select"
          ? newFieldOptions
              .split(",")
              .map((o) => o.trim())
              .filter(Boolean)
          : undefined,
    };

    setLayout((prev) => ({
      ...prev,
      sections: prev.sections.map((sec) =>
        sec.id === targetSectionId
          ? { ...sec, fields: [...sec.fields, field] }
          : sec
      ),
    }));
    setPendingFieldType(null);
  };

  const handleAddSection = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSectionTitle.trim()) return;
    const secId = `sec-custom-${Date.now()}`;
    setLayout((prev) => ({
      ...prev,
      sections: [
        ...prev.sections,
        {
          id: secId,
          title: newSectionTitle.trim(),
          columns: 2,
          isCustom: true,
          fields: [],
        },
      ],
    }));
    setNewSectionTitle("");
    setNewSectionModal(false);
  };

  const hideField = (sectionId: string, fieldId: string) => {
    setLayout((prev) => {
      let hiddenField: JobLayoutField | null = null;
      const nextSections = prev.sections.map((sec) => {
        if (sec.id !== sectionId) return sec;
        const target = sec.fields.find((f) => f.id === fieldId);
        if (target) hiddenField = { ...target, visible: false };
        return {
          ...sec,
          fields: sec.fields.map((f) =>
            f.id === fieldId ? { ...f, visible: false } : f
          ),
        };
      });
      return {
        ...prev,
        sections: nextSections,
        unusedFields: hiddenField
          ? [...prev.unusedFields, hiddenField]
          : prev.unusedFields,
      };
    });
  };

  const restoreField = (fieldId: string) => {
    setLayout((prev) => ({
      ...prev,
      unusedFields: prev.unusedFields.filter((f) => f.id !== fieldId),
      sections: prev.sections.map((sec) => ({
        ...sec,
        fields: sec.fields.map((f) =>
          f.id === fieldId ? { ...f, visible: true } : f
        ),
      })),
    }));
  };

  const removeCustomField = (sectionId: string, fieldId: string) => {
    setLayout((prev) => ({
      ...prev,
      sections: prev.sections.map((sec) =>
        sec.id === sectionId
          ? { ...sec, fields: sec.fields.filter((f) => f.id !== fieldId) }
          : sec
      ),
    }));
  };

  const handleSave = () => {
    saveLayout.mutate(layout, {
      onSuccess: () => {
        router.push("/hr/jobs/new");
      },
    });
  };

  return (
    <HrShell>
      {/* Top Layout Editor Bar matching Image 9 */}
      <div className="sticky top-16 z-20 -mx-4 flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E8F0] bg-white px-4 py-3 sm:-mx-8 sm:px-8">
        <div className="flex items-center gap-3">
          <div className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-1.5 text-sm font-semibold text-[#0F2942]">
            <span>{layout.name}</span>
            <ChevronDown className="h-3.5 w-3.5 text-[#64748B]" />
          </div>
          <button
            type="button"
            onClick={() => setSettingsOpen(true)}
            title="Layout settings"
            className="rounded-lg p-1.5 text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#0F2942]"
          >
            <Settings className="h-4 w-4" />
          </button>
          <span className="hidden text-xs text-[#64748B] sm:inline">
            Click a field type on the left to add it to a section, or manage
            field visibility.
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() =>
              setLayout(
                JSON.parse(
                  JSON.stringify(DEFAULT_JOB_PAGE_LAYOUT)
                ) as JobPageLayout
              )
            }
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#CBD5E1] bg-white px-3 py-1.5 text-xs font-semibold text-[#475569] hover:bg-[#F8FAFC]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </button>
          <button
            type="button"
            onClick={() => router.push("/hr/jobs/new")}
            className="rounded-lg border border-[#CBD5E1] bg-white px-4 py-1.5 text-xs font-semibold text-[#0F2942] hover:bg-[#F8FAFC]"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="rounded-lg bg-[#0D7A6F] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#0A635A]"
          >
            Save Layout
          </button>
        </div>
      </div>

      {/* Main Split: Left Palette (Image 12) + Right Canvas (Images 9, 10, 11) */}
      <div className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-[270px_1fr]">
        {/* Left Sidebar Palette */}
        <aside className="h-fit overflow-hidden rounded-xl border border-[#E2E8F0] bg-white">
          <button
            type="button"
            onClick={() => setNewFieldsOpen((v) => !v)}
            className="flex w-full items-center justify-between border-b border-[#E2E8F0] px-4 py-3 text-left text-sm font-semibold text-[#334155] hover:bg-[#F8FAFC]"
          >
            <span>New Fields</span>
            <ChevronDown
              className={`h-4 w-4 text-[#64748B] transition-transform ${
                newFieldsOpen ? "" : "-rotate-90"
              }`}
            />
          </button>

          {newFieldsOpen && (
            <div className="grid grid-cols-2 divide-x divide-y divide-[#F1F5F9] border-b border-[#E2E8F0]">
              {NEW_FIELD_PALETTE.map((item) => (
                <button
                  key={item.type}
                  type="button"
                  draggable
                  onDragStart={(e) =>
                    e.dataTransfer.setData("text/plain", item.type)
                  }
                  onClick={() => openAddFieldDialog(item.type)}
                  className="flex items-center gap-2 px-3 py-2.5 text-left text-xs font-medium text-[#475569] transition-colors hover:bg-[#E6F4F1]/60 hover:text-[#0D7A6F]"
                >
                  <span className="shrink-0 text-[#64748B]">
                    {FIELD_ICON_MAP[item.type]}
                  </span>
                  <span className="truncate">{item.label}</span>
                </button>
              ))}
            </div>
          )}

          <button
            type="button"
            onClick={() => setNewSectionModal(true)}
            className="flex w-full items-center justify-center gap-1.5 border-b border-[#E2E8F0] bg-[#F8FAFC] px-4 py-3 text-xs font-bold tracking-wide text-[#334155] uppercase hover:bg-[#E6F4F1] hover:text-[#0D7A6F]"
          >
            <Plus className="h-3.5 w-3.5" />
            NEW SECTION
          </button>

          <button
            type="button"
            onClick={() => setUnusedFieldsOpen((v) => !v)}
            className="flex w-full items-center justify-between border-b border-[#E2E8F0] px-4 py-3 text-left text-xs font-semibold text-[#334155] hover:bg-[#F8FAFC]"
          >
            <span>
              Unused Fields ({layout.unusedFields.length})
            </span>
            <ChevronRight
              className={`h-4 w-4 text-[#64748B] transition-transform ${
                unusedFieldsOpen ? "rotate-90" : ""
              }`}
            />
          </button>

          {unusedFieldsOpen && (
            <div className="space-y-1.5 border-b border-[#E2E8F0] bg-[#F8FAFC] p-3">
              {layout.unusedFields.length === 0 ? (
                <p className="text-[11px] text-[#64748B]">
                  No unused fields. Hide optional fields from the canvas to
                  move them here.
                </p>
              ) : (
                layout.unusedFields.map((uf) => (
                  <div
                    key={uf.id}
                    className="flex items-center justify-between rounded-lg border border-[#E2E8F0] bg-white px-2.5 py-1.5 text-xs"
                  >
                    <span className="font-medium text-[#0F2942]">
                      {uf.label}
                    </span>
                    <button
                      type="button"
                      onClick={() => restoreField(uf.id)}
                      className="font-semibold text-[#0D7A6F] hover:underline"
                    >
                      Restore
                    </button>
                  </div>
                ))
              )}
            </div>
          )}

          <button
            type="button"
            onClick={() => setUnusedTabularOpen((v) => !v)}
            className="flex w-full items-center justify-between px-4 py-3 text-left text-xs font-semibold text-[#334155] hover:bg-[#F8FAFC]"
          >
            <span>Unused Tabular</span>
            <ChevronRight
              className={`h-4 w-4 text-[#64748B] transition-transform ${
                unusedTabularOpen ? "rotate-90" : ""
              }`}
            />
          </button>

          {unusedTabularOpen && (
            <div className="border-t border-[#E2E8F0] bg-[#F8FAFC] p-3 text-[11px] text-[#64748B]">
              No unused tabular sections.
            </div>
          )}
        </aside>

        {/* Right Layout Canvas */}
        <div className="space-y-5 pb-12">
          {layout.sections.map((section) => {
            const visibleFields = section.fields.filter((f) => f.visible);
            return (
              <section
                key={section.id}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  const droppedType = e.dataTransfer.getData(
                    "text/plain"
                  ) as JobCustomFieldType;
                  if (droppedType) {
                    openAddFieldDialog(droppedType, section.id);
                  }
                }}
                className="rounded-xl border border-[#E2E8F0] bg-white p-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E8F0] pb-3">
                  <div className="flex items-center gap-4">
                    <h2 className="text-[15px] font-bold text-[#334155]">
                      {section.title}
                    </h2>

                    {section.id === "sec-address" && (
                      <div className="flex items-center gap-2 text-xs font-medium text-[#334155]">
                        <span>Remote Job</span>
                        <button
                          type="button"
                          onClick={() => setRemotePreviewToggle((v) => !v)}
                          aria-label="Toggle Remote Job field"
                          className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${
                            remotePreviewToggle ? "bg-[#0D7A6F]" : "bg-[#CBD5E1]"
                          }`}
                        >
                          <span
                            className={`inline-block h-4 w-4 rounded-full bg-white transition-transform ${
                              remotePreviewToggle
                                ? "translate-x-4"
                                : "translate-x-0.5"
                            }`}
                          />
                        </button>
                        <Info className="h-3.5 w-3.5 text-[#94A3B8]" />
                      </div>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      openAddFieldDialog("Single Line", section.id)
                    }
                    className="inline-flex items-center gap-1 rounded-md border border-[#E2E8F0] px-2.5 py-1 text-[11px] font-semibold text-[#0D7A6F] hover:bg-[#E6F4F1]"
                  >
                    <Plus className="h-3 w-3" />
                    Add field
                  </button>
                </div>

                {visibleFields.length === 0 ? (
                  <div className="mt-4 rounded-lg border border-dashed border-[#CBD5E1] bg-[#F8FAFC] p-6 text-center text-xs text-[#64748B]">
                    Drop or click a field from &ldquo;New Fields&rdquo; on the
                    left to add it to {section.title}.
                  </div>
                ) : (
                  <div className="mt-5 grid grid-cols-1 gap-x-10 gap-y-4 md:grid-cols-2">
                    {visibleFields.map((field) => (
                      <div
                        key={field.id}
                        className="group space-y-1"
                      >
                        <div className="grid grid-cols-[135px_1fr_auto] items-center gap-2.5">
                          <span className="truncate text-right text-[12.5px] font-medium text-[#475569]">
                            {field.label}
                            {field.required && (
                              <span className="ml-0.5 text-[#EF4444]">*</span>
                            )}
                          </span>

                          <div
                            className={`flex items-center justify-between rounded-md border border-[#CBD5E1] bg-[#F8FAFC]/70 px-3 py-1.5 text-xs text-[#94A3B8] ${
                              field.type === "Multi-Line" ? "min-h-[54px] items-start" : ""
                            }`}
                          >
                            <span>{field.type}</span>
                            <div className="flex items-center gap-1">
                              {field.locked && (
                                <Lock className="h-3 w-3 text-[#94A3B8]" />
                              )}
                              {field.type === "Option 1" && (
                                <span className="text-[10px]">↕</span>
                              )}
                            </div>
                          </div>

                          <div className="flex items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100">
                            {!field.required && !field.isCustom && (
                              <button
                                type="button"
                                onClick={() => hideField(section.id, field.id)}
                                title="Move to Unused Fields"
                                className="rounded p-1 text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#0F2942]"
                              >
                                <EyeOff className="h-3.5 w-3.5" />
                              </button>
                            )}
                            {field.isCustom && (
                              <button
                                type="button"
                                onClick={() =>
                                  removeCustomField(section.id, field.id)
                                }
                                title="Delete custom field"
                                className="rounded p-1 text-[#64748B] hover:bg-[#FEF2F2] hover:text-[#B91C1C]"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            )}
                          </div>
                        </div>

                        {field.key === "jobOpeningId" && (
                          <div className="pl-[145px] text-[11px] font-medium text-[#475569]">
                            <span className="mr-1 inline-block h-2 w-2 rounded-full bg-[#F59E0B]" />
                            This field will be hidden during creation/editing.
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </section>
            );
          })}
        </div>
      </div>

      {/* Add Field Modal */}
      <Modal
        open={Boolean(pendingFieldType)}
        onClose={() => setPendingFieldType(null)}
        maxWidth="max-w-[460px]"
      >
        <h2 className="text-lg font-bold text-[#0F2942]">
          Add {pendingFieldType} Field
        </h2>
        <form onSubmit={handleConfirmAddField} className="mt-4 space-y-3">
          <div>
            <label className="text-xs font-semibold text-[#0F2942]">
              Field Label *
            </label>
            <input
              type="text"
              required
              value={newFieldLabel}
              onChange={(e) => setNewFieldLabel(e.target.value)}
              className="mt-1 w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm text-[#0F2942] focus:border-[#0D7A6F] focus:outline-none"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-[#0F2942]">
              Target Section
            </label>
            <select
              value={targetSectionId}
              onChange={(e) => setTargetSectionId(e.target.value)}
              className="mt-1 w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm text-[#0F2942] focus:border-[#0D7A6F] focus:outline-none"
            >
              {layout.sections.map((sec) => (
                <option key={sec.id} value={sec.id}>
                  {sec.title}
                </option>
              ))}
            </select>
          </div>

          {(pendingFieldType === "Pick List" ||
            pendingFieldType === "Multi-Select") && (
            <div>
              <label className="text-xs font-semibold text-[#0F2942]">
                Options (comma-separated)
              </label>
              <input
                type="text"
                value={newFieldOptions}
                onChange={(e) => setNewFieldOptions(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm text-[#0F2942] focus:border-[#0D7A6F] focus:outline-none"
              />
            </div>
          )}

          <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-[#0F2942]">
            <input
              type="checkbox"
              checked={newFieldRequired}
              onChange={(e) => setNewFieldRequired(e.target.checked)}
              className="h-4 w-4 rounded border-[#CBD5E1] text-[#0D7A6F]"
            />
            Mark as required field
          </label>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setPendingFieldType(null)}
              className="rounded-lg border border-[#E2E8F0] px-4 py-2 text-xs font-semibold text-[#0F2942]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-[#0D7A6F] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0A635A]"
            >
              Add to Layout
            </button>
          </div>
        </form>
      </Modal>

      {/* New Section Modal */}
      <Modal
        open={newSectionModal}
        onClose={() => setNewSectionModal(false)}
        maxWidth="max-w-[420px]"
      >
        <h2 className="text-lg font-bold text-[#0F2942]">Add New Section</h2>
        <form onSubmit={handleAddSection} className="mt-4 space-y-3">
          <div>
            <label className="text-xs font-semibold text-[#0F2942]">
              Section Title *
            </label>
            <input
              type="text"
              required
              value={newSectionTitle}
              onChange={(e) => setNewSectionTitle(e.target.value)}
              placeholder="e.g. Compliance & Background Screening"
              className="mt-1 w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm text-[#0F2942] focus:border-[#0D7A6F] focus:outline-none"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setNewSectionModal(false)}
              className="rounded-lg border border-[#E2E8F0] px-4 py-2 text-xs font-semibold text-[#0F2942]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-[#0D7A6F] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0A635A]"
            >
              Create Section
            </button>
          </div>
        </form>
      </Modal>

      {/* Layout Settings Modal */}
      <Modal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        maxWidth="max-w-[400px]"
      >
        <h2 className="text-lg font-bold text-[#0F2942]">Layout Settings</h2>
        <div className="mt-3 space-y-3">
          <div>
            <label className="text-xs font-semibold text-[#0F2942]">
              Layout Name
            </label>
            <input
              type="text"
              value={layout.name}
              onChange={(e) =>
                setLayout((prev) => ({ ...prev, name: e.target.value }))
              }
              className="mt-1 w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm text-[#0F2942] focus:border-[#0D7A6F] focus:outline-none"
            />
          </div>
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => setSettingsOpen(false)}
              className="rounded-lg bg-[#0D7A6F] px-4 py-2 text-xs font-semibold text-white"
            >
              Done
            </button>
          </div>
        </div>
      </Modal>
    </HrShell>
  );
}
