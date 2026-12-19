"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import type { ListSummaryDTO } from "@project1/shared";
import { useAuth } from "@/features/auth/AuthContext";
import { addNovelToList, fetchMyLists } from "@/lib/api";

interface AddToListButtonProps {
  novelId: number;
}

export function AddToListButton({ novelId }: AddToListButtonProps) {
  const { user } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [lists, setLists] = useState<ListSummaryDTO[]>([]);
  const [selectedListId, setSelectedListId] = useState<number | "">("");
  const [note, setNote] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  if (!user) return null;

  async function handleToggle(): Promise<void> {
    const nextOpen = !isOpen;
    setIsOpen(nextOpen);
    setFeedback(null);
    setError(null);

    if (nextOpen && lists.length === 0) {
      setIsLoading(true);
      try {
        const mine = await fetchMyLists();
        setLists(mine);
        if (mine[0]) {
          setSelectedListId(mine[0].id);
        }
      } catch (err: unknown) {
        setError(
          err instanceof Error ? err.message : "Failed to load your lists"
        );
      } finally {
        setIsLoading(false);
      }
    }
  }

  async function handleSave(e: FormEvent<HTMLFormElement>): Promise<void> {
    e.preventDefault();
    if (selectedListId === "") return;

    setIsSaving(true);
    setError(null);
    setFeedback(null);

    try {
      await addNovelToList(selectedListId, {
        novelId,
        note: note.trim().length > 0 ? note.trim() : null,
      });
      setFeedback("Added to list!");
      setNote("");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to save");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => void handleToggle()}
        className="rounded-md border border-slate-700 bg-slate-950 px-2.5 py-1 text-xs font-medium text-slate-200 transition hover:border-indigo-500 hover:text-indigo-300"
      >
        + Add to list
      </button>

      {isOpen && (
        <div className="absolute left-0 top-9 z-20 w-72 rounded-xl border border-slate-700 bg-slate-900 p-4 shadow-xl">
          {isLoading ? (
            <p className="text-xs text-slate-400">Loading your lists...</p>
          ) : lists.length === 0 ? (
            <p className="text-xs text-slate-300">
              No lists yet.{" "}
              <Link
                href="/lists"
                className="font-medium text-indigo-400 hover:text-indigo-300"
              >
                Create one first →
              </Link>
            </p>
          ) : (
            <form onSubmit={(e) => void handleSave(e)} className="space-y-3">
              <select
                value={selectedListId}
                onChange={(e) =>
                  setSelectedListId(Number.parseInt(e.target.value, 10))
                }
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-white focus:border-indigo-500 focus:outline-none"
              >
                {lists.map((list) => (
                  <option key={list.id} value={list.id}>
                    {list.title} ({list.isPublic ? "Public" : "Private"})
                  </option>
                ))}
              </select>

              <input
                type="text"
                maxLength={500}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Optional note..."
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
              />

              {error && <p className="text-xs text-rose-300">{error}</p>}
              {feedback && (
                <p className="text-xs text-emerald-300">{feedback}</p>
              )}

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="rounded-md border border-slate-700 px-2.5 py-1 text-xs text-slate-300"
                >
                  Close
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="rounded-md bg-indigo-600 px-3 py-1 text-xs font-medium text-white hover:bg-indigo-500 disabled:opacity-50"
                >
                  {isSaving ? "Saving..." : "Save"}
                </button>
              </div>
            </form>
          )}
        </div>
      )}
    </div>
  );
}