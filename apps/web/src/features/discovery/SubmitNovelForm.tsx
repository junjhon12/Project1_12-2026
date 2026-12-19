"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CreateNovelInputSchema,
  NovelStatusSchema,
  type NovelStatus,
  type TagDTO,
} from "@project1/shared";
import { useAuth } from "@/features/auth/AuthContext";
import { submitNovel } from "@/lib/api";

interface SubmitNovelFormProps {
  allTags: TagDTO[];
}

const STATUS_OPTIONS: NovelStatus[] = [
  "ongoing",
  "completed",
  "hiatus",
  "dropped",
];

export function SubmitNovelForm({ allTags }: SubmitNovelFormProps) {
  const router = useRouter();
  const { user, isLoading: authLoading } = useAuth();

  const [title, setTitle] = useState("");
  const [authorName, setAuthorName] = useState("");
  const [synopsis, setSynopsis] = useState("");
  const [status, setStatus] = useState<NovelStatus>("ongoing");
  const [chapterCount, setChapterCount] = useState("0");
  const [sourcePlatform, setSourcePlatform] = useState("");
  const [sourceUrl, setSourceUrl] = useState("");
  const [coverUrl, setCoverUrl] = useState("");
  const [selectedTagIds, setSelectedTagIds] = useState<number[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  function toggleTag(tagId: number): void {
    setSelectedTagIds((prev) =>
      prev.includes(tagId)
        ? prev.filter((id) => id !== tagId)
        : prev.length < 15
          ? [...prev, tagId]
          : prev
    );
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>): Promise<void> {
    e.preventDefault();
    setError(null);

    const parsed = CreateNovelInputSchema.safeParse({
      title,
      authorName,
      synopsis,
      status,
      chapterCount,
      sourcePlatform,
      sourceUrl,
      coverUrl: coverUrl.trim().length > 0 ? coverUrl.trim() : null,
      tagIds: selectedTagIds,
    });

    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Please check your input");
      return;
    }

    setIsSubmitting(true);
    try {
      const created = await submitNovel(parsed.data);
      router.push(`/novels/${created.slug}`);
      router.refresh();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to submit novel");
    } finally {
      setIsSubmitting(false);
    }
  }

  if (authLoading) {
    return <p className="text-sm text-slate-400">Checking session...</p>;
  }

  if (!user) {
    return (
      <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-10 text-center">
        <h2 className="text-lg font-semibold text-white">
          Sign in to submit a novel
        </h2>
        <p className="mt-1 text-sm text-slate-400">
          Logged-in readers can add new web novels to the shared catalog.
        </p>
        <div className="mt-5 flex justify-center gap-3">
          <Link
            href="/login"
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-500"
          >
            Log in
          </Link>
          <Link
            href="/register"
            className="rounded-lg border border-slate-700 px-4 py-2 text-sm font-medium text-slate-200 hover:border-slate-500"
          >
            Sign up
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={(e) => void handleSubmit(e)}
      className="space-y-5 rounded-xl border border-slate-800 bg-slate-900/70 p-6"
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="novel-title"
            className="mb-1 block text-xs font-medium text-slate-300"
          >
            Title
          </label>
          <input
            id="novel-title"
            type="text"
            required
            minLength={2}
            maxLength={200}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g., Bastion of the Pale Sun"
            className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="novel-author"
            className="mb-1 block text-xs font-medium text-slate-300"
          >
            Author
          </label>
          <input
            id="novel-author"
            type="text"
            required
            maxLength={120}
            value={authorName}
            onChange={(e) => setAuthorName(e.target.value)}
            placeholder="Author pen name"
            className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
          />
        </div>
      </div>

      <div>
        <label
          htmlFor="novel-synopsis"
          className="mb-1 block text-xs font-medium text-slate-300"
        >
          Synopsis
        </label>
        <textarea
          id="novel-synopsis"
          rows={4}
          required
          minLength={20}
          maxLength={4000}
          value={synopsis}
          onChange={(e) => setSynopsis(e.target.value)}
          placeholder="Brief overview of the premise (at least 20 characters)..."
          className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label
            htmlFor="novel-status"
            className="mb-1 block text-xs font-medium text-slate-300"
          >
            Status
          </label>
          <select
            id="novel-status"
            value={status}
            onChange={(e) => {
              const parsed = NovelStatusSchema.safeParse(e.target.value);
              if (parsed.success) setStatus(parsed.data);
            }}
            className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm capitalize text-white focus:border-indigo-500 focus:outline-none"
          >
            {STATUS_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="novel-chapters"
            className="mb-1 block text-xs font-medium text-slate-300"
          >
            Chapter Count
          </label>
          <input
            id="novel-chapters"
            type="number"
            min={0}
            value={chapterCount}
            onChange={(e) => setChapterCount(e.target.value)}
            className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-indigo-500 focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="novel-platform"
            className="mb-1 block text-xs font-medium text-slate-300"
          >
            Platform
          </label>
          <input
            id="novel-platform"
            type="text"
            required
            maxLength={80}
            value={sourcePlatform}
            onChange={(e) => setSourcePlatform(e.target.value)}
            placeholder="e.g., Royal Road"
            className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="novel-url"
            className="mb-1 block text-xs font-medium text-slate-300"
          >
            Source URL
          </label>
          <input
            id="novel-url"
            type="url"
            required
            value={sourceUrl}
            onChange={(e) => setSourceUrl(e.target.value)}
            placeholder="https://..."
            className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="novel-cover"
            className="mb-1 block text-xs font-medium text-slate-300"
          >
            Cover Image URL (optional)
          </label>
          <input
            id="novel-cover"
            type="url"
            value={coverUrl}
            onChange={(e) => setCoverUrl(e.target.value)}
            placeholder="https://..."
            className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
          />
        </div>
      </div>

      <div>
        <p className="mb-2 text-xs font-medium text-slate-300">
          Tags ({selectedTagIds.length}/15 selected)
        </p>
        <div className="flex flex-wrap gap-2">
          {allTags.map((tag) => {
            const isSelected = selectedTagIds.includes(tag.id);
            return (
              <button
                key={tag.id}
                type="button"
                onClick={() => toggleTag(tag.id)}
                className={`rounded-full border px-3 py-1 text-xs transition ${
                  isSelected
                    ? "border-indigo-500 bg-indigo-500/20 text-indigo-300"
                    : "border-slate-700 bg-slate-950 text-slate-300 hover:border-slate-500"
                }`}
              >
                {tag.name}
              </button>
            );
          })}
        </div>
      </div>

      {error && (
        <p className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs text-rose-300">
          {error}
        </p>
      )}

      <div className="flex justify-end gap-3 border-t border-slate-800 pt-4">
        <Link
          href="/"
          className="rounded-lg border border-slate-700 px-4 py-2 text-xs font-medium text-slate-300 hover:border-slate-500"
        >
          Cancel
        </Link>
        <button
          type="submit"
          disabled={isSubmitting}
          className="rounded-lg bg-indigo-600 px-5 py-2 text-xs font-medium text-white transition hover:bg-indigo-500 disabled:opacity-50"
        >
          {isSubmitting ? "Submitting..." : "Submit Novel"}
        </button>
      </div>
    </form>
  );
}