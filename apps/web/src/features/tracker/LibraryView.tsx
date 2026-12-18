"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ReadingStatusSchema,
  type ReadingStatus,
  type TrackerLibraryItemDTO,
} from "@project1/shared";
import { useAuth } from "@/features/auth/AuthContext";
import {
  deleteTrackerEntry,
  fetchTrackerLibrary,
  incrementTrackerChapter,
  upsertTrackerEntry,
} from "@/lib/api";

const STATUS_LABELS: Record<ReadingStatus, string> = {
  reading: "Reading",
  plan_to_read: "Plan to Read",
  completed: "Completed",
  on_hold: "On Hold",
  dropped: "Dropped",
};

const ALL_STATUSES: ReadingStatus[] = [
  "reading",
  "plan_to_read",
  "completed",
  "on_hold",
  "dropped",
];

export function LibraryView() {
  const { user, isLoading: authLoading } = useAuth();
  const [activeStatus, setActiveStatus] = useState<ReadingStatus | "all">("all");
  const [items, setItems] = useState<TrackerLibraryItemDTO[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busyNovelId, setBusyNovelId] = useState<number | null>(null);

  const loadLibrary = useCallback(async () => {
    if (!user) return;
    setIsLoading(true);
    setError(null);
    try {
      const statusParam = activeStatus === "all" ? undefined : activeStatus;
      const rows = await fetchTrackerLibrary(statusParam);
      setItems(rows);
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : "Failed to load your library"
      );
    } finally {
      setIsLoading(false);
    }
  }, [user, activeStatus]);

  useEffect(() => {
    void loadLibrary();
  }, [loadLibrary]);

  async function handleIncrement(novelId: number): Promise<void> {
    setBusyNovelId(novelId);
    setError(null);
    try {
      const updated = await incrementTrackerChapter(novelId);
      setItems((prev) =>
        prev.map((item) =>
          item.novelId === novelId
            ? {
                ...item,
                status: updated.status,
                currentChapter: updated.currentChapter,
                updatedAt: updated.updatedAt,
              }
            : item
        )
      );
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Update failed");
    } finally {
      setBusyNovelId(null);
    }
  }

  async function handleStatusChange(
    item: TrackerLibraryItemDTO,
    rawStatus: string
  ): Promise<void> {
    const parsed = ReadingStatusSchema.safeParse(rawStatus);
    if (!parsed.success) return;

    setBusyNovelId(item.novelId);
    setError(null);
    try {
      const updated = await upsertTrackerEntry(item.novelId, {
        status: parsed.data,
        currentChapter: item.currentChapter,
        score: item.score,
      });
      if (activeStatus !== "all" && updated.status !== activeStatus) {
        setItems((prev) => prev.filter((row) => row.novelId !== item.novelId));
      } else {
        setItems((prev) =>
          prev.map((row) =>
            row.novelId === item.novelId
              ? {
                  ...row,
                  status: updated.status,
                  updatedAt: updated.updatedAt,
                }
              : row
          )
        );
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Update failed");
    } finally {
      setBusyNovelId(null);
    }
  }

  async function handleScoreChange(
    item: TrackerLibraryItemDTO,
    rawScore: string
  ): Promise<void> {
    const nextScore = rawScore === "" ? null : Number.parseInt(rawScore, 10);
    if (nextScore !== null && Number.isNaN(nextScore)) return;

    setBusyNovelId(item.novelId);
    setError(null);
    try {
      const updated = await upsertTrackerEntry(item.novelId, {
        status: item.status,
        currentChapter: item.currentChapter,
        score: nextScore,
      });
      setItems((prev) =>
        prev.map((row) =>
          row.novelId === item.novelId
            ? { ...row, score: updated.score, updatedAt: updated.updatedAt }
            : row
        )
      );
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Update failed");
    } finally {
      setBusyNovelId(null);
    }
  }

  async function handleRemove(novelId: number): Promise<void> {
    setBusyNovelId(novelId);
    setError(null);
    try {
      await deleteTrackerEntry(novelId);
      setItems((prev) => prev.filter((item) => item.novelId !== novelId));
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Remove failed");
    } finally {
      setBusyNovelId(null);
    }
  }

  if (authLoading) {
    return <p className="text-sm text-slate-400">Loading session...</p>;
  }

  if (!user) {
    return (
      <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-10 text-center">
        <h2 className="text-lg font-semibold text-white">
          Sign in to view your reading library
        </h2>
        <p className="mt-1 text-sm text-slate-400">
          Keep track of your chapter progress and scores across sites.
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
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setActiveStatus("all")}
          className={`rounded-full border px-3.5 py-1 text-xs font-medium transition ${
            activeStatus === "all"
              ? "border-indigo-500 bg-indigo-500/20 text-indigo-300"
              : "border-slate-700 bg-slate-950 text-slate-300 hover:border-slate-500"
          }`}
        >
          All
        </button>
        {ALL_STATUSES.map((status) => (
          <button
            key={status}
            type="button"
            onClick={() => setActiveStatus(status)}
            className={`rounded-full border px-3.5 py-1 text-xs font-medium transition ${
              activeStatus === status
                ? "border-indigo-500 bg-indigo-500/20 text-indigo-300"
                : "border-slate-700 bg-slate-950 text-slate-300 hover:border-slate-500"
            }`}
          >
            {STATUS_LABELS[status]}
          </button>
        ))}
      </div>

      {error && (
        <p className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-4 py-2 text-sm text-rose-300">
          {error}
        </p>
      )}

      {isLoading ? (
        <p className="text-sm text-slate-400">Loading your library...</p>
      ) : items.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-800 p-10 text-center">
          <p className="text-sm text-slate-300">
            No novels tracked in this shelf yet.
          </p>
          <Link
            href="/"
            className="mt-3 inline-block text-sm font-medium text-indigo-400 hover:text-indigo-300"
          >
            Browse Discovery Catalog →
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((item) => {
            const isBusy = busyNovelId === item.novelId;
            return (
              <div
                key={item.novelId}
                className="flex flex-col gap-4 rounded-xl border border-slate-800 bg-slate-900/60 p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <h3 className="text-base font-semibold text-white">
                    {item.novel.title}
                  </h3>
                  <p className="text-xs text-slate-400">
                    by {item.novel.authorName} · {item.novel.sourcePlatform} ·{" "}
                    <a
                      href={item.novel.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-indigo-400 hover:text-indigo-300"
                    >
                      Open source →
                    </a>
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <select
                    aria-label={`Status for ${item.novel.title}`}
                    disabled={isBusy}
                    value={item.status}
                    onChange={(e) =>
                      void handleStatusChange(item, e.target.value)
                    }
                    className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-slate-100 focus:border-indigo-500 focus:outline-none"
                  >
                    {ALL_STATUSES.map((status) => (
                      <option key={status} value={status}>
                        {STATUS_LABELS[status]}
                      </option>
                    ))}
                  </select>

                  <select
                    aria-label={`Score for ${item.novel.title}`}
                    disabled={isBusy}
                    value={item.score ?? ""}
                    onChange={(e) =>
                      void handleScoreChange(item, e.target.value)
                    }
                    className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-slate-100 focus:border-indigo-500 focus:outline-none"
                  >
                    <option value="">No score</option>
                    {[10, 9, 8, 7, 6, 5, 4, 3, 2, 1].map((n) => (
                      <option key={n} value={n}>
                        {n}/10
                      </option>
                    ))}
                  </select>

                  <span className="min-w-[84px] text-center text-xs font-medium text-slate-200">
                    Ch. {item.currentChapter} / {item.novel.chapterCount}
                  </span>

                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => void handleIncrement(item.novelId)}
                    className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-emerald-500 disabled:opacity-50"
                  >
                    +1 Ch
                  </button>

                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => void handleRemove(item.novelId)}
                    className="rounded-lg border border-slate-700 px-2.5 py-1.5 text-xs text-slate-400 transition hover:border-rose-500/60 hover:text-rose-300 disabled:opacity-50"
                  >
                    Remove
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}