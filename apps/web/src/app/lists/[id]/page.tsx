import { notFound } from "next/navigation";
import { ListDetailView } from "@/features/lists/ListDetailView";

interface ListDetailPageProps {
  params: Promise<{ id: string }>;
}

export default async function ListDetailPage({ params }: ListDetailPageProps) {
  const { id } = await params;
  const listId = Number.parseInt(id, 10);

  if (Number.isNaN(listId) || listId <= 0) {
    notFound();
  }

  return (
    <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
      <ListDetailView listId={listId} />
    </main>
  );
}