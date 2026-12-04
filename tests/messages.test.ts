import { readFileSync } from "node:fs"
import path from "node:path"
import { describe, expect, it } from "vitest"

import { PROBLEM_IDS } from "@/lib/problems"
import { SERVICE_IDS } from "@/lib/services"

// The copy of the site: one file for each locale. English is the source.
const LOCALES = ["en", "fr", "pt"] as const

// The sections of the home page and the services section (JAM-671).
const COPY_SECTIONS = [
  "hero",
  "problems",
  "selectedWork",
  "howItWorks",
  "faq",
  "about",
  "contact",
  "services",
  "og",
] as const

type Json = string | Json[] | { [key: string]: Json }

function load(locale: string): { [key: string]: Json } {
  const file = path.resolve(import.meta.dirname, "..", "messages", `${locale}.json`)
  return JSON.parse(readFileSync(file, "utf8"))
}

// Each text of a tree, with its path as the key: "hero.title", "faq.items.0.q".
function flatten(node: Json, prefix = ""): Record<string, string> {
  if (typeof node === "string") return { [prefix]: node }
  const out: Record<string, string> = {}
  for (const [key, value] of Object.entries(node)) {
    Object.assign(out, flatten(value, prefix ? `${prefix}.${key}` : key))
  }
  return out
}

const placeholders = (text: string) => (text.match(/\{[a-zA-Z]+\}/g) ?? []).sort()

const messages = Object.fromEntries(LOCALES.map((l) => [l, flatten(load(l))]))

describe("the copy in en, fr, pt", () => {
  it.each(["fr", "pt"])("%s has the same keys as en", (locale) => {
    expect(Object.keys(messages[locale]).sort()).toEqual(Object.keys(messages.en).sort())
  })

  it.each(["fr", "pt"])("%s has the same placeholders as en", (locale) => {
    for (const [key, text] of Object.entries(messages.en)) {
      expect(placeholders(messages[locale][key]), key).toEqual(placeholders(text))
    }
  })

  it.each(LOCALES)("%s has no empty text", (locale) => {
    for (const [key, text] of Object.entries(messages[locale])) {
      expect(text.trim(), key).not.toBe("")
    }
  })

  it.each(LOCALES)("%s has a title and a description for each problem and service", (locale) => {
    for (const id of PROBLEM_IDS) {
      expect(messages[locale][`problems.items.${id}.title`], id).toBeTruthy()
      expect(messages[locale][`problems.items.${id}.description`], id).toBeTruthy()
    }
    for (const id of SERVICE_IDS) {
      expect(messages[locale][`services.items.${id}.title`], id).toBeTruthy()
      expect(messages[locale][`services.items.${id}.description`], id).toBeTruthy()
      expect(messages[locale][`services.items.${id}.example`], id).toBeTruthy()
    }
  })

  // BRAND.md, "Content fundamentals": no exclamation mark, no emoji, no semicolon.
  it.each(LOCALES)("%s follows the brand rules on the home page and in services", (locale) => {
    for (const [key, text] of Object.entries(messages[locale])) {
      if (!COPY_SECTIONS.some((section) => key.startsWith(`${section}.`))) continue
      expect(text, key).not.toMatch(/[!;]/)
      expect(text, key).not.toMatch(/\p{Extended_Pictographic}/u)
    }
  })
})
