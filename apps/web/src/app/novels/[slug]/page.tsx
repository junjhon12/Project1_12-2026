import Link from "next/link";
import { notFound } from "next/navigation";
import type { NovelStatus } from "@project1/shared";
import { ReviewsSection } from "@/features/reviews/ReviewsSection";
import { TrackNovelButton } from "@/features/tracker/TrackNovelButton";
import { fetchNovelBySlug, fetchReviewsForNovel } from "@/lib/api";
import { AddToListButton } from "@/features/lists/AddToListButton";

interface NovelDetailPageProps {
  params: Promise<{ slug: string }>;
}

const STATUS_STYLES: Record<NovelStatus, string> = {
  ongoing: "bg-sky-500/15 text-sky-300 border-sky-500/30",
  completed: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
  hiatus: "bg-amber-500/15 text-amber-300 border-amber-500/30",
  dropped: "bg-rose-500/15 text-rose-300 border-rose-500/30",
};

export default async function NovelDetailPage({
  params,
}: NovelDetailPageProps) {
  const { slug } = await params;
  const novel = await fetchNovelBySlug(slug);

  if (!novel) {
    notFound();
  }

  const reviews = await fetchReviewsForNovel(novel.id);

  return (
    <main className="mx-auto max-w-4xl space-y-8 px-4 py-8 sm:px-6">
      <div>
        <Link
          href="/"
          className="text-xs font-medium text-slate-400 transition hover:text-indigo-300"
        >
          ← Back to Discovery
        </Link>
      </div>

      <article className="rounded-xl border border-slate-800 bg-slate-900/70 p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-white">
              {novel.title}
            </h1>
            <p className="mt-1 text-sm text-slate-400">
              by <span className="text-slate-200">{novel.authorName}</span> ·{" "}
              <span>{novel.sourcePlatform}</span>
            </p>
          </div>

          <span
            className={`rounded-full border px-3 py-1 text-xs font-medium capitalize ${STATUS_STYLES[novel.status]}`}
          >
            {novel.status}
          </span>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-6 text-sm text-slate-300">
          <span>
            ★ <strong className="text-amber-300">{novel.averageRating}</strong>{" "}
            <span className="text-slate-500">
              ({novel.ratingCount} ratings)
            </span>
          </span>
          <span>
            <strong className="text-white">
              {novel.chapterCount.toLocaleString()}
            </strong>{" "}
            chapters
          </span>
        </div>

        <p className="mt-5 whitespace-pre-line text-sm leading-relaxed text-slate-200">
          {novel.synopsis}
        </p>

        <div className="mt-5 flex flex-wrap gap-2">
          {novel.tags.map((tag) => (
            <Link
              key={tag.id}
              href={`/?includeTags=${encodeURIComponent(tag.slug)}`}
              className="rounded-md border border-slate-700/80 bg-slate-950 px-2.5 py-1 text-xs text-slate-300 transition hover:border-indigo-500 hover:text-indigo-300"
            >
              {tag.name}
            </Link>
          ))}
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-slate-800 pt-4">
          <div className="flex flex-wrap items-center gap-3">
            <TrackNovelButton novelId={novel.id} />
            <AddToListButton novelId={novel.id} />
          </div>
          <a
            href={novel.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-lg bg-indigo-600 px-4 py-2 text-xs font-medium text-white transition hover:bg-indigo-500"
          >
            Read on {novel.sourcePlatform} →
          </a>
        </div>
      </article>

      <ReviewsSection novelId={novel.id} initialReviews={reviews} />
    </main>
  );
}