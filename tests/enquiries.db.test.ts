import { afterAll, describe, expect, it } from "vitest"

import { closeDb, db } from "@/lib/db"
import { getEnquiry, listEnquiries, saveEnquiry, setEnquiryStatus, storeEnquiry } from "@/lib/enquiries"

const tag = `t${Date.now()}`
const sample = (name: string) => ({
  name,
  email: `${tag}@test.invalid`,
  message: "Hello, I need a website for my shop.",
  service: "web-apps",
  language: "pt",
})

describe.skipIf(!process.env.DATABASE_URL)("enquiries (database)", () => {
  afterAll(async () => {
    await db()`delete from enquiries where email = ${`${tag}@test.invalid`}`
    await closeDb()
  })

  it("saves an enquiry with status new, and reads it back", async () => {
    const id = await saveEnquiry(sample("Ana"))
    const e = await getEnquiry(id)
    expect(e).toMatchObject({ ...sample("Ana"), id, status: "new" })
    expect(e?.createdAt).toBeInstanceOf(Date)
  })

  it("lists the newest first", async () => {
    const first = await saveEnquiry(sample("First"))
    const second = await saveEnquiry(sample("Second"))
    const ids = (await listEnquiries()).map((e) => e.id)
    expect(ids.indexOf(second)).toBeLessThan(ids.indexOf(first))
  })

  it("changes the status, and the database refuses an unknown status", async () => {
    const id = await saveEnquiry(sample("Status"))
    expect(await setEnquiryStatus(id, "answered")).toBe(true)
    expect((await getEnquiry(id))?.status).toBe("answered")
    await expect(db()`update enquiries set status = 'spam' where id = ${id}`).rejects.toThrow()
    expect(await setEnquiryStatus(999_999_999, "read")).toBe(false)
  })

  it("storeEnquiry returns true and does not throw", async () => {
    expect(await storeEnquiry({ ...sample("Store"), service: null })).toBe(true)
  })

  it("returns null for an unknown id", async () => {
    expect(await getEnquiry(999_999_999)).toBeNull()
  })
})

describe("storeEnquiry without a database", () => {
  it("returns false and does not throw", async () => {
    const url = process.env.DATABASE_URL
    delete process.env.DATABASE_URL
    try {
      await closeDb()
      expect(await storeEnquiry({ ...sample("None"), service: null })).toBe(false)
    } finally {
      if (url) process.env.DATABASE_URL = url
    }
  })
})
