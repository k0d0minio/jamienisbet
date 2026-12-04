import { afterAll, describe, expect, it } from "vitest"

import { authenticate } from "@/lib/admin-session"
import { closeDb, db } from "@/lib/db"
import { seedEnvironment, seedTesters, testerAccounts } from "@/lib/seed"

describe("seedEnvironment", () => {
  it("refuses production, from each variable", () => {
    expect(() => seedEnvironment({ BAXTER_ENV: "production" })).toThrow(/production/)
    expect(() => seedEnvironment({ VERCEL_ENV: "production" })).toThrow(/production/)
    expect(() => seedEnvironment({ SEED_ENV: "preview", VERCEL_ENV: "Production" })).toThrow(/production/)
  })

  it("refuses when no environment is named, or the name is unknown", () => {
    expect(() => seedEnvironment({})).toThrow(/refused/)
    expect(() => seedEnvironment({ BAXTER_ENV: "prod" })).toThrow(/refused/)
  })

  it("accepts preview and uat", () => {
    expect(seedEnvironment({ BAXTER_ENV: "preview" })).toBe("preview")
    expect(seedEnvironment({ BAXTER_ENV: "uat" })).toBe("uat")
  })
})

describe("testerAccounts", () => {
  it("reads one account for each role from TESTER_<ROLE>_*", () => {
    const env = {
      TESTER_ADMIN_EMAIL: "Test+Admin-Preview@jamienisbet.com",
      TESTER_ADMIN_PASSWORD: "admin-password-123",
      TESTER_VIEWER_EMAIL: "test+viewer-preview@jamienisbet.com",
      TESTER_VIEWER_PASSWORD: "viewer-password-123",
    }
    expect(testerAccounts(env)).toEqual([
      { role: "admin", email: "test+admin-preview@jamienisbet.com", password: "admin-password-123" },
      { role: "viewer", email: "test+viewer-preview@jamienisbet.com", password: "viewer-password-123" },
    ])
  })

  it("refuses an email with no password", () => {
    expect(() => testerAccounts({ TESTER_ADMIN_EMAIL: "a@b.c" })).toThrow(/both/)
  })
})

describe.skipIf(!process.env.DATABASE_URL)("seedTesters (database)", () => {
  afterAll(closeDb)

  it("makes each account, and a second run updates it", async () => {
    const email = `seed-${Date.now()}@test.invalid`
    expect(await seedTesters(db(), [{ role: "viewer", email, password: "first-password-1" }])).toBe(1)
    expect(await authenticate(email, "first-password-1")).toMatchObject({ email, role: "viewer" })

    await seedTesters(db(), [{ role: "admin", email, password: "second-password-2" }])
    expect(await authenticate(email, "first-password-1")).toBeNull()
    expect(await authenticate(email, "second-password-2")).toMatchObject({ email, role: "admin" })
    await db()`delete from admin_users where email = ${email}`
  })
})
