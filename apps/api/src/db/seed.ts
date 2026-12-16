import { eq } from "drizzle-orm";
import { db, pool } from "./client";
import { novelTags, novels, readingEntries, tags, users } from "./schema";

interface SeedTag {
  name: string;
  slug: string;
  category: "genre" | "trope" | "warning";
}

interface SeedNovel {
  slug: string;
  title: string;
  authorName: string;
  synopsis: string;
  status: "ongoing" | "completed" | "hiatus" | "dropped";
  chapterCount: number;
  sourcePlatform: string;
  sourceUrl: string;
  averageRating: string;
  ratingCount: number;
  tagSlugs: string[];
}

const SEED_TAGS: SeedTag[] = [
  { name: "LitRPG", slug: "litrpg", category: "genre" },
  { name: "Progression Fantasy", slug: "progression-fantasy", category: "genre" },
  { name: "Cultivation", slug: "cultivation", category: "genre" },
  { name: "Sci-Fi", slug: "sci-fi", category: "genre" },
  { name: "Slice of Life", slug: "slice-of-life", category: "genre" },
  { name: "Kingdom Building", slug: "kingdom-building", category: "trope" },
  { name: "Time Loop", slug: "time-loop", category: "trope" },
  { name: "System", slug: "system", category: "trope" },
  { name: "Weak to Strong", slug: "weak-to-strong", category: "trope" },
  { name: "Dungeon Core", slug: "dungeon-core", category: "trope" },
  { name: "Reincarnation", slug: "reincarnation", category: "trope" },
  { name: "Harem", slug: "harem", category: "warning" },
  { name: "Gore", slug: "gore", category: "warning" },
  { name: "Slow Burn", slug: "slow-burn", category: "warning" },
];

const SEED_NOVELS: SeedNovel[] = [
  {
    slug: "chronicles-of-the-ash-citadel",
    title: "Chronicles of the Ash Citadel",
    authorName: "K. Vance",
    synopsis:
      "After inheriting a ruined border fortress, an exiled quartermaster uses a logistics-focused System to rebuild walls, supply lines, and alliances.",
    status: "ongoing",
    chapterCount: 342,
    sourcePlatform: "Royal Road",
    sourceUrl: "https://www.royalroad.com/fiction/example-1",
    averageRating: "4.78",
    ratingCount: 412,
    tagSlugs: ["litrpg", "kingdom-building", "system", "slow-burn"],
  },
  {
    slug: "mother-of-iterations",
    title: "Mother of Iterations",
    authorName: "Domagoj K.",
    synopsis:
      "Trapped in a 30-day lunar reset before a continental war, an apprentice spellcrafter must master forbidden ward theory across hundreds of loops.",
    status: "completed",
    chapterCount: 108,
    sourcePlatform: "Royal Road",
    sourceUrl: "https://www.royalroad.com/fiction/example-2",
    averageRating: "4.91",
    ratingCount: 1290,
    tagSlugs: ["progression-fantasy", "time-loop", "weak-to-strong"],
  },
  {
    slug: "starforge-bureaucracy",
    title: "Starforge Bureaucracy",
    authorName: "M. Solis",
    synopsis:
      "A mid-level orbital auditor uncovers a rogue AI cultivating core worlds in deep space and decides to out-optimize it.",
    status: "ongoing",
    chapterCount: 185,
    sourcePlatform: "ScribbleHub",
    sourceUrl: "https://www.scribblehub.com/series/example-3",
    averageRating: "4.45",
    ratingCount: 178,
    tagSlugs: ["sci-fi", "progression-fantasy", "kingdom-building"],
  },
  {
    slug: "azure-peak-alchemy-pavilion",
    title: "Azure Peak Alchemy Pavilion",
    authorName: "Lin Feng",
    synopsis:
      "Reborn with a damaged meridian, a former sect botanist climbs the immortal ranks by cornering the pill market.",
    status: "completed",
    chapterCount: 860,
    sourcePlatform: "Webnovel",
    sourceUrl: "https://www.webnovel.com/book/example-4",
    averageRating: "4.20",
    ratingCount: 640,
    tagSlugs: ["cultivation", "reincarnation", "weak-to-strong", "harem"],
  },
  {
    slug: "the-quiet-teahouse-at-floor-nine",
    title: "The Quiet Teahouse at Floor Nine",
    authorName: "Hana Mori",
    synopsis:
      "Instead of clearing the mega-dungeon, a retired vanguard opens a restorative teahouse inside a safe-zone cavern.",
    status: "ongoing",
    chapterCount: 124,
    sourcePlatform: "Royal Road",
    sourceUrl: "https://www.royalroad.com/fiction/example-5",
    averageRating: "4.82",
    ratingCount: 315,
    tagSlugs: ["litrpg", "slice-of-life", "slow-burn"],
  },
  {
    slug: "iron-vein-dungeon",
    title: "Iron Vein Dungeon",
    authorName: "R. Thorne",
    synopsis:
      "Awakening as a crystal core beneath a dwarf-hold, a former mining engineer designs ecological traps and clockwork golems.",
    status: "hiatus",
    chapterCount: 94,
    sourcePlatform: "Royal Road",
    sourceUrl: "https://www.royalroad.com/fiction/example-6",
    averageRating: "4.56",
    ratingCount: 205,
    tagSlugs: ["litrpg", "dungeon-core", "system"],
  },
  {
    slug: "blood-and-void-ascendant",
    title: "Blood & Void Ascendant",
    authorName: "D. Kael",
    synopsis:
      "In a brutal dimensional rift tournament, a scavenger unlocks a predatory void affinity where every skill demands a steep cost.",
    status: "ongoing",
    chapterCount: 510,
    sourcePlatform: "Webnovel",
    sourceUrl: "https://www.webnovel.com/book/example-7",
    averageRating: "4.33",
    ratingCount: 890,
    tagSlugs: ["litrpg", "system", "weak-to-strong", "gore", "harem"],
  },
  {
    slug: "clockwork-sovereign",
    title: "Clockwork Sovereign",
    authorName: "E. Sterling",
    synopsis:
      "An industrial artificer builds a steam-and-mana city-state from scratch while fending off imperial annexation.",
    status: "completed",
    chapterCount: 276,
    sourcePlatform: "ScribbleHub",
    sourceUrl: "https://www.scribblehub.com/series/example-8",
    averageRating: "4.68",
    ratingCount: 340,
    tagSlugs: ["progression-fantasy", "kingdom-building", "reincarnation"],
  },
];

