import { describe, expect, it } from "vitest"

import { checkMigrationChanges } from "@/lib/migration-rules"

const base = ["db/migrations/0001_enquiries_and_admin.sql"]

describe("check:migrations", () => {
  it("accepts a new file that sorts last", () => {
    expect(checkMigrationChanges("A\tdb/migrations/0002_more.sql\n", base)).toEqual([])
  })

  it("refuses a change or a delete of a file on the base", () => {
    expect(checkMigrationChanges("M\tdb/migrations/0001_enquiries_and_admin.sql", base)).toHaveLength(1)
    expect(checkMigrationChanges("D\tdb/migrations/0001_enquiries_and_admin.sql", base)).toHaveLength(1)
  })

  it("refuses a bad name or a file that sorts before the last", () => {
    expect(checkMigrationChanges("A\tdb/migrations/more.sql", base)).toHaveLength(1)
    expect(checkMigrationChanges("A\tdb/migrations/0000_early.sql", base)).toHaveLength(1)
  })

  it("accepts any good name when the base has no migrations", () => {
    expect(checkMigrationChanges("A\tdb/migrations/0001_enquiries_and_admin.sql", [])).toEqual([])
  })
})
