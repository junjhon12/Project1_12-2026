import "dotenv/config";
import { defineConfig } from "drizzle-kit";

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  throw new Error("DATABASE_URL is required in apps/api/.env");
}

export default defineConfig({
  schema: "./src/db/schema.ts",
  out: "../../_heavy/migrations",
  dialect: "postgresql",
  dbCredentials: {
    url: databaseUrl,
  },
});