"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { UpdateListInputSchema, type ListDetailDTO } from "@project1/shared";
import { useAuth } from "@/features/auth/AuthContext";
import {
  deleteReadingList,
  fetchListDetail,
  removeNovelFromList,
  updateReadingList,
} from "@/lib/api";

interface ListDetailViewProps {
  listId: number;
}

export function ListDetailView({ listId }: ListDetailViewProps) {
  const router = useRouter();
  const { user } = useAuth();

  const [list, setList] = useState<ListDetailDTO | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [isEditing, setIsEditing] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [isPublic, setIsPublic] = useState(true);
  const [isBusy, setIsBusy] = useState(false);

  const loadList = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const detail = await fetchListDetail(listId);
      setList(detail);
      if (detail) {
        setTitle(detail.title);
        setDescription(detail.description ?? "");
        setIsPublic(detail.isPublic);
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to load list");
    } finally {
      setIsLoading(false);
    }
  }, [listId]);

  useEffect(() => {
    void loadList();
  }, [loadList]);

  async function handleSaveEdit(e: FormEvent<HTMLFormElement>): Promise<void> {
    e.preventDefault();
    setError(null);

    const parsed = UpdateListInputSchema.safeParse({
      title,
      description: description.trim().length > 0 ? description.trim() : null,
      isPublic,
    });

    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Please check your input");
      return;
    }

    setIsBusy(true);
    try {
      const updated = await updateReadingList(listId, parsed.data);
      setList((prev) =>
        prev
          ? {
              ...prev,
              title: updated.title,
              description: updated.description,
              isPublic: updated.isPublic,
            }
          : prev
      );
      setIsEditing(false);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to update list");
    } finally {
      setIsBusy(false);
    }
  }

  async function handleDeleteList(): Promise<void> {
    setIsBusy(true);
    setError(null);
    try {
      await deleteReadingList(listId);
      router.push("/lists");
      router.refresh();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to delete list");
      setIsBusy(false);
    }
  }

  async function handleRemoveItem(novelId: number): Promise<void> {
    setIsBusy(true);
    setError(null);
    try {
      await removeNovelFromList(listId, novelId);
      setList((prev) =>
        prev
          ? {
              ...prev,
              itemCount: Math.max(0, prev.itemCount - 1),
              items: prev.items.filter((item) => item.novelId !== novelId),
            }
          : prev
      );
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to remove novel");
    } finally {
      setIsBusy(false);
    }
  }

  if (isLoading) {
    return <p className="text-sm text-slate-400">Loading list...</p>;
  }

  if (!list) {
    return (
      <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-10 text-center">
        <p className="text-base font-medium text-white">
          List not found or private
        </p>
        <p className="mt-1 text-sm text-slate-400">
          This list may have been deleted or set to private by its owner.
        </p>
        <Link
          href="/lists"
          className="mt-4 inline-block text-sm font-medium text-indigo-400 hover:text-indigo-300"
        >
          ← Back to Reading Lists
        </Link>
      </div>
    );
  }

  const isOwner = user?.id === list.userId;

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/lists"
          className="text-xs font-medium text-slate-400 transition hover:text-indigo-300"
        >
          ← Back to Reading Lists
        </Link>
      </div>

      <section className="rounded-xl border border-slate-800 bg-slate-900/70 p-6">
        {isEditing ? (
          <form onSubmit={(e) => void handleSaveEdit(e)} className="space-y-4">
            <input
              type="text"
              required
              minLength={2}
              maxLength={140}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-lg font-semibold text-white focus:border-indigo-500 focus:outline-none"
            />
            <textarea
              rows={3}
              maxLength={1000}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="List description (optional)"
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-200 focus:border-indigo-500 focus:outline-none"
            />
            <label className="flex items-center gap-2 text-xs text-slate-300">
              <input
                type="checkbox"
                checked={isPublic}
                onChange={(e) => setIsPublic(e.target.checked)}
                className="rounded border-slate-600 bg-slate-950 text-indigo-600"
              />
              <span>Public list</span>
            </label>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="rounded-lg border border-slate-700 px-3 py-1.5 text-xs text-slate-300 hover:border-slate-500"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isBusy}
                className="rounded-lg bg-indigo-600 px-4 py-1.5 text-xs font-medium text-white hover:bg-indigo-500 disabled:opacity-50"
              >
                Save changes
              </button>
            </div>
          </form>
        ) : (
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-2.5">
                <h1 className="text-2xl font-bold text-white">{list.title}</h1>
                <span
                  className={`rounded-full border px-2 py-0.5 text-[10px] font-medium ${
                    list.isPublic
                      ? "border-emerald-500/30 bg-emerald-500/15 text-emerald-300"
                      : "border-slate-700 bg-slate-800 text-slate-300"
                  }`}
                >
                  {list.isPublic ? "Public" : "Private"}
                </span>
              </div>
              <p className="mt-1 text-xs text-slate-400">
                Curated by{" "}
                <strong className="text-slate-200">{list.username}</strong> ·{" "}
                {list.itemCount} {list.itemCount === 1 ? "novel" : "novels"}
              </p>
              {list.description && (
                <p className="mt-3 text-sm leading-relaxed text-slate-300">
                  {list.description}
                </p>
              )}
            </div>

            {isOwner && (
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setIsEditing(true)}
                  className="rounded-lg border border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-slate-500"
                >
                  Edit
                </button>
                <button
                  type="button"
                  disabled={isBusy}
                  onClick={() => void handleDeleteList()}
                  className="rounded-lg border border-slate-700 px-3 py-1.5 text-xs font-medium text-rose-300 hover:border-rose-500/60 disabled:opacity-50"
                >
                  Delete list
                </button>
              </div>
            )}
          </div>
        )}
      </section>

      {error && (
        <p className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-4 py-2 text-xs text-rose-300">
          {error}
        </p>
      )}

      {list.items.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-800 p-10 text-center text-sm text-slate-400">
          This list doesn&apos;t have any novels yet.{" "}
          <Link href="/" className="text-indigo-400 hover:text-indigo-300">
            Browse novels to add some →
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {list.items.map((item) => (
            <article
              key={item.novelId}
              className="flex flex-col gap-3 rounded-xl border border-slate-800 bg-slate-900/60 p-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div>
                <h2 className="text-base font-semibold text-white">
                  <Link
                    href={`/novels/${item.novel.slug}`}
                    className="transition hover:text-indigo-300"
                  >
                    {item.novel.title}
                  </Link>
                </h2>
                <p className="text-xs text-slate-400">
                  by {item.novel.authorName} · {item.novel.sourcePlatform} · ★{" "}
                  <span className="text-amber-300">
                    {item.novel.averageRating}
                  </span>{" "}
                  · {item.novel.chapterCount.toLocaleString()} ch.
                </p>
                {item.note && (
                  <p className="mt-2 rounded-md border border-slate-800 bg-slate-950/70 px-3 py-1.5 text-xs text-slate-300">
                    {item.note}
                  </p>
                )}
              </div>

              <div className="flex shrink-0 items-center gap-2">
                <a
                  href={item.novel.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs font-medium text-indigo-400 hover:text-indigo-300"
                >
                  Open source →
                </a>
                {isOwner && (
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => void handleRemoveItem(item.novelId)}
                    className="rounded-lg border border-slate-700 px-2.5 py-1 text-xs text-slate-400 transition hover:border-rose-500/60 hover:text-rose-300 disabled:opacity-50"
                  >
                    Remove
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}