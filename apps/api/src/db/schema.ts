import {
  boolean,
  index,
  integer,
  pgEnum,
  pgTable,
  primaryKey,
  real,
  serial,
  text,
  timestamp,
  uniqueIndex,
  varchar,
} from "drizzle-orm/pg-core";

export const userRoleEnum = pgEnum("user_role", ["user", "moderator", "admin"]);
export const novelStatusEnum = pgEnum("novel_status", [
  "ongoing",
  "completed",
  "hiatus",
  "dropped",
]);
export const tagCategoryEnum = pgEnum("tag_category", [
  "genre",
  "trope",
  "warning",
]);
export const readingStatusEnum = pgEnum("reading_status", [
  "reading",
  "plan_to_read",
  "completed",
  "on_hold",
  "dropped",
]);

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: varchar("username", { length: 50 }).notNull().unique(),
  email: varchar("email", { length: 255 }).notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  role: userRoleEnum("role").notNull().default("user"),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const novels = pgTable(
  "novels",
  {
    id: serial("id").primaryKey(),
    slug: varchar("slug", { length: 255 }).notNull().unique(),
    title: varchar("title", { length: 255 }).notNull(),
    authorName: varchar("author_name", { length: 160 }).notNull(),
    synopsis: text("synopsis").notNull(),
    status: novelStatusEnum("status").notNull().default("ongoing"),
    chapterCount: integer("chapter_count").notNull().default(0),
    sourcePlatform: varchar("source_platform", { length: 80 }).notNull(),
    sourceUrl: text("source_url").notNull(),
    coverUrl: text("cover_url"),
    avgRating: real("avg_rating").notNull().default(0),
    ratingCount: integer("rating_count").notNull().default(0),
    lastChapterAt: timestamp("last_chapter_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index("novels_status_idx").on(table.status),
    index("novels_chapter_count_idx").on(table.chapterCount),
    index("novels_avg_rating_idx").on(table.avgRating),
  ]
);

export const tags = pgTable("tags", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 80 }).notNull().unique(),
  slug: varchar("slug", { length: 80 }).notNull().unique(),
  category: tagCategoryEnum("category").notNull().default("genre"),
});

export const novelTags = pgTable(
  "novel_tags",
  {
    novelId: integer("novel_id")
      .notNull()
      .references(() => novels.id, { onDelete: "cascade" }),
    tagId: integer("tag_id")
      .notNull()
      .references(() => tags.id, { onDelete: "cascade" }),
  },
  (table) => [
    primaryKey({ columns: [table.novelId, table.tagId] }),
    index("novel_tags_tag_id_idx").on(table.tagId),
  ]
);

export const readingEntries = pgTable(
  "reading_entries",
  {
    userId: integer("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    novelId: integer("novel_id")
      .notNull()
      .references(() => novels.id, { onDelete: "cascade" }),
    status: readingStatusEnum("status").notNull().default("plan_to_read"),
    currentChapter: integer("current_chapter").notNull().default(0),
    score: integer("score"),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [primaryKey({ columns: [table.userId, table.novelId] })]
);

export const reviews = pgTable(
  "reviews",
  {
    id: serial("id").primaryKey(),
    userId: integer("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    novelId: integer("novel_id")
      .notNull()
      .references(() => novels.id, { onDelete: "cascade" }),
    rating: integer("rating").notNull(),
    body: text("body").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    uniqueIndex("reviews_user_novel_unique").on(table.userId, table.novelId),
  ]
);

export const lists = pgTable("lists", {
  id: serial("id").primaryKey(),
  userId: integer("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  title: varchar("title", { length: 140 }).notNull(),
  description: text("description"),
  isPublic: boolean("is_public").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const listItems = pgTable(
  "list_items",
  {
    listId: integer("list_id")
      .notNull()
      .references(() => lists.id, { onDelete: "cascade" }),
    novelId: integer("novel_id")
      .notNull()
      .references(() => novels.id, { onDelete: "cascade" }),
    note: text("note"),
    addedAt: timestamp("added_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [primaryKey({ columns: [table.listId, table.novelId] })]
);