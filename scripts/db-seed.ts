// Make one tester account for each role from TESTER_<ROLE>_EMAIL and
// TESTER_<ROLE>_PASSWORD. Refuses production (lib/seed.ts).
// Run: BAXTER_ENV=preview pnpm run db:seed (DATABASE_URL must be set).
import { closeDb, db } from "../lib/db.ts"
import { seedEnvironment, seedTesters, testerAccounts } from "../lib/seed.ts"

async function main() {
  const env = seedEnvironment(process.env)
  const accounts = testerAccounts(process.env)
  const n = await seedTesters(db(), accounts)
  console.log(`seed (${env}): ${n} accounts: ${accounts.map((a) => a.role).join(", ") || "none"}`)
}

main()
  .catch((err) => {
    console.error(err instanceof Error ? err.message : err)
    process.exitCode = 1
  })
  .finally(closeDb)
