// A migration file on the base branch never changes: a change of the schema is a new file.
// Run: pnpm run check:migrations --base origin/main
import { execFileSync } from "node:child_process"

import { checkMigrationChanges } from "../lib/migration-rules.ts"

const i = process.argv.indexOf("--base")
const base = i > -1 ? process.argv[i + 1] : undefined
if (!base) {
  console.error("usage: check-migrations --base <ref>")
  process.exit(2)
}

const diff = execFileSync(
  "git",
  ["diff", "--name-status", "--no-renames", `${base}...HEAD`, "--", "db/migrations"],
  { encoding: "utf8" }
)
const onBase = execFileSync("git", ["ls-tree", "--name-only", base, "db/migrations/"], {
  encoding: "utf8",
})
  .split("\n")
  .filter(Boolean)

const errors = checkMigrationChanges(diff, onBase)
if (errors.length) {
  for (const e of errors) console.error(e)
  process.exit(1)
}
console.log("migrations: no file of the base changed")
