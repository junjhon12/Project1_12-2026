"use client";

import { useTransition } from "react";
import { usePathname, useRouter } from "next/navigation";
import type {
  NovelSearchQuery,
  PaginatedNovelsResponse,
  TagDTO,
} from "@project1/shared";
import { FilterBar } from "./FilterBar";
import { NovelCard } from "./NovelCard";
import { buildSearchParams, cycleTagFilter } from "./filterUrl";

interface DiscoveryCatalogProps {
  tags: TagDTO[];
  filters: NovelSearchQuery;
  data: PaginatedNovelsResponse;
}

export function DiscoveryCatalog({
  tags,
  filters,
  data,
}: DiscoveryCatalogProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [isPending, startTransition] = useTransition();

  function navigateWithFilters(nextFilters: NovelSearchQuery): void {
    const params = buildSearchParams(nextFilters);
    const query = params.toString();
    const targetUrl = query ? `${pathname}?${query}` : pathname;

    startTransition(() => {
      router.push(targetUrl, { scroll: false });
    });
  }

  function handleUpdateFilters(partial: Partial<NovelSearchQuery>): void {
    navigateWithFilters({
      ...filters,
      ...partial,
    });
  }

  function handleResetFilters(): void {
    navigateWithFilters({
      includeTags: [],
      excludeTags: [],
      sort: "rating",
      page: 1,
      limit: filters.limit,
    });
  }

  function handleCardTagClick(slug: string): void {
    const nextTags = cycleTagFilter(
      slug,
      filters.includeTags,
      filters.excludeTags
    );
    handleUpdateFilters({ ...nextTags, page: 1 });
  }

  const { items, pagination } = data;

  return (
    <div className="space-y-6">
      <FilterBar
        tags={tags}
        filters={filters}
        onUpdateFilters={handleUpdateFilters}
        onResetFilters={handleResetFilters}
      />

      <div className="flex items-center justify-between text-sm text-slate-400">
        <span>
          Showing <strong className="text-slate-200">{items.length}</strong> of{" "}
          <strong className="text-slate-200">{pagination.total}</strong> novels
        </span>
        {isPending && (
          <span className="text-xs text-indigo-400">Updating results...</span>
        )}
      </div>

      {items.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-800 p-10 text-center">
          <p className="text-base font-medium text-slate-300">
            No novels match your current tag and filter combination.
          </p>
          <p className="mt-1 text-sm text-slate-500">
            Try removing an excluded tag or lowering the minimum chapter count.
          </p>
        </div>
      ) : (
        <div
          className={`grid gap-4 transition-opacity md:grid-cols-2 ${
            isPending ? "opacity-60" : "opacity-100"
          }`}
        >
          {items.map((novel) => (
            <NovelCard
              key={novel.id}
              novel={novel}
              onTagClick={handleCardTagClick}
            />
          ))}
        </div>
      )}

      {pagination.totalPages > 1 && (
        <nav
          aria-label="Pagination"
          className="flex items-center justify-center gap-3 pt-2"
        >
          <button
            type="button"
            disabled={pagination.page <= 1}
            onClick={() => handleUpdateFilters({ page: pagination.page - 1 })}
            className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-sm text-slate-200 transition hover:border-slate-500 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Previous
          </button>

          <span className="text-sm text-slate-400">
            Page <strong className="text-slate-200">{pagination.page}</strong> of{" "}
            <strong className="text-slate-200">{pagination.totalPages}</strong>
          </span>

          <button
            type="button"
            disabled={pagination.page >= pagination.totalPages}
            onClick={() => handleUpdateFilters({ page: pagination.page + 1 })}
            className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-sm text-slate-200 transition hover:border-slate-500 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Next
          </button>
        </nav>
      )}
    </div>
  );
}