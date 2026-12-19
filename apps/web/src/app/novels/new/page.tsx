import { SubmitNovelForm } from "@/features/discovery/SubmitNovelForm";
import { fetchAllTags } from "@/lib/api";

export default async function SubmitNovelPage() {
  const allTags = await fetchAllTags();

  return (
    <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
      <header className="mb-6">
        <h1 className="text-3xl font-bold tracking-tight text-white">
          Submit a Novel
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          Add a web novel from any platform so others can discover and track it.
        </p>
      </header>
      <SubmitNovelForm allTags={allTags} />
    </main>
  );
}