import { describe, expect, it } from "vitest"

import { canChangeStatus, isRole, ROLES } from "@/lib/roles"

describe("roles", () => {
  it("has the two roles admin and viewer", () => {
    expect([...ROLES]).toEqual(["admin", "viewer"])
  })

  it("lets only admin change the status", () => {
    expect(canChangeStatus("admin")).toBe(true)
    expect(canChangeStatus("viewer")).toBe(false)
  })

  it("refuses an unknown role", () => {
    expect(isRole("owner")).toBe(false)
    expect(isRole(undefined)).toBe(false)
    expect(isRole("viewer")).toBe(true)
  })
})
