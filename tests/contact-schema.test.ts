import { describe, expect, it } from "vitest"

import { makeContactSchema, type ContactMessages } from "@/lib/contact-schema"
import en from "@/messages/en.json"
import fr from "@/messages/fr.json"
import pt from "@/messages/pt.json"

const base = { email: "a@b.co", message: "A sentence about my project." }

describe("contact schema name maximum", () => {
  const locales = { en, pt, fr } as const
  for (const [locale, file] of Object.entries(locales)) {
    const errors = file.form.errors as ContactMessages
    it(`returns the ${locale} nameMax message for 101 characters`, () => {
      const result = makeContactSchema(errors).safeParse({ ...base, name: "a".repeat(101) })
      expect(result.success).toBe(false)
      expect(result.error?.issues.find((i) => i.path[0] === "name")?.message).toBe(errors.nameMax)
    })
  }

  it("accepts 100 characters, and 100 with surrounding spaces", () => {
    const schema = makeContactSchema(en.form.errors)
    expect(schema.safeParse({ ...base, name: "a".repeat(100) }).success).toBe(true)
    expect(schema.safeParse({ ...base, name: ` ${"a".repeat(100)} ` }).success).toBe(true)
  })
})
