import { defineConfig } from "drizzle-kit"

// drizzle-kit writes the migrations from db/schema.ts: `pnpm run db:generate`.
// scripts/db-migrate.ts applies them. A migration on main never changes.
export default defineConfig({
  dialect: "postgresql",
  schema: "./db/schema.ts",
  out: "./db/migrations",
})
