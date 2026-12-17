"use client";

import React, { useRef, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import {
  ChevronLeft,
  ChevronRight,
  Edit3,
  Image as ImageIcon,
  MessageSquare,
  Quote,
  ThumbsUp,
  Trash2,
  Video,
  X,
} from "lucide-react";
import { CandidateShell } from "@/components/candidate/CandidateShell";
import { PostImpressionBar } from "@/components/candidate/insights/PostImpressionBar";

const PostAnalyticsModal = dynamic(
  () =>
    import("@/components/candidate/insights/PostAnalyticsModal").then(
      (m) => m.PostAnalyticsModal
    ),
  { ssr: false }
);
import {
  useAddPostComment,
  useCandidateApplications,
  useCandidatePosts,
  useCandidateProfile,
  useCreateCandidatePost,
  useDeleteCandidatePost,
  useToggleLikePost,
  useUpdateCandidatePost,
} from "@/hooks/useRecruitmentQueries";
import { buildDefaultPostAnalytics, normalizePostAnalytics } from "@/lib/postAnalytics";
import type { CandidatePost } from "@/types/recruitment";

const CALENDAR_DAYS = [
  { day: 1, muted: false, hasEvent: true },
  { day: 2, muted: false, hasEvent: false },
  { day: 3, muted: false, hasEvent: true },
  { day: 4, muted: false, hasEvent: false },
  { day: 5, muted: false, hasEvent: false },
  { day: 6, muted: false, hasEvent: false },
  { day: 7, muted: false, hasEvent: false },
  { day: 8, muted: false, hasEvent: false },
  { day: 9, muted: false, hasEvent: false },
  { day: 10, muted: false, hasEvent: false },
  { day: 11, muted: false, hasEvent: true },
  { day: 12, muted: false, hasEvent: false },
  { day: 13, muted: false, hasEvent: false },
  { day: 14, muted: false, hasEvent: false },
  { day: 15, muted: false, hasEvent: false },
  { day: 16, muted: false, hasEvent: false },
  { day: 17, muted: false, hasEvent: true },
  { day: 18, muted: false, hasEvent: false },
  { day: 19, muted: false, hasEvent: true },
  { day: 20, muted: false, hasEvent: false },
  { day: 21, muted: false, hasEvent: false },
  { day: 22, muted: false, hasEvent: false },
  { day: 23, muted: false, hasEvent: true },
  { day: 24, muted: false, hasEvent: false },
  { day: 25, muted: false, hasEvent: false },
  { day: 26, muted: false, hasEvent: false },
  { day: 27, muted: false, hasEvent: false },
  { day: 28, muted: false, hasEvent: false },
  { day: 29, muted: false, hasEvent: true },
  { day: 30, muted: false, hasEvent: false },
];

const UPCOMING_EVENTS = [
  {
    id: "ev-1",
    title: "Interview Designer",
    time: "09:00 - 11:00",
    day: 23,
    active: true,
    avatars: ["SC", "OB", "AM"],
  },
  {
    id: "ev-2",
    title: "Interview Java",
    time: "13:00 - 14:00",
    day: 23,
    active: false,
    avatars: ["SC", "EW", "MR"],
  },
  {
    id: "ev-3",
    title: "Interview C++",
    time: "15:30 - 16:15",
    day: 23,
    active: false,
    avatars: ["SC", "NP"],
  },
];

export default function CandidateDashboardPage() {
  const { data: profile } = useCandidateProfile();
  const { data: applications = [] } = useCandidateApplications();
  const { data: posts = [] } = useCandidatePosts();

  const createPost = useCreateCandidatePost();
  const updatePost = useUpdateCandidatePost();
  const deletePost = useDeleteCandidatePost();
  const toggleLike = useToggleLikePost();
  const addComment = useAddPostComment();

  // Search State synced with CandidateShell header
  const [selectedTitle, setSelectedTitle] = useState("All job titles");
  const [keyword, setKeyword] = useState("");
  const [locationQuery, setLocationQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState<string | null>(null);

  // Calendar Widget State
  const [selectedDay, setSelectedDay] = useState<number>(23);

  // LinkedIn / Naukri-style Post Composer State
  const [postText, setPostText] = useState("");
  const [postImage, setPostImage] = useState<string | undefined>(undefined);
  const [postVideo, setPostVideo] = useState<string | undefined>(undefined);
  const [quoteMode, setQuoteMode] = useState(false);
  const [quoteText, setQuoteText] = useState("");
  const imageInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);

  // Edit Post State
  const [editingPostId, setEditingPostId] = useState<string | null>(null);
  const [editText, setEditText] = useState("");
  const [editImage, setEditImage] = useState<string | undefined>(undefined);
  const [editVideo, setEditVideo] = useState<string | undefined>(undefined);

  // Comments input per post
  const [commentDrafts, setCommentDrafts] = useState<Record<string, string>>(
    {}
  );
  const [analyticsPostId, setAnalyticsPostId] = useState<string | null>(null);

  const handleFileChange = (
    e: React.ChangeEvent<HTMLInputElement>,
    type: "image" | "video",
    mode: "create" | "edit"
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (type === "image") {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === "string") {
          if (mode === "create") setPostImage(reader.result);
          else setEditImage(reader.result);
        }
      };
      reader.readAsDataURL(file);
    } else {
      const objectUrl = URL.createObjectURL(file);
      if (mode === "create") setPostVideo(objectUrl);
      else setEditVideo(objectUrl);
    }
    e.target.value = "";
  };

  const handlePublishPost = (e: React.FormEvent) => {
    e.preventDefault();
    const combinedContent = quoteMode && quoteText.trim()
      ? `"${quoteText.trim()}"${postText.trim() ? `\n\n${postText.trim()}` : ""}`
      : postText.trim();

    if (!combinedContent && !postImage && !postVideo) return;

    const initialImpressions = 24;
    const newPost: CandidatePost = {
      id: `post-${Date.now()}`,
      authorName: profile?.name ?? "Sophia Chen",
      authorRole: `${profile?.title ?? "Senior Product Designer"} · ${profile?.location ?? "San Francisco, CA"}`,
      authorInitials: "SC",
      createdAt: "Just now",
      content: combinedContent,
      imageUrl: postImage ?? (quoteMode ? "/posts/career-quote.png" : undefined),
      videoUrl: postVideo,
      likes: 0,
      liked: false,
      comments: [],
      impressions: initialImpressions,
      analytics: buildDefaultPostAnalytics(initialImpressions, 0, 0),
    };
    createPost.mutate(newPost);
    setPostText("");
    setQuoteText("");
    setQuoteMode(false);
    setPostImage(undefined);
    setPostVideo(undefined);
  };

  const startEditing = (post: CandidatePost) => {
    setEditingPostId(post.id);
    setEditText(post.content);
    setEditImage(post.imageUrl);
    setEditVideo(post.videoUrl);
  };

  const saveEdit = (id: string) => {
    updatePost.mutate({
      id,
      content: editText.trim(),
      imageUrl: editImage,
      videoUrl: editVideo,
    });
    setEditingPostId(null);
  };

  const filteredPosts = posts.filter((p) =>
    `${p.authorName} ${p.authorRole} ${p.content}`
      .toLowerCase()
      .includes(keyword.toLowerCase())
  );

  return (
    <CandidateShell
      searchValue={keyword}
      onSearchChange={setKeyword}
      selectedTitle={selectedTitle}
      onSelectedTitleChange={setSelectedTitle}
      locationValue={locationQuery}
      onLocationChange={setLocationQuery}
      activeFilter={activeFilter}
      onActiveFilterChange={setActiveFilter}
    >
      <div>
        <h1 className="text-[28px] font-bold tracking-tight text-[#0F2942]">
          Good morning, Sophia
        </h1>
        <p className="mt-0.5 text-[14px] text-[#64748B]">
          Your next opportunity starts here.
        </p>
      </div>

      {/* KPI Row */}
      <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-5">
          <div className="flex items-center justify-between">
            <span className="text-[13px] text-[#64748B]">
              Profile completion
            </span>
            <span className="text-lg font-bold text-[#0F2942]">
              {profile?.completionPercent ?? 82}%
            </span>
          </div>
          <div className="mt-1 text-xs text-[#64748B]">
            Add projects and links to stand out
          </div>
          <div className="mt-3 h-2 w-full rounded-full bg-[#E2E8F0]">
            <div
              style={{ width: `${profile?.completionPercent ?? 82}%` }}
              className="h-2 rounded-full bg-[#0D7A6F]"
            />
          </div>
        </div>

        <Link
          href="/candidate/applications"
          className="rounded-xl border border-[#E2E8F0] bg-white p-5 transition-colors hover:border-[#CBD5E1]"
        >
          <div className="text-[13px] text-[#64748B]">Total applied</div>
          <div className="mt-2 text-[28px] font-bold text-[#0F2942]">
            {applications.length}
          </div>
          <div className="mt-2 text-xs text-[#64748B]">
            Application submitted
          </div>
        </Link>

        <Link
          href="/candidate/applications"
          className="rounded-xl border border-[#E2E8F0] bg-white p-5 transition-colors hover:border-[#CBD5E1]"
        >
          <div className="text-[13px] text-[#64748B]">Interview scheduled</div>
          <div className="mt-2 text-[28px] font-bold text-[#0F2942]">1</div>
          <div className="mt-2 text-xs text-[#64748B]">
            Next: Jun 23, 10:30 AM
          </div>
        </Link>
      </div>

      {/* 2-Column Overview: Community & Posts (Left) + Calendar & Upcoming Events (Right) */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left/Center: LinkedIn & Naukri-style Community Feed */}
        <div className="space-y-4 lg:col-span-8">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-[#0F2942]">
                Community &amp; career updates
              </h2>
              <p className="text-xs text-[#64748B]">
                Share photos, quotes, videos, and milestones — edit or delete
                anytime.
              </p>
            </div>
            <Link
              href="/candidate/jobs"
              className="rounded-lg border border-[#E2E8F0] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#0D7A6F] hover:bg-[#F8FAFC]"
            >
              Browse jobs →
            </Link>
          </div>

          {/* Post Composer */}
          <form
            onSubmit={handlePublishPost}
            className="rounded-xl border border-[#E2E8F0] bg-white p-5"
          >
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#0F2942] text-xs font-bold text-white">
                SC
              </div>
              <div className="flex-1">
                {quoteMode && (
                  <div className="mb-2.5 rounded-xl border border-[#BAE6FD] bg-[#F0F9FF] p-3">
                    <div className="flex items-center justify-between text-xs font-semibold text-[#0369A1]">
                      <span>Career Quote</span>
                      <button
                        type="button"
                        onClick={() => setQuoteMode(false)}
                        className="text-[#64748B] hover:text-[#0F2942]"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <input
                      type="text"
                      value={quoteText}
                      onChange={(e) => setQuoteText(e.target.value)}
                      placeholder="Write an inspiring quote or takeaway..."
                      className="mt-1.5 w-full bg-transparent text-sm italic text-[#0F2942] placeholder:text-[#94A3B8] focus:outline-none"
                    />
                  </div>
                )}

                <textarea
                  rows={3}
                  value={postText}
                  onChange={(e) => setPostText(e.target.value)}
                  placeholder="Start a post... Share a project, quote, photo, or career milestone"
                  className="w-full resize-none rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3 text-sm text-[#0F2942] placeholder:text-[#94A3B8] focus:border-[#0D7A6F] focus:bg-white focus:outline-none"
                />

                {postImage && (
                  <div className="relative mt-3 overflow-hidden rounded-xl border border-[#E2E8F0]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={postImage}
                      alt="Uploaded preview"
                      className="max-h-72 w-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => setPostImage(undefined)}
                      className="absolute right-2 top-2 rounded-full bg-white/90 p-1.5 text-[#0F2942] shadow hover:bg-white"
                      aria-label="Remove image"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                )}

                {postVideo && (
                  <div className="relative mt-3 overflow-hidden rounded-xl border border-[#E2E8F0] bg-black">
                    <video
                      src={postVideo}
                      controls
                      className="max-h-72 w-full"
                    />
                    <button
                      type="button"
                      onClick={() => setPostVideo(undefined)}
                      className="absolute right-2 top-2 rounded-full bg-white/90 p-1.5 text-[#0F2942] shadow hover:bg-white"
                      aria-label="Remove video"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                )}

                <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      ref={imageInputRef}
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => handleFileChange(e, "image", "create")}
                    />
                    <input
                      ref={videoInputRef}
                      type="file"
                      accept="video/*"
                      className="hidden"
                      onChange={(e) => handleFileChange(e, "video", "create")}
                    />
                    <button
                      type="button"
                      onClick={() => imageInputRef.current?.click()}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] px-3 py-1.5 text-xs font-semibold text-[#475569] hover:bg-[#F8FAFC]"
                    >
                      <ImageIcon className="h-4 w-4 text-[#0D7A6F]" />
                      Photo
                    </button>
                    <button
                      type="button"
                      onClick={() => videoInputRef.current?.click()}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] px-3 py-1.5 text-xs font-semibold text-[#475569] hover:bg-[#F8FAFC]"
                    >
                      <Video className="h-4 w-4 text-[#2563EB]" />
                      Video
                    </button>
                    <button
                      type="button"
                      onClick={() => setQuoteMode((v) => !v)}
                      className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold ${
                        quoteMode
                          ? "border-[#0284C7] bg-[#F0F9FF] text-[#0369A1]"
                          : "border-[#E2E8F0] text-[#475569] hover:bg-[#F8FAFC]"
                      }`}
                    >
                      <Quote className="h-4 w-4 text-[#0284C7]" />
                      Quote
                    </button>
                  </div>

                  <button
                    type="submit"
                    className="rounded-lg bg-[#0D7A6F] px-5 py-2 text-xs font-semibold text-white hover:bg-[#0A635A]"
                  >
                    Post
                  </button>
                </div>
              </div>
            </div>
          </form>

          {/* Feed List */}
          <div className="space-y-4">
            {filteredPosts.map((post) => {
              const isEditing = editingPostId === post.id;
              return (
                <div
                  key={post.id}
                  className="rounded-xl border border-[#E2E8F0] bg-white p-5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#0F2942] text-xs font-bold text-white">
                        {post.authorInitials}
                      </div>
                      <div>
                        <div className="text-sm font-bold text-[#0F2942]">
                          {post.authorName}
                        </div>
                        <div className="text-xs text-[#64748B]">
                          {post.authorRole} · {post.createdAt}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => startEditing(post)}
                        className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-[#475569] hover:bg-[#F1F5F9]"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => deletePost.mutate(post.id)}
                        className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-[#B91C1C] hover:bg-[#FEF2F2]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Delete
                      </button>
                    </div>
                  </div>

                  {isEditing ? (
                    <div className="mt-3 space-y-3">
                      <textarea
                        rows={3}
                        value={editText}
                        onChange={(e) => setEditText(e.target.value)}
                        className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3 text-sm text-[#0F2942] focus:border-[#0D7A6F] focus:bg-white focus:outline-none"
                      />
                      <div className="flex flex-wrap items-center gap-2">
                        <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#E2E8F0] px-3 py-1.5 text-xs font-semibold text-[#475569] hover:bg-[#F8FAFC]">
                          <ImageIcon className="h-4 w-4 text-[#0D7A6F]" />
                          Change Photo
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) =>
                              handleFileChange(e, "image", "edit")
                            }
                          />
                        </label>
                        <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#E2E8F0] px-3 py-1.5 text-xs font-semibold text-[#475569] hover:bg-[#F8FAFC]">
                          <Video className="h-4 w-4 text-[#2563EB]" />
                          Change Video
                          <input
                            type="file"
                            accept="video/*"
                            className="hidden"
                            onChange={(e) =>
                              handleFileChange(e, "video", "edit")
                            }
                          />
                        </label>
                        {editImage && (
                          <button
                            type="button"
                            onClick={() => setEditImage(undefined)}
                            className="text-xs text-[#B91C1C] hover:underline"
                          >
                            Remove photo
                          </button>
                        )}
                        {editVideo && (
                          <button
                            type="button"
                            onClick={() => setEditVideo(undefined)}
                            className="text-xs text-[#B91C1C] hover:underline"
                          >
                            Remove video
                          </button>
                        )}
                      </div>
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setEditingPostId(null)}
                          className="rounded-lg border border-[#E2E8F0] px-3.5 py-1.5 text-xs font-medium text-[#0F2942] hover:bg-[#F8FAFC]"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          onClick={() => saveEdit(post.id)}
                          className="rounded-lg bg-[#0D7A6F] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#0A635A]"
                        >
                          Save
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      {post.content && (
                        <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-[#334155]">
                          {post.content}
                        </p>
                      )}
                      {post.imageUrl && (
                        <div className="mt-3 overflow-hidden rounded-xl border border-[#E2E8F0]">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={post.imageUrl}
                            alt="Post attachment"
                            className="max-h-96 w-full object-cover"
                          />
                        </div>
                      )}
                      {post.videoUrl && (
                        <div className="mt-3 overflow-hidden rounded-xl border border-[#E2E8F0] bg-black">
                          <video
                            src={post.videoUrl}
                            controls
                            className="max-h-96 w-full"
                          />
                        </div>
                      )}
                    </>
                  )}

                  {/* Actions */}
                  <div className="mt-4 flex items-center gap-4 border-t border-[#F1F5F9] pt-3">
                    <button
                      type="button"
                      onClick={() => toggleLike.mutate(post.id)}
                      className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
                        post.liked
                          ? "text-[#0D7A6F]"
                          : "text-[#64748B] hover:text-[#0F2942]"
                      }`}
                    >
                      <ThumbsUp className="h-4 w-4" />
                      Like ({post.likes})
                    </button>
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#64748B]">
                      <MessageSquare className="h-4 w-4" />
                      Comments ({post.comments.length})
                    </span>
                  </div>

                  {/* Image 2: Impressions & View Analytics footer for candidate's own posts */}
                  {post.authorName === (profile?.name ?? "Sophia Chen") && (
                    <PostImpressionBar
                      impressions={normalizePostAnalytics(post).impressions}
                      onViewAnalytics={() => setAnalyticsPostId(post.id)}
                    />
                  )}

                  {/* Comments */}
                  {post.comments.length > 0 && (
                    <div className="mt-3 space-y-2 rounded-lg bg-[#F8FAFC] p-3">
                      {post.comments.map((c) => (
                        <div key={c.id} className="text-xs">
                          <span className="font-bold text-[#0F2942]">
                            {c.author}:{" "}
                          </span>
                          <span className="text-[#475569]">{c.text}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="mt-3 flex gap-2">
                    <input
                      type="text"
                      value={commentDrafts[post.id] ?? ""}
                      onChange={(e) =>
                        setCommentDrafts((prev) => ({
                          ...prev,
                          [post.id]: e.target.value,
                        }))
                      }
                      placeholder="Add a comment..."
                      className="flex-1 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-1.5 text-xs text-[#0F2942] placeholder:text-[#94A3B8] focus:border-[#0D7A6F] focus:bg-white focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const text = (commentDrafts[post.id] ?? "").trim();
                        if (!text) return;
                        addComment.mutate({
                          postId: post.id,
                          author: profile?.name ?? "Sophia Chen",
                          text,
                        });
                        setCommentDrafts((prev) => ({
                          ...prev,
                          [post.id]: "",
                        }));
                      }}
                      className="rounded-lg border border-[#E2E8F0] bg-white px-3 py-1.5 text-xs font-semibold text-[#0F2942] hover:bg-[#F8FAFC]"
                    >
                      Comment
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Column: Calendar + UPCOMING EVENTS (Uploaded Image) */}
        <aside className="lg:col-span-4">
          <div className="sticky top-20 rounded-2xl border border-[#E2E8F0] bg-white p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold tracking-wide text-[#0F2942] uppercase">
                JUNE 2026
              </h2>
              <div className="flex items-center gap-1 text-[#64748B]">
                <button
                  type="button"
                  className="rounded-lg p-1 hover:bg-[#F1F5F9]"
                  aria-label="Previous month"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  className="rounded-lg p-1 hover:bg-[#F1F5F9]"
                  aria-label="Next month"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Weekday Header */}
            <div className="mt-4 grid grid-cols-7 text-center text-[11px] font-bold text-[#64748B]">
              {["M", "T", "W", "T", "F", "S", "S"].map((d, idx) => (
                <div key={idx} className="py-1">
                  {d}
                </div>
              ))}
            </div>

            {/* Calendar Days */}
            <div className="mt-1 grid grid-cols-7 gap-y-1 text-center text-xs">
              {CALENDAR_DAYS.map((item) => {
                const isSelected = selectedDay === item.day;
                return (
                  <button
                    key={item.day}
                    type="button"
                    onClick={() => setSelectedDay(item.day)}
                    className="relative flex flex-col items-center justify-center py-1.5"
                  >
                    <span
                      className={`flex h-7 w-7 items-center justify-center rounded-full font-semibold transition-colors ${
                        isSelected
                          ? "bg-[#22C5D4] text-white shadow-xs"
                          : item.day < 17
                          ? "text-[#94A3B8] hover:bg-[#F1F5F9]"
                          : "text-[#0F2942] hover:bg-[#F1F5F9]"
                      }`}
                    >
                      {item.day}
                    </span>
                    {item.hasEvent && !isSelected && (
                      <span className="mt-0.5 h-1 w-1 rounded-full bg-[#22C5D4]" />
                    )}
                  </button>
                );
              })}
            </div>

            {/* UPCOMING EVENTS */}
            <div className="mt-6 border-t border-[#F1F5F9] pt-5">
              <div className="flex items-center gap-2">
                <h3 className="text-xs font-bold tracking-wider text-[#0F2942] uppercase">
                  UPCOMING EVENTS
                </h3>
                <span className="text-xs font-semibold text-[#94A3B8]">
                  {UPCOMING_EVENTS.length}
                </span>
              </div>

              <div className="relative mt-4 space-y-3 pl-5">
                <div className="absolute bottom-4 left-[7px] top-3 w-[1.5px] bg-[#E2E8F0]" />
                {UPCOMING_EVENTS.map((ev) => (
                  <div key={ev.id} className="relative">
                    <span
                      className={`absolute -left-[20px] top-4 h-3 w-3 rounded-full border-2 ${
                        ev.active
                          ? "border-[#22C5D4] bg-[#22C5D4] ring-4 ring-[#CFFAFE]"
                          : "border-[#E2E8F0] bg-[#CBD5E1]"
                      }`}
                    />
                    <div className="flex items-center justify-between gap-2 rounded-xl border border-[#E2E8F0] bg-white p-3.5 shadow-2xs">
                      <div>
                        <div className="text-xs font-bold text-[#0F2942]">
                          {ev.title}
                        </div>
                        <div className="mt-1 text-[11px] text-[#94A3B8]">
                          {ev.time}
                        </div>
                      </div>
                      <div className="flex -space-x-2">
                        {ev.avatars.map((av, idx) => (
                          <span
                            key={av}
                            className={`flex h-6 w-6 items-center justify-center rounded-full border-2 border-white text-[9px] font-bold text-white ${
                              idx === 0
                                ? "bg-[#0F2942]"
                                : idx === 1
                                ? "bg-[#0D7A6F]"
                                : "bg-[#2563EB]"
                            }`}
                          >
                            {av}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </aside>
      </div>

      {analyticsPostId && (
        <PostAnalyticsModal
          post={posts.find((p) => p.id === analyticsPostId) ?? null}
          onClose={() => setAnalyticsPostId(null)}
        />
      )}
    </CandidateShell>
  );
}
