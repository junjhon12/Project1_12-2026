"use client";

import { useState, type FormEvent } from "react";
import {
  NovelSortSchema,
  NovelStatusSchema,
  type NovelSearchQuery,
  type NovelSort,
  type NovelStatus,
  type TagCategory,
  type TagDTO,
} from "@project1/shared";
import { cycleTagFilter, getTagFilterState } from "./filterUrl";

interface FilterBarProps {
  tags: TagDTO[];
  filters: NovelSearchQuery;
  onUpdateFilters: (next: Partial<NovelSearchQuery>) => void;
  onResetFilters: () => void;
}

const CATEGORY_LABELS: Record<TagCategory, string> = {
  genre: "Genres",
  trope: "Tropes",
  warning: "Content Warnings",
};

export function FilterBar({
  tags,
  filters,
  onUpdateFilters,
  onResetFilters,
}: FilterBarProps) {
  const [searchInput, setSearchInput] = useState(filters.q ?? "");
  const [chaptersInput, setChaptersInput] = useState(
    filters.minChapters !== undefined ? String(filters.minChapters) : ""
  );

  const groupedTags: Record<TagCategory, TagDTO[]> = {
    genre: [],
    trope: [],
    warning: [],
  };

  for (const tag of tags) {
    groupedTags[tag.category].push(tag);
  }

  function handleSearchSubmit(e: FormEvent<HTMLFormElement>): void {
    e.preventDefault();
    const trimmed = searchInput.trim();
    const parsedChapters = Number.parseInt(chaptersInput, 10);
    onUpdateFilters({
      q: trimmed.length > 0 ? trimmed : undefined,
      minChapters:
        !Number.isNaN(parsedChapters) && parsedChapters >= 0
          ? parsedChapters
          : undefined,
      page: 1,
    });
  }

  function handleStatusChange(raw: string): void {
    if (raw === "") {
      onUpdateFilters({ status: undefined, page: 1 });
      return;
    }
    const parsed = NovelStatusSchema.safeParse(raw);
    if (parsed.success) {
      onUpdateFilters({ status: parsed.data satisfies NovelStatus, page: 1 });
    }
  }

  function handleSortChange(raw: string): void {
    const parsed = NovelSortSchema.safeParse(raw);
    if (parsed.success) {
      onUpdateFilters({ sort: parsed.data satisfies NovelSort, page: 1 });
    }
  }

  function handleTagClick(slug: string): void {
    const nextTags = cycleTagFilter(
      slug,
      filters.includeTags,
      filters.excludeTags
    );
    onUpdateFilters({ ...nextTags, page: 1 });
  }

  function handleClearAll(): void {
    setSearchInput("");
    setChaptersInput("");
    onResetFilters();
  }

  const hasActiveFilters =
    Boolean(filters.q) ||
    filters.includeTags.length > 0 ||
    filters.excludeTags.length > 0 ||
    filters.status !== undefined ||
    filters.minChapters !== undefined ||
    filters.sort !== "rating";

  return (
    <section className="rounded-xl border border-slate-800 bg-slate-900/70 p-5">
      <form
        onSubmit={handleSearchSubmit}
        className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5"
      >
        <input
          type="text"
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          placeholder="Search title, author, synopsis..."
          className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 placeholder-slate-500 focus:border-indigo-500 focus:outline-none sm:col-span-2"
        />

        <select
          aria-label="Publication status"
          value={filters.status ?? ""}
          onChange={(e) => handleStatusChange(e.target.value)}
          className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 focus:border-indigo-500 focus:outline-none"
        >
          <option value="">All Statuses</option>
          <option value="ongoing">Ongoing</option>
          <option value="completed">Completed</option>
          <option value="hiatus">Hiatus</option>
          <option value="dropped">Dropped</option>
        </select>

        <input
          type="number"
          min={0}
          value={chaptersInput}
          onChange={(e) => setChaptersInput(e.target.value)}
          placeholder="Min chapters (e.g. 100)"
          className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
        />

        <div className="flex gap-2">
          <select
            aria-label="Sort order"
            value={filters.sort}
            onChange={(e) => handleSortChange(e.target.value)}
            className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 focus:border-indigo-500 focus:outline-none"
          >
            <option value="rating">Highest Rated</option>
            <option value="chapters">Most Chapters</option>
            <option value="recent">Recently Updated</option>
            <option value="title">Title (A–Z)</option>
          </select>

          <button
            type="submit"
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-indigo-500"
          >
            Apply
          </button>
        </div>
      </form>

      <div className="mt-5 space-y-3 border-t border-slate-800 pt-4">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
          <span>
            Click tags to cycle:{" "}
            <strong className="text-emerald-400">+ Include</strong> →{" "}
            <strong className="text-rose-400">- Exclude</strong> → Neutral
          </span>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={handleClearAll}
              className="font-medium text-indigo-400 hover:text-indigo-300"
            >
              Reset all filters
            </button>
          )}
        </div>

        {(["genre", "trope", "warning"] as const).map((category) => (
          <div key={category} className="flex flex-wrap items-center gap-2">
            <span className="w-32 text-xs font-semibold uppercase tracking-wider text-slate-400">
              {CATEGORY_LABELS[category]}
            </span>
            <div className="flex flex-wrap gap-1.5">
              {groupedTags[category].map((tag) => {
                const state = getTagFilterState(
                  tag.slug,
                  filters.includeTags,
                  filters.excludeTags
                );

                const pillStyle =
                  state === "include"
                    ? "border-emerald-500/60 bg-emerald-500/20 text-emerald-300"
                    : state === "exclude"
                      ? "border-rose-500/60 bg-rose-500/20 text-rose-300 line-through"
                      : "border-slate-700 bg-slate-950 text-slate-300 hover:border-slate-500";

                const prefix =
                  state === "include" ? "+ " : state === "exclude" ? "− " : "";

                return (
                  <button
                    key={tag.id}
                    type="button"
                    onClick={() => handleTagClick(tag.slug)}
                    className={`rounded-full border px-3 py-1 text-xs font-medium transition ${pillStyle}`}
                  >
                    {prefix}
                    {tag.name}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}