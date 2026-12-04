import { describe, expect, it } from "vitest"

import { buildMigration, checkMigrationChanges } from "@/lib/migration-rules"

const DATABASE_URL = "postgres://user@host/db"

describe("the migration of the build script", () => {
  it("runs on a preview and on UAT", () => {
    expect(buildMigration({ VERCEL: "1", VERCEL_ENV: "preview", DATABASE_URL }).run).toBe(true)
    expect(
      buildMigration({ VERCEL: "1", VERCEL_ENV: "preview", VERCEL_TARGET_ENV: "uat", DATABASE_URL }).run
    ).toBe(true)
  })

  it("never runs on production", () => {
    expect(buildMigration({ VERCEL: "1", VERCEL_ENV: "production", DATABASE_URL }).run).toBe(false)
    expect(buildMigration({ VERCEL: "1", VERCEL_TARGET_ENV: "Production", DATABASE_URL }).run).toBe(false)
  })

  it("fails on Vercel when DATABASE_URL is not set", () => {
    expect(() => buildMigration({ VERCEL: "1", VERCEL_ENV: "preview" })).toThrow(/DATABASE_URL/)
  })

  it("skips when this is not Vercel and DATABASE_URL is not set", () => {
    expect(buildMigration({}).run).toBe(false)
  })
})

describe("check:migrations with the files of drizzle-kit", () => {
  const base = ["db/migrations/0000_enquiries_and_admin.sql", "db/migrations/meta"]

  it("accepts a new migration with its snapshot and the changed journal", () => {
    const diff = [
      "A\tdb/migrations/0001_more.sql",
      "A\tdb/migrations/meta/0001_snapshot.json",
      "M\tdb/migrations/meta/_journal.json",
    ].join("\n")
    expect(checkMigrationChanges(diff, base)).toEqual([])
  })

  it("refuses a change of a snapshot on the base, or a delete of the journal", () => {
    expect(checkMigrationChanges("M\tdb/migrations/meta/0000_snapshot.json", base)).toHaveLength(1)
    expect(checkMigrationChanges("D\tdb/migrations/meta/_journal.json", base)).toHaveLength(1)
  })

  it("refuses a change of the SQL on the base", () => {
    expect(checkMigrationChanges("M\tdb/migrations/0000_enquiries_and_admin.sql", base)).toHaveLength(1)
  })
})
