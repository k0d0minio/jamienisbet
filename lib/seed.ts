import { sql as raw } from "drizzle-orm"
import { drizzle } from "drizzle-orm/postgres-js"
import type postgres from "postgres"

import { adminUsers } from "../db/schema.ts"
import { hashPassword } from "./password.ts"
import { ROLES, type Role } from "./roles.ts"

// The seed of the tester accounts (decisions/0093 of BAXTER): one account for each role,
// from TESTER_<ROLE>_EMAIL and TESTER_<ROLE>_PASSWORD. Never on production.
type Env = Record<string, string | undefined>

const ALLOWED = ["development", "test", "preview", "uat"]

/** The name of the environment, or an error. The name must be set and must not be
 *  production: a seed with no name could hit any database. */
export function seedEnvironment(env: Env): string {
  const names = [env.BAXTER_ENV, env.VERCEL_ENV, env.SEED_ENV].filter(Boolean) as string[]
  if (names.some((n) => n.toLowerCase() === "production")) {
    throw new Error("refused: the seed never runs on a production database")
  }
  if (names.length === 0) {
    throw new Error(`refused: set BAXTER_ENV or SEED_ENV to one of: ${ALLOWED.join(", ")}`)
  }
  const bad = names.find((n) => !ALLOWED.includes(n.toLowerCase()))
  if (bad) throw new Error(`refused: '${bad}' is not one of: ${ALLOWED.join(", ")}`)
  return names[0].toLowerCase()
}

export type TesterAccount = { role: Role; email: string; password: string }

/** The accounts from the environment. A role with no variables is skipped. */
export function testerAccounts(env: Env): TesterAccount[] {
  const out: TesterAccount[] = []
  for (const role of ROLES) {
    const email = env[`TESTER_${role.toUpperCase()}_EMAIL`]?.trim().toLowerCase()
    const password = env[`TESTER_${role.toUpperCase()}_PASSWORD`]
    if (!email && !password) continue
    if (!email || !password) {
      throw new Error(`TESTER_${role.toUpperCase()}_EMAIL and _PASSWORD must both be set`)
    }
    out.push({ role, email, password })
  }
  return out
}

/** Make or update each account. Returns the number of accounts. */
export async function seedTesters(sql: postgres.Sql, accounts: TesterAccount[]): Promise<number> {
  const orm = drizzle(sql)
  for (const a of accounts) {
    const hash = await hashPassword(a.password)
    await orm
      .insert(adminUsers)
      .values({ email: a.email, passwordHash: hash, role: a.role })
      .onConflictDoUpdate({
        target: adminUsers.email,
        set: { passwordHash: raw`excluded.password_hash`, role: raw`excluded.role` },
      })
  }
  return accounts.length
}
