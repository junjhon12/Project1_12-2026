import Link from "next/link";
import { notFound } from "next/navigation";
import { fetchUserProfile } from "@/lib/api";

interface UserProfilePageProps {
  params: Promise<{ username: string }>;
}

export default async function UserProfilePage({
  params,
}: UserProfilePageProps) {
  const { username } = await params;
  const profile = await fetchUserProfile(username);

  if (!profile) {
    notFound();
  }

  const joinedDate = new Date(profile.user.createdAt).toLocaleDateString(
    "en-US",
    { year: "numeric", month: "long", day: "numeric" }
  );

  const statCards = [
    { label: "Total Tracked", value: profile.stats.totalTracked },
    { label: "Chapters Read", value: profile.stats.chaptersRead.toLocaleString() },
    { label: "Reading", value: profile.stats.reading },
    { label: "Completed", value: profile.stats.completed },
    { label: "Plan to Read", value: profile.stats.planToRead },
    { label: "On Hold", value: profile.stats.onHold },
  ];

  return (
    <main className="mx-auto max-w-4xl space-y-8 px-4 py-8 sm:px-6">
      <section className="rounded-xl border border-slate-800 bg-slate-900/70 p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-white">
              {profile.user.username}
            </h1>
            <p className="mt-1 text-sm text-slate-400">
              Member since {joinedDate}
            </p>
          </div>
          <span className="rounded-full border border-indigo-500/40 bg-indigo-500/15 px-3 py-1 text-xs font-medium capitalize text-indigo-300">
            {profile.user.role}
          </span>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-6">
          {statCards.map((card) => (
            <div
              key={card.label}
              className="rounded-lg border border-slate-800 bg-slate-950/70 p-3 text-center"
            >
              <p className="text-lg font-bold text-white">{card.value}</p>
              <p className="text-[11px] text-slate-400">{card.label}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="border-b border-slate-800 pb-2 text-xl font-semibold text-white">
          Public Lists ({profile.publicLists.length})
        </h2>

        {profile.publicLists.length === 0 ? (
          <p className="rounded-xl border border-dashed border-slate-800 p-6 text-center text-sm text-slate-400">
            No public lists shared yet.
          </p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {profile.publicLists.map((list) => (
              <Link
                key={list.id}
                href={`/lists/${list.id}`}
                className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 transition hover:border-indigo-500/60"
              >
                <h3 className="font-semibold text-white">{list.title}</h3>
                {list.description && (
                  <p className="mt-1 line-clamp-2 text-xs text-slate-400">
                    {list.description}
                  </p>
                )}
                <p className="mt-3 text-xs text-slate-400">
                  <strong className="text-slate-200">{list.itemCount}</strong>{" "}
                  {list.itemCount === 1 ? "novel" : "novels"}
                </p>
              </Link>
            ))}
          </div>
        )}
      </section>

      <section className="space-y-4">
        <h2 className="border-b border-slate-800 pb-2 text-xl font-semibold text-white">
          Reviews ({profile.reviews.length})
        </h2>

        {profile.reviews.length === 0 ? (
          <p className="rounded-xl border border-dashed border-slate-800 p-6 text-center text-sm text-slate-400">
            No reviews written yet.
          </p>
        ) : (
          <div className="space-y-3">
            {profile.reviews.map((review) => {
              const formattedDate = new Date(
                review.createdAt
              ).toLocaleDateString("en-US", {
                year: "numeric",
                month: "short",
                day: "numeric",
              });

              return (
                <article
                  key={review.id}
                  className="rounded-xl border border-slate-800 bg-slate-900/50 p-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <Link
                        href={`/novels/${review.novel.slug}`}
                        className="font-semibold text-white transition hover:text-indigo-300"
                      >
                        {review.novel.title}
                      </Link>
                      <span className="ml-2 text-xs text-slate-500">
                        · {formattedDate}
                      </span>
                    </div>
                    <span className="rounded-md border border-amber-500/30 bg-amber-500/15 px-2 py-0.5 text-xs font-semibold text-amber-300">
                      ★ {review.rating} / 10
                    </span>
                  </div>
                  <p className="mt-2 whitespace-pre-line text-sm text-slate-300">
                    {review.body}
                  </p>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
}