// The rules of db/migrations (scripts/check-migrations.ts). Pure code, so a test reads it.
// This file has no relative import: a script runs it with Node.
const NAME = /^db\/migrations\/\d{4}_[a-z0-9_]+\.sql$/

/** DIFF: the output of `git diff --name-status --no-renames`. ON_BASE: the paths of the
 *  migrations on the base branch. Returns one line for each error. */
export function checkMigrationChanges(diff: string, onBase: string[]): string[] {
  const errors: string[] = []
  const last = [...onBase].sort().at(-1)
  for (const line of diff.split("\n").filter(Boolean)) {
    const [status, file] = line.split("\t")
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
