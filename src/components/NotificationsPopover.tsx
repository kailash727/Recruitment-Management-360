"use client";

import React, { useEffect, useRef, useState } from "react";
import { Bell, FileUser, MoreHorizontal } from "lucide-react";

export interface NotificationItem {
  id: string;
  text: string;
  timeAgo: string;
  unread: boolean;
}

const DEFAULT_CANDIDATE_NOTIFICATIONS: NotificationItem[] = [
  {
    id: "n-1",
    text: "We-intern viewed your application.",
    timeAgo: "3w",
    unread: true,
  },
  {
    id: "n-2",
    text: "Cornixe edutech private limited viewed your application.",
    timeAgo: "1m",
    unread: false,
  },
  {
    id: "n-3",
    text: "Acme Talent scheduled your Portfolio review for Jun 23, 10:30 AM.",
    timeAgo: "2h",
    unread: true,
  },
];

const DEFAULT_HR_NOTIFICATIONS: NotificationItem[] = [
  {
    id: "hn-1",
    text: "Olivia Bennett (96% AI match) is ready for interview scheduling.",
    timeAgo: "12m",
    unread: true,
  },
  {
    id: "hn-2",
    text: "Daniel Kim's offer is awaiting your approval.",
    timeAgo: "1h",
    unread: true,
  },
  {
    id: "hn-3",
    text: "Ava Martinez interview feedback was submitted by Jordan Lee.",
    timeAgo: "3h",
    unread: false,
  },
];

export function NotificationsPopover({
  variant = "candidate",
}: {
  variant?: "candidate" | "hr";
}) {
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<"all" | "unread">("all");
  const [items, setItems] = useState<NotificationItem[]>(
    variant === "hr"
      ? DEFAULT_HR_NOTIFICATIONS
      : DEFAULT_CANDIDATE_NOTIFICATIONS
  );
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    window.addEventListener("mousedown", handleClickOutside);
    return () => window.removeEventListener("mousedown", handleClickOutside);
  }, [open]);

  const unreadCount = items.filter((n) => n.unread).length;
  const visible = tab === "unread" ? items.filter((n) => n.unread) : items;

  const toggleRead = (id: string) => {
    setItems((prev) =>
      prev.map((n) => (n.id === id ? { ...n, unread: !n.unread } : n))
    );
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="relative rounded-lg border border-[#E2E8F0] p-2 text-[#475569] hover:bg-[#F8FAFC] dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
        aria-label="Notifications"
      >
        <Bell className="h-4 w-4" />
        {unreadCount > 0 && (
          <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#0D7A6F] text-[10px] font-bold text-white">
            {unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 top-12 z-50 w-[340px] rounded-2xl border border-[#E2E8F0] bg-white p-4 shadow-xl sm:w-[380px] dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold text-[#0F2942] dark:text-white">Notifications</h3>
            <button
              type="button"
              onClick={() =>
                setItems((prev) => prev.map((n) => ({ ...n, unread: false })))
              }
              className="text-xs font-semibold text-[#0D7A6F] hover:underline dark:text-teal-400"
            >
              Mark all read
            </button>
          </div>

          <div className="mt-3 flex items-center gap-2">
            <button
              type="button"
              onClick={() => setTab("all")}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
                tab === "all"
                  ? "bg-[#1E293B] text-white dark:bg-blue-600"
                  : "border border-[#E2E8F0] bg-white text-[#475569] hover:bg-[#F8FAFC] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
              }`}
            >
              All
            </button>
            <button
              type="button"
              onClick={() => setTab("unread")}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
                tab === "unread"
                  ? "bg-[#1E293B] text-white dark:bg-blue-600"
                  : "border border-[#E2E8F0] bg-white text-[#475569] hover:bg-[#F8FAFC] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
              }`}
            >
              Unread
            </button>
          </div>

          <div className="mt-3 space-y-2">
            {visible.length === 0 ? (
              <div className="rounded-xl bg-[#F8FAFC] p-4 text-center text-xs text-[#64748B] dark:bg-slate-800 dark:text-slate-400">
                No unread notifications.
              </div>
            ) : (
              visible.map((item) => (
                <div
                  key={item.id}
                  onClick={() => toggleRead(item.id)}
                  className={`flex cursor-pointer items-start gap-3 rounded-xl p-3 transition-colors ${
                    item.unread
                      ? "bg-[#EFF6FF]/80 hover:bg-[#EFF6FF] dark:bg-blue-950/40 dark:hover:bg-blue-950/60"
                      : "bg-white hover:bg-[#F8FAFC] dark:bg-slate-900 dark:hover:bg-slate-800"
                  }`}
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#B45309] text-white">
                    <FileUser className="h-5 w-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-[13px] leading-snug text-[#0F2942] dark:text-slate-100">
                      {item.text}
                    </p>
                  </div>
                  <div className="flex flex-col items-end gap-1.5">
                    <span className="text-[11px] text-[#64748B] dark:text-slate-400">
                      {item.timeAgo}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleRead(item.id);
                      }}
                      className="rounded p-0.5 text-[#475569] hover:bg-[#E2E8F0]/60 dark:text-slate-400 dark:hover:bg-slate-700"
                      aria-label="Toggle read status"
                    >
                      <MoreHorizontal className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
