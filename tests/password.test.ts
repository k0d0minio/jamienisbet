import { describe, expect, it } from "vitest"

import { hashPassword, verifyPassword } from "@/lib/password"

describe("password", () => {
  it("verifies the right password and refuses a wrong one", async () => {
    const hash = await hashPassword("correct horse battery")
    expect(hash.startsWith("scrypt$")).toBe(true)
    expect(hash).not.toContain("correct horse battery")
    expect(await verifyPassword("correct horse battery", hash)).toBe(true)
    expect(await verifyPassword("correct horse batterY", hash)).toBe(false)
  })

  it("makes a different hash each time (a random salt)", async () => {
    expect(await hashPassword("same password 1")).not.toBe(await hashPassword("same password 1"))
  })

  it("refuses a short password", async () => {
    await expect(hashPassword("short")).rejects.toThrow(/12 characters/)
  })

  it("refuses a malformed hash", async () => {
    expect(await verifyPassword("anything", "plain-text")).toBe(false)
    expect(await verifyPassword("anything", "scrypt$x$8$1$AA==$AA==")).toBe(false)
  })
})
