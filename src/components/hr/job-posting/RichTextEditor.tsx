"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  AlignLeft,
  Bold,
  CheckCircle2,
  Code2,
  Eraser,
  Image as ImageIcon,
  Indent,
  Info,
  Italic,
  Link2,
  List,
  ListOrdered,
  Outdent,
  SpellCheck,
  Strikethrough,
  Subscript,
  Superscript,
  Underline,
} from "lucide-react";

interface RichTextEditorProps {
  label: string;
  tooltip?: string;
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
  showStatusPill?: boolean;
  hasError?: boolean;
  showRawValues?: boolean;
}

export function RichTextEditor({
  label,
  tooltip,
  value,
  onChange,
  placeholder = "Enter details...",
  showStatusPill = false,
  hasError = false,
  showRawValues = false,
}: RichTextEditorProps) {
  const editorRef = useRef<HTMLDivElement>(null);
  const [fontName, setFontName] = useState("Verdana");
  const [fontSize, setFontSize] = useState("10");

  useEffect(() => {
    if (!editorRef.current) return;
    if (editorRef.current.innerHTML !== value) {
      editorRef.current.innerHTML = value;
    }
  }, [value]);

  const exec = (command: string, commandValue?: string) => {
    editorRef.current?.focus();
    try {
      document.execCommand(command, false, commandValue);
      if (editorRef.current) {
        onChange(editorRef.current.innerHTML);
      }
    } catch {
      // Ignore unsupported execCommand in test/headless contexts
    }
  };

  const handleInsertLink = () => {
    const url = window.prompt("Enter link URL:", "https://");
    if (url) exec("createLink", url);
  };

  return (
    <div className="space-y-1.5">
      <div className="flex items-center gap-1.5">
        <label className="text-[13px] font-semibold text-[#0F2942]">
          {label}
        </label>
        {tooltip && (
          <span
            title={tooltip}
            className="inline-flex cursor-help items-center text-[#94A3B8] hover:text-[#475569]"
          >
            <Info className="h-3.5 w-3.5" />
          </span>
        )}
      </div>

      <div className="relative overflow-hidden rounded-lg border border-[#CBD5E1] bg-white focus-within:border-[#0D7A6F] focus-within:ring-1 focus-within:ring-[#0D7A6F]/20">
        {/* Rich text toolbar */}
        <div className="flex flex-wrap items-center gap-1 border-b border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-1.5 text-[#334155]">
          <button
            type="button"
            onClick={() => exec("bold")}
            title="Bold"
            className="rounded p-1.5 hover:bg-[#E2E8F0]/70"
          >
            <Bold className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => exec("italic")}
            title="Italic"
            className="rounded p-1.5 hover:bg-[#E2E8F0]/70"
          >
            <Italic className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => exec("underline")}
            title="Underline"
            className="rounded p-1.5 hover:bg-[#E2E8F0]/70"
          >
            <Underline className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => exec("strikeThrough")}
            title="Strikethrough"
            className="rounded p-1.5 hover:bg-[#E2E8F0]/70"
          >
            <Strikethrough className="h-3.5 w-3.5" />
          </button>

          <span className="mx-1 h-4 w-px bg-[#E2E8F0]" />

          <select
            value={fontName}
            onChange={(e) => {
              setFontName(e.target.value);
              exec("fontName", e.target.value);
            }}
            aria-label="Font family"
            className="rounded border border-transparent bg-transparent px-1.5 py-1 text-xs font-medium text-[#0F2942] hover:border-[#CBD5E1] focus:outline-none"
          >
            <option value="Verdana">Verdana</option>
            <option value="Inter">Inter</option>
            <option value="Arial">Arial</option>
            <option value="Georgia">Georgia</option>
          </select>

          <select
            value={fontSize}
            onChange={(e) => {
              setFontSize(e.target.value);
              exec("fontSize", e.target.value === "10" ? "2" : e.target.value === "12" ? "3" : "4");
            }}
            aria-label="Font size"
            className="rounded border border-transparent bg-transparent px-1 py-1 text-xs font-medium text-[#0F2942] hover:border-[#CBD5E1] focus:outline-none"
          >
            <option value="10">10</option>
            <option value="12">12</option>
            <option value="14">14</option>
          </select>

          <span className="hidden px-1.5 text-xs text-[#475569] sm:inline">
            (1.2) Normal
          </span>

          <span className="mx-1 h-4 w-px bg-[#E2E8F0]" />

          <button
            type="button"
            onClick={() => exec("justifyLeft")}
            title="Align left"
            className="rounded p-1.5 hover:bg-[#E2E8F0]/70"
          >
            <AlignLeft className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => exec("insertUnorderedList")}
            title="Bullet list"
            className="rounded p-1.5 hover:bg-[#E2E8F0]/70"
          >
            <List className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => exec("insertOrderedList")}
            title="Numbered list"
            className="rounded p-1.5 hover:bg-[#E2E8F0]/70"
          >
            <ListOrdered className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => exec("indent")}
            title="Indent"
            className="rounded p-1.5 hover:bg-[#E2E8F0]/70"
          >
            <Indent className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => exec("outdent")}
            title="Outdent"
            className="rounded p-1.5 hover:bg-[#E2E8F0]/70"
          >
            <Outdent className="h-3.5 w-3.5" />
          </button>

          <span className="mx-1 h-4 w-px bg-[#E2E8F0]" />

          <button
            type="button"
            onClick={() => exec("superscript")}
            title="Superscript"
            className="rounded p-1.5 hover:bg-[#E2E8F0]/70"
          >
            <Superscript className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => exec("subscript")}
            title="Subscript"
            className="rounded p-1.5 hover:bg-[#E2E8F0]/70"
          >
            <Subscript className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => exec("removeFormat")}
            title="Clear formatting"
            className="rounded p-1.5 hover:bg-[#E2E8F0]/70"
          >
            <Eraser className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={handleInsertLink}
            title="Insert link"
            className="rounded p-1.5 hover:bg-[#E2E8F0]/70"
          >
            <Link2 className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => exec("formatBlock", "pre")}
            title="Code block"
            className="rounded p-1.5 hover:bg-[#E2E8F0]/70"
          >
            <Code2 className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => {
              const url = window.prompt("Enter image URL:", "https://");
              if (url) exec("insertImage", url);
            }}
            title="Insert image"
            className="rounded p-1.5 hover:bg-[#E2E8F0]/70"
          >
            <ImageIcon className="h-3.5 w-3.5" />
          </button>
          <span
            title="Spelling & grammar check active"
            className="ml-auto inline-flex items-center rounded p-1 text-[#64748B]"
          >
            <SpellCheck className="h-3.5 w-3.5" />
          </span>
        </div>

        {showRawValues ? (
          <textarea
            value={value}
            onChange={(e) => onChange(e.target.value)}
            rows={7}
            placeholder={placeholder}
            className="w-full resize-y bg-[#F8FAFC] p-3 font-mono text-xs text-[#0F2942] focus:outline-none"
          />
        ) : (
          <div className="relative">
            {!value && (
              <div className="pointer-events-none absolute left-3.5 top-3 text-xs text-[#94A3B8]">
                {placeholder}
              </div>
            )}
            <div
              ref={editorRef}
              contentEditable
              suppressContentEditableWarning
              onInput={(e) => onChange(e.currentTarget.innerHTML)}
              className="min-h-[150px] px-3.5 py-3 text-[13.5px] leading-relaxed text-[#0F2942] focus:outline-none [&_ol]:list-decimal [&_ol]:pl-5 [&_ul]:list-disc [&_ul]:pl-5"
            />
          </div>
        )}

        {showStatusPill && (
          <div className="pointer-events-none absolute bottom-2.5 right-3">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold shadow-xs ${
                hasError
                  ? "border-[#FECACA] bg-[#FEF2F2] text-[#B91C1C]"
                  : "border-[#D1FAE5] bg-white text-[#0D9488]"
              }`}
            >
              <span>{hasError ? "Character limit exceeded" : "No error"}</span>
              <CheckCircle2 className="h-3.5 w-3.5" />
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
