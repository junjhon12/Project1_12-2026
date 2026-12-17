import { NovelSearchQuerySchema } from "@project1/shared";
import { DiscoveryCatalog } from "@/features/discovery/DiscoveryCatalog";
import { fetchAllTags, fetchNovels } from "@/lib/api";

interface HomePageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function HomePage({ searchParams }: HomePageProps) {
  const resolvedParams = await searchParams;
  const parsed = NovelSearchQuerySchema.safeParse(resolvedParams);
  const filters = parsed.success
    ? parsed.data
    : NovelSearchQuerySchema.parse({});

  const [tags, novelsData] = await Promise.all([
    fetchAllTags(),
    fetchNovels(filters),
  ]);

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <header className="mb-6">
        <h1 className="text-3xl font-bold tracking-tight text-white">
          WebNovel Tracker
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          Discover web fiction with multi-tag include/exclude filtering and
          track your reading progress across platforms.
        </p>
      </header>

      <DiscoveryCatalog tags={tags} filters={filters} data={novelsData} />
    </main>
  );
}