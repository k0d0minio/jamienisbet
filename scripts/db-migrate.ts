// Apply each new file of db/migrations, in name order, one transaction for each file.
// The table schema_migrations holds the names that are applied.
// Run: pnpm run db:migrate (DATABASE_URL must be set).
import { readdir, readFile } from "node:fs/promises"
import path from "node:path"

import { closeDb, db } from "../lib/db.ts"

const DIR = path.join(import.meta.dirname, "..", "db", "migrations")

async function main() {
  const sql = db()
  await sql`select pg_advisory_lock(665001)`
  try {
    await sql`create table if not exists schema_migrations (
      name text primary key, applied_at timestamptz not null default now())`
    const done = new Set((await sql<{ name: string }[]>`select name from schema_migrations`).map((r) => r.name))
    const files = (await readdir(DIR)).filter((f) => f.endsWith(".sql")).sort()
    for (const file of files) {
      if (done.has(file)) continue
      const text = await readFile(path.join(DIR, file), "utf8")
      await sql.begin(async (tx) => {
        await tx.unsafe(text)
        await tx`insert into schema_migrations (name) values (${file})`
      })
      console.log(`applied ${file}`)
    }
    console.log(`migrations: ${files.length} files, ${files.length - done.size} new`)
  } finally {
    await sql`select pg_advisory_unlock(665001)`
  }
}

main()
  .catch((err) => {
    console.error(err)
    process.exitCode = 1
  })
  .finally(closeDb)
