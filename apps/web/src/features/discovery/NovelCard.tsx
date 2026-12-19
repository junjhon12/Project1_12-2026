import type { NovelStatus, NovelSummary } from "@project1/shared";
import { TrackNovelButton } from "@/features/tracker/TrackNovelButton";
import Link from "next/link";

interface NovelCardProps {
  novel: NovelSummary;
  onTagClick: (slug: string) => void;
}

const STATUS_STYLES: Record<NovelStatus, string> = {
  ongoing: "bg-sky-500/15 text-sky-300 border-sky-500/30",
  completed: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
  hiatus: "bg-amber-500/15 text-amber-300 border-amber-500/30",
  dropped: "bg-rose-500/15 text-rose-300 border-rose-500/30",
};

export function NovelCard({ novel, onTagClick }: NovelCardProps) {
  return (
    <article className="flex flex-col justify-between rounded-xl border border-slate-800 bg-slate-900/60 p-5 transition hover:border-slate-700">
      <div>
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-white">
              <Link
                href={`/novels/${novel.slug}`}
                className="transition hover:text-indigo-300"
              >
                {novel.title}
              </Link>
            </h2>
            <p className="text-xs text-slate-400">
              by <span className="text-slate-300">{novel.authorName}</span> ·{" "}
              <span>{novel.sourcePlatform}</span>
            </p>
          </div>

          <span
            className={`shrink-0 rounded-full border px-2.5 py-0.5 text-xs font-medium capitalize ${STATUS_STYLES[novel.status]}`}
          >
            {novel.status}
          </span>
        </div>

        <div className="mt-3 flex items-center gap-4 text-xs text-slate-300">
          <span>
            ★ <strong className="text-amber-300">{novel.averageRating}</strong>{" "}
            <span className="text-slate-500">({novel.ratingCount})</span>
          </span>
          <span>
            <strong>{novel.chapterCount.toLocaleString()}</strong> chapters
          </span>
        </div>

        <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-slate-300">
          {novel.synopsis}
        </p>
      </div>

      <div className="mt-4 pt-3 border-t border-slate-800/80">
        <div className="flex flex-wrap gap-1.5">
          {novel.tags.map((tag) => (
            <button
              key={tag.id}
              type="button"
              onClick={() => onTagClick(tag.slug)}
              title={`Toggle ${tag.name} filter`}
              className="rounded-md border border-slate-700/80 bg-slate-950 px-2 py-0.5 text-xs text-slate-300 transition hover:border-indigo-500 hover:text-indigo-300"
            >
              {tag.name}
            </button>
          ))}
        </div>

        <div className="mt-3 flex items-center justify-between gap-3">
          <TrackNovelButton novelId={novel.id} />
          <a
            href={novel.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs font-medium text-indigo-400 hover:text-indigo-300"
          >
            Read on {novel.sourcePlatform} →
          </a>
        </div>
      </div>
    </article>
  );
}