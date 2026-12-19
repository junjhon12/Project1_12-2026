import { ListsDirectory } from "@/features/lists/ListsDirectory";
import { fetchPublicLists } from "@/lib/api";

export default async function ListsPage() {
  const publicLists = await fetchPublicLists();

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <header className="mb-6">
        <h1 className="text-3xl font-bold tracking-tight text-white">
          Reading Lists
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          Browse curated web novel recommendations or create your own public and
          private shelves.
        </p>
      </header>
      <ListsDirectory initialPublicLists={publicLists} />
    </main>
  );
}