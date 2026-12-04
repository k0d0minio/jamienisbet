// The rules of db/migrations (scripts/check-migrations.ts, scripts/db-migrate.ts). Pure
// code, so a test reads it. This file has no relative import: a script runs it with Node.
const NAME = /^db\/migrations\/\d{4}_[a-z0-9_]+\.sql$/
// The files of drizzle-kit: one snapshot for each migration, and the journal, which gets
// one entry for each new migration.
const SNAPSHOT = /^db\/migrations\/meta\/\d{4}_snapshot\.json$/
const JOURNAL = "db/migrations/meta/_journal.json"

/** DIFF: the output of `git diff --name-status --no-renames`. ON_BASE: the paths of the
 *  migrations on the base branch. Returns one line for each error. */
export function checkMigrationChanges(diff: string, onBase: string[]): string[] {
  const errors: string[] = []
  const last = onBase.filter((f) => NAME.test(f)).sort().at(-1)
  for (const line of diff.split("\n").filter(Boolean)) {
    const [status, file] = line.split("\t")
    if (file === JOURNAL && status !== "D") continue
    if (SNAPSHOT.test(file) && status === "A") continue
    if (status !== "A") {
      errors.push(`${file}: a migration on the base must not change (status ${status}). Add a new file.`)
      continue
    }
    if (!NAME.test(file)) {
      errors.push(`${file}: the name must be NNNN_words.sql`)
    } else if (last && file <= last) {
      errors.push(`${file}: a new migration must sort after ${last}`)
    }
  }
  return errors
}

type Env = Record<string, string | undefined>

/** The build script calls the migration first (decisions/0097 of BAXTER). A preview and
 *  UAT migrate. Production never does: the release migrates production. A build that is
 *  not on Vercel and has no DATABASE_URL skips the migration. */
export function buildMigration(env: Env): { run: boolean; reason: string } {
  const names = [env.VERCEL_ENV, env.VERCEL_TARGET_ENV].filter(Boolean) as string[]
  if (names.some((n) => n.toLowerCase() === "production")) {
    return { run: false, reason: "production: the release migrates this database" }
  }
  if (!env.DATABASE_URL) {
    if (env.VERCEL) throw new Error("DATABASE_URL is not set: the migration cannot run")
    return { run: false, reason: "DATABASE_URL is not set and this is not Vercel" }
  }
  return { run: true, reason: names.at(-1) ?? "DATABASE_URL is set" }
}
