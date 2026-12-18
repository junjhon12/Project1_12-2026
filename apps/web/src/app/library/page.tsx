import { LibraryView } from "@/features/tracker/LibraryView";

export default function LibraryPage() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <header className="mb-6">
        <h1 className="text-3xl font-bold tracking-tight text-white">
          My Library
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          Update reading statuses, scores, and chapter progress across sites.
        </p>
      </header>
      <LibraryView />
    </main>
  );
}