async function seed(): Promise<void> {
  console.log("Seeding database...");

  await db
    .insert(users)
    .values({
      username: "reader_one",
      email: "reader@example.com",
      passwordHash: "dev_placeholder_hash_replace_in_auth",
      role: "admin",
    })
    .onConflictDoNothing();

  const [demoUser] = await db.select().from(users).limit(1);

  await db.insert(tags).values(SEED_TAGS).onConflictDoNothing();
  const allTags = await db.select().from(tags);
  const tagIdBySlug = new Map<string, number>(allTags.map((t) => [t.slug, t.id]));

  for (const item of SEED_NOVELS) {
    const { tagSlugs, ...novelData } = item;

    await db.insert(novels).values(novelData).onConflictDoNothing();

    const [savedNovel] = await db
      .select()
      .from(novels)
      .where(eq(novels.slug, item.slug))
      .limit(1);

    if (!savedNovel) continue;

    const joinRows: { novelId: number; tagId: number }[] = [];
    for (const slug of tagSlugs) {
      const tagId = tagIdBySlug.get(slug);
      if (tagId !== undefined) {
        joinRows.push({ novelId: savedNovel.id, tagId });
      }
    }

    if (joinRows.length > 0) {
      await db.insert(novelTags).values(joinRows).onConflictDoNothing();
    }

    if (demoUser && item.slug === "chronicles-of-the-ash-citadel") {
      await db
        .insert(readingEntries)
        .values({
          userId: demoUser.id,
          novelId: savedNovel.id,
          status: "reading",
          currentChapter: 215,
          score: 9,
        })
        .onConflictDoNothing();
    }
  }

  console.log("Seed complete.");
}

seed()
  .catch((err: unknown) => {
    console.error("Seed failed:", err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await pool.end();
  });