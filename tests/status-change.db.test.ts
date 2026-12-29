import { afterAll, describe, expect, it } from "vitest"

import { closeDb, db } from "@/lib/db"
import { getEnquiry, listEnquiries, saveEnquiry, setEnquiryStatus, statusChangeDateText, statusChangeText } from "@/lib/enquiries"

// JAM-676: the admin page shows who changed the status of an enquiry, and when.
const tag = `c${Date.now()}`
const email = `${tag}@test.invalid`
const sample = (name: string) => ({
  name,
  email,
  message: "Hello, I need a website for my shop.",
  service: null,
  language: "en",
})

describe("statusChangeText", () => {
  it("is null when the status never changed", () => {
    expect(statusChangeText({ statusChangedAt: null, statusChangedBy: null })).toBeNull()
  })

  it("has the date, the time in Lisbon and the email of the admin", () => {
    const text = statusChangeText({
      statusChangedAt: new Date("2026-12-04T14:05:00Z"),
      statusChangedBy: "admin@example.com",
    })
    expect(text).toBe("Changed 4 Dec 2026, 14:05 by admin@example.com")
  })
})

describe("statusChangeDateText", () => {
  it("is null when the status never changed", () => {
    expect(statusChangeDateText({ statusChangedAt: null, statusChangedBy: null })).toBeNull()
  })

  it("the list shows only the date of the change", () => {
    const text = statusChangeDateText({
      statusChangedAt: new Date("2026-12-04T14:05:00Z"),
      statusChangedBy: "admin@example.com",
    })
    expect(text).toBe("Changed 4 Dec 2026")
  })
})

describe.skipIf(!process.env.DATABASE_URL)("the change of the status (database)", () => {
  afterAll(async () => {
    await db()`delete from enquiries where email = ${email}`
    await closeDb()
  })

  it("a new enquiry has no change date and no email", async () => {
    const e = await getEnquiry(await saveEnquiry(sample("Never")))
    expect(e).toMatchObject({ status: "new", statusChangedAt: null, statusChangedBy: null })
  })

  it("a change records the time and the email of the admin, in the page and in the list", async () => {
    const id = await saveEnquiry(sample("Changed"))
    const before = Date.now()
    expect(await setEnquiryStatus(id, "read", "admin-a@test.invalid")).toBe(true)
    const e = await getEnquiry(id)
    expect(e).toMatchObject({ status: "read", statusChangedBy: "admin-a@test.invalid" })
    expect(e?.statusChangedAt).toBeInstanceOf(Date)
    // One minute of tolerance: the clock of the database is not the clock of the test.
    expect(Math.abs(e!.statusChangedAt!.getTime() - before)).toBeLessThan(60_000)
    const listed = (await listEnquiries()).find((x) => x.id === id)
    expect(listed?.statusChangedBy).toBe("admin-a@test.invalid")
    expect(listed?.statusChangedAt).toEqual(e?.statusChangedAt)
  })

  it("the next change replaces the email", async () => {
    const id = await saveEnquiry(sample("Twice"))
    await setEnquiryStatus(id, "read", "admin-a@test.invalid")
    await setEnquiryStatus(id, "answered", "admin-b@test.invalid")
    expect(await getEnquiry(id)).toMatchObject({ status: "answered", statusChangedBy: "admin-b@test.invalid" })
  })

  it("the same status is not a change", async () => {
    const id = await saveEnquiry(sample("Same"))
    expect(await setEnquiryStatus(id, "new", "admin-a@test.invalid")).toBe(true)
    expect(await getEnquiry(id)).toMatchObject({ statusChangedAt: null, statusChangedBy: null })

    await setEnquiryStatus(id, "read", "admin-a@test.invalid")
    const first = await getEnquiry(id)
    expect(await setEnquiryStatus(id, "read", "admin-b@test.invalid")).toBe(true)
    const second = await getEnquiry(id)
    expect(second?.statusChangedBy).toBe("admin-a@test.invalid")
    expect(second?.statusChangedAt).toEqual(first?.statusChangedAt)
  })

  it("the database refuses a date without an email, and an email without a date", async () => {
    const id = await saveEnquiry(sample("Check"))
    await expect(db()`update enquiries set status_changed_at = now() where id = ${id}`).rejects.toThrow()
    await expect(db()`update enquiries set status_changed_by = 'x@test.invalid' where id = ${id}`).rejects.toThrow()
  })
})
