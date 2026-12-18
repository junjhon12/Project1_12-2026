"use client";

import { useState } from "react";
import Link from "next/link";
import { useAuth } from "@/features/auth/AuthContext";
import { incrementTrackerChapter } from "@/lib/api";

interface TrackNovelButtonProps {
  novelId: number;
}

export function TrackNovelButton({ novelId }: TrackNovelButtonProps) {
  const { user } = useAuth();
  const [chapter, setChapter] = useState<number | null>(null);
  const [isBusy, setIsBusy] = useState(false);

  if (!user) {
    return (
      <Link
        href="/login"
        className="text-xs font-medium text-slate-400 transition hover:text-indigo-300"
      >
        Log in to track
      </Link>
    );
  }

  async function handleQuickTrack(): Promise<void> {
    setIsBusy(true);
    try {
      const updated = await incrementTrackerChapter(novelId);
      setChapter(updated.currentChapter);
    } finally {
      setIsBusy(false);
    }
  }

  return (
    <button
      type="button"
      disabled={isBusy}
      onClick={() => void handleQuickTrack()}
      className="rounded-md border border-emerald-500/40 bg-emerald-500/15 px-2.5 py-1 text-xs font-medium text-emerald-300 transition hover:bg-emerald-500/25 disabled:opacity-50"
    >
      {chapter !== null ? `Tracked · Ch. ${chapter} (+1)` : "+ Track / Ch. 1"}
    </button>
  );
}