import { drizzle, type PostgresJsDatabase } from "drizzle-orm/postgres-js"
import postgres from "postgres"

// One Postgres client for each server process. The Neon pooler runs in transaction
// mode, so the client sends no prepared statements.
// This file has no relative import: the scripts in scripts/ also run it with Node.
let client: postgres.Sql | undefined
let database: PostgresJsDatabase | undefined

export function hasDatabase(): boolean {
  return Boolean(process.env.DATABASE_URL)
}

/** The postgres.js client (the scripts and the tests). The app code uses orm(). */
export function db(): postgres.Sql {
  if (!client) {
    const url = process.env.DATABASE_URL
    if (!url) throw new Error("DATABASE_URL is not set")
    client = postgres(url, { max: 5, prepare: false, idle_timeout: 20, connect_timeout: 5 })
  }
  return client
}

/** Drizzle on the same client. The tables are in db/schema.ts. */
export function orm(): PostgresJsDatabase {
  if (!database) database = drizzle(db())
  return database
}

/** Close the client (the scripts and the tests). */
export async function closeDb(): Promise<void> {
  database = undefined
  if (client) {
    const c = client
    client = undefined
    await c.end({ timeout: 5 })
  }
}
