"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { CreateListInputSchema, type ListSummaryDTO } from "@project1/shared";
import { useAuth } from "@/features/auth/AuthContext";
import {
  createReadingList,
  fetchMyLists,
  fetchPublicLists,
} from "@/lib/api";

interface ListsDirectoryProps {
  initialPublicLists: ListSummaryDTO[];
}

export function ListsDirectory({ initialPublicLists }: ListsDirectoryProps) {
  const { user } = useAuth();
  const [tab, setTab] = useState<"public" | "mine">("public");
  const [publicLists, setPublicLists] =
    useState<ListSummaryDTO[]>(initialPublicLists);
  const [myLists, setMyLists] = useState<ListSummaryDTO[]>([]);
  const [isLoadingMine, setIsLoadingMine] = useState(false);

  const [showCreateForm, setShowCreateForm] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [isPublic, setIsPublic] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadMyLists = useCallback(async () => {
    if (!user) return;
    setIsLoadingMine(true);
    setError(null);
    try {
      const rows = await fetchMyLists();
      setMyLists(rows);
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : "Failed to load your lists"
      );
    } finally {
      setIsLoadingMine(false);
    }
  }, [user]);

  useEffect(() => {
    if (tab === "mine" && user) {
      void loadMyLists();
    }
  }, [tab, user, loadMyLists]);

  async function handleCreateSubmit(
    e: FormEvent<HTMLFormElement>
  ): Promise<void> {
    e.preventDefault();
    setError(null);

    const parsed = CreateListInputSchema.safeParse({
      title,
      description: description.trim().length > 0 ? description.trim() : null,
      isPublic,
    });

    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Please check your input");
      return;
    }

    setIsSubmitting(true);
    try {
      const created = await createReadingList(parsed.data);
      setMyLists((prev) => [created, ...prev]);
      if (created.isPublic) {
        setPublicLists((prev) => [created, ...prev]);
      }
      setTitle("");
      setDescription("");
      setIsPublic(true);
      setShowCreateForm(false);
      setTab("mine");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to create list");
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleRefreshPublic(): Promise<void> {
    setError(null);
    try {
      const rows = await fetchPublicLists();
      setPublicLists(rows);
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : "Failed to refresh public lists"
      );
    }
  }

  const displayedLists = tab === "public" ? publicLists : myLists;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => {
              setTab("public");
              void handleRefreshPublic();
            }}
            className={`rounded-full border px-4 py-1.5 text-xs font-medium transition ${
              tab === "public"
                ? "border-indigo-500 bg-indigo-500/20 text-indigo-300"
                : "border-slate-700 bg-slate-950 text-slate-300 hover:border-slate-500"
            }`}
          >
            Public Lists
          </button>
          {user && (
            <button
              type="button"
              onClick={() => setTab("mine")}
              className={`rounded-full border px-4 py-1.5 text-xs font-medium transition ${
                tab === "mine"
                  ? "border-indigo-500 bg-indigo-500/20 text-indigo-300"
                  : "border-slate-700 bg-slate-950 text-slate-300 hover:border-slate-500"
              }`}
            >
              My Lists
            </button>
          )}
        </div>

        {user ? (
          <button
            type="button"
            onClick={() => setShowCreateForm((prev) => !prev)}
            className="rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-medium text-white transition hover:bg-indigo-500"
          >
            {showCreateForm ? "Cancel" : "+ Create List"}
          </button>
        ) : (
          <Link
            href="/login"
            className="text-xs font-medium text-indigo-400 hover:text-indigo-300"
          >
            Log in to create lists →
          </Link>
        )}
      </div>

      {showCreateForm && user && (
        <form
          onSubmit={(e) => void handleCreateSubmit(e)}
          className="space-y-4 rounded-xl border border-slate-800 bg-slate-900/70 p-5"
        >
          <h2 className="text-sm font-semibold text-white">
            Create a new reading list
          </h2>

          <div>
            <label
              htmlFor="list-title"
              className="mb-1 block text-xs font-medium text-slate-300"
            >
              Title
            </label>
            <input
              id="list-title"
              type="text"
              required
              minLength={2}
              maxLength={140}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Best Kingdom Building LitRPGs"
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="list-description"
              className="mb-1 block text-xs font-medium text-slate-300"
            >
              Description (optional)
            </label>
            <textarea
              id="list-description"
              rows={3}
              maxLength={1000}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What ties these novels together?"
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <label className="flex items-center gap-2 text-xs text-slate-300">
            <input
              type="checkbox"
              checked={isPublic}
              onChange={(e) => setIsPublic(e.target.checked)}
              className="rounded border-slate-600 bg-slate-950 text-indigo-600 focus:ring-indigo-500"
            />
            <span>Make this list public so other readers can view it</span>
          </label>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={isSubmitting}
              className="rounded-lg bg-indigo-600 px-4 py-1.5 text-xs font-medium text-white transition hover:bg-indigo-500 disabled:opacity-50"
            >
              {isSubmitting ? "Creating..." : "Create list"}
            </button>
          </div>
        </form>
      )}

      {error && (
        <p className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-4 py-2 text-xs text-rose-300">
          {error}
        </p>
      )}

      {tab === "mine" && isLoadingMine ? (
        <p className="text-sm text-slate-400">Loading your lists...</p>
      ) : displayedLists.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-800 p-10 text-center text-sm text-slate-400">
          {tab === "mine"
            ? "You haven't created any lists yet."
            : "No public lists have been shared yet."}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {displayedLists.map((list) => (
            <Link
              key={list.id}
              href={`/lists/${list.id}`}
              className="flex flex-col justify-between rounded-xl border border-slate-800 bg-slate-900/60 p-5 transition hover:border-indigo-500/60"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-lg font-semibold text-white">
                    {list.title}
                  </h3>
                  <span
                    className={`shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-medium ${
                      list.isPublic
                        ? "border-emerald-500/30 bg-emerald-500/15 text-emerald-300"
                        : "border-slate-700 bg-slate-800 text-slate-300"
                    }`}
                  >
                    {list.isPublic ? "Public" : "Private"}
                  </span>
                </div>
                {list.description && (
                  <p className="mt-2 line-clamp-2 text-sm text-slate-400">
                    {list.description}
                  </p>
                )}
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-slate-800/80 pt-3 text-xs text-slate-400">
                <span>by {list.username}</span>
                <span>
                  <strong className="text-slate-200">{list.itemCount}</strong>{" "}
                  {list.itemCount === 1 ? "novel" : "novels"}
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}