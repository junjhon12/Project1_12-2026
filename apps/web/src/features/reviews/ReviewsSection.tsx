"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { UpsertReviewInputSchema, type ReviewDTO } from "@project1/shared";
import { useAuth } from "@/features/auth/AuthContext";
import { deleteReview, upsertReview } from "@/lib/api";

interface ReviewsSectionProps {
  novelId: number;
  initialReviews: ReviewDTO[];
}

export function ReviewsSection({
  novelId,
  initialReviews,
}: ReviewsSectionProps) {
  const router = useRouter();
  const { user, isLoading: authLoading } = useAuth();

  const [reviews, setReviews] = useState<ReviewDTO[]>(initialReviews);
  const existingUserReview = user
    ? reviews.find((r) => r.userId === user.id)
    : undefined;

  const [rating, setRating] = useState<number>(existingUserReview?.rating ?? 8);
  const [body, setBody] = useState<string>(existingUserReview?.body ?? "");
  const [isEditing, setIsEditing] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const showForm = Boolean(user) && (!existingUserReview || isEditing);

  function handleStartEdit(): void {
    if (!existingUserReview) return;
    setRating(existingUserReview.rating);
    setBody(existingUserReview.body);
    setError(null);
    setIsEditing(true);
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>): Promise<void> {
    e.preventDefault();
    setError(null);

    const parsed = UpsertReviewInputSchema.safeParse({ rating, body });
    if (!parsed.success) {
      setError(
        parsed.error.issues[0]?.message ?? "Please check your review input"
      );
      return;
    }

    setIsSubmitting(true);
    try {
      const saved = await upsertReview(novelId, parsed.data);
      setReviews((prev) => {
        const filtered = prev.filter((r) => r.userId !== saved.userId);
        return [saved, ...filtered];
      });
      setIsEditing(false);
      router.refresh();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to save review");
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleDelete(): Promise<void> {
    if (!user) return;
    setError(null);
    setIsSubmitting(true);
    try {
      await deleteReview(novelId);
      setReviews((prev) => prev.filter((r) => r.userId !== user.id));
      setRating(8);
      setBody("");
      setIsEditing(false);
      router.refresh();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to delete review");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section className="space-y-6">
      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
        <h2 className="text-xl font-semibold text-white">
          Reviews ({reviews.length})
        </h2>
        {!authLoading && user && existingUserReview && !isEditing && (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleStartEdit}
              className="rounded-lg border border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:border-slate-500"
            >
              Edit my review
            </button>
            <button
              type="button"
              disabled={isSubmitting}
              onClick={() => void handleDelete()}
              className="rounded-lg border border-slate-700 px-3 py-1.5 text-xs font-medium text-rose-300 transition hover:border-rose-500/60 disabled:opacity-50"
            >
              Delete
            </button>
          </div>
        )}
      </div>

      {!authLoading && !user && (
        <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-5 text-sm text-slate-300">
          <Link
            href="/login"
            className="font-medium text-indigo-400 hover:text-indigo-300"
          >
            Log in
          </Link>{" "}
          or{" "}
          <Link
            href="/register"
            className="font-medium text-indigo-400 hover:text-indigo-300"
          >
            create an account
          </Link>{" "}
          to rate and review this novel.
        </div>
      )}

      {showForm && (
        <form
          onSubmit={(e) => void handleSubmit(e)}
          className="space-y-4 rounded-xl border border-slate-800 bg-slate-900/70 p-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-sm font-semibold text-white">
              {existingUserReview ? "Update your review" : "Write a review"}
            </h3>

            <label className="flex items-center gap-2 text-xs text-slate-300">
              <span>Rating</span>
              <select
                value={rating}
                onChange={(e) => setRating(Number.parseInt(e.target.value, 10))}
                className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-white focus:border-indigo-500 focus:outline-none"
              >
                {[10, 9, 8, 7, 6, 5, 4, 3, 2, 1].map((n) => (
                  <option key={n} value={n}>
                    {n} / 10
                  </option>
                ))}
              </select>
            </label>
          </div>

          <textarea
            rows={4}
            required
            minLength={10}
            maxLength={2000}
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="Share your thoughts on pacing, world-building, characters, or translation quality (at least 10 characters)..."
            className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
          />

          {error && (
            <p className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs text-rose-300">
              {error}
            </p>
          )}

          <div className="flex items-center justify-end gap-2">
            {existingUserReview && (
              <button
                type="button"
                onClick={() => {
                  setIsEditing(false);
                  setError(null);
                }}
                className="rounded-lg border border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-300 hover:border-slate-500"
              >
                Cancel
              </button>
            )}
            <button
              type="submit"
              disabled={isSubmitting}
              className="rounded-lg bg-indigo-600 px-4 py-1.5 text-xs font-medium text-white transition hover:bg-indigo-500 disabled:opacity-50"
            >
              {isSubmitting
                ? "Saving..."
                : existingUserReview
                  ? "Update review"
                  : "Post review"}
            </button>
          </div>
        </form>
      )}

      {reviews.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-800 p-8 text-center text-sm text-slate-400">
          No reviews yet. Be the first reader to share a review.
        </div>
      ) : (
        <div className="space-y-3">
          {reviews.map((review) => {
            const formattedDate = new Date(review.createdAt).toLocaleDateString(
              "en-US",
              { year: "numeric", month: "short", day: "numeric" }
            );
            const isOwnReview = user?.id === review.userId;

            return (
              <article
                key={review.id}
                className="rounded-xl border border-slate-800 bg-slate-900/50 p-5"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2 text-sm">
                    <span className="font-semibold text-white">
                      {review.username}
                    </span>
                    {isOwnReview && (
                      <span className="rounded-full border border-indigo-500/40 bg-indigo-500/15 px-2 py-0.5 text-[10px] font-medium text-indigo-300">
                        You
                      </span>
                    )}
                    <span className="text-xs text-slate-500">
                      · {formattedDate}
                    </span>
                  </div>

                  <span className="rounded-md border border-amber-500/30 bg-amber-500/15 px-2.5 py-0.5 text-xs font-semibold text-amber-300">
                    ★ {review.rating} / 10
                  </span>
                </div>

                <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-slate-300">
                  {review.body}
                </p>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}