// Apply each new migration of db/migrations (the files of drizzle-kit), in the order of
// the journal. The table drizzle.__drizzle_migrations holds the migrations that are applied.
// Run: pnpm run db:migrate (DATABASE_URL must be set).
// With --build (the build script of package.json): a preview and UAT migrate first,
// production never does (lib/migration-rules.ts).
import path from "node:path"

import { migrate } from "drizzle-orm/postgres-js/migrator"

import { closeDb, orm } from "../lib/db.ts"
import { buildMigration } from "../lib/migration-rules.ts"

const DIR = path.join(import.meta.dirname, "..", "db", "migrations")

async function main() {
  if (process.argv.includes("--build")) {
    const { run, reason } = buildMigration(process.env)
    if (!run) {
      console.log(`migrations: skipped (${reason})`)
      return
    }
    console.log(`migrations: first, then the app (${reason})`)
  }
  await migrate(orm(), { migrationsFolder: DIR })
  console.log("migrations: the database is up to date")
}

main()
  .catch((err) => {
    console.error(err)
    process.exitCode = 1
  })
  .finally(closeDb)
