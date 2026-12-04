import fs from "node:fs"
import path from "node:path"
import matter from "gray-matter"
import { describe, expect, it } from "vitest"

import { routing } from "@/i18n/routing"
import { SERVICE_IDS } from "@/lib/services"
import { TRANSLATED_FIELDS, getCaseStudies } from "@/lib/work"

const WORK_DIR = path.join(import.meta.dirname, "..", "content", "work")
const files = fs.readdirSync(WORK_DIR).filter((f) => f.endsWith(".md") && !f.startsWith("_"))
const OTHER_LOCALES = routing.locales.filter((l) => l !== routing.defaultLocale)

describe("case studies", () => {
  it.each(files)("%s names each service by a known id", (file) => {
    const { data } = matter(fs.readFileSync(path.join(WORK_DIR, file), "utf8"))
    for (const service of data.services ?? []) {
      expect(SERVICE_IDS, `${file}: unknown service "${service}"`).toContain(service)
    }
  })

  it.each(files)("%s has the card text in each locale", (file) => {
    const { data } = matter(fs.readFileSync(path.join(WORK_DIR, file), "utf8"))
    for (const locale of OTHER_LOCALES) {
      for (const field of TRANSLATED_FIELDS) {
        const text = data[locale]?.[field]
        expect(typeof text === "string" && text.trim().length > 0, `${file}: ${locale}.${field}`)
          .toBe(true)
        expect(text, `${file}: ${locale}.${field} is the English text`).not.toBe(data[field])
      }
    }
  })

  it("the loader gives the text of the locale, and English for en", () => {
    const en = getCaseStudies("en")
    for (const locale of OTHER_LOCALES) {
      const local = getCaseStudies(locale)
      expect(local.map((s) => s.slug)).toEqual(en.map((s) => s.slug))
      local.forEach((study, i) => {
        expect(study.title).not.toBe(en[i].title)
        expect(study.summary).not.toBe(en[i].summary)
        expect(study.services).toEqual(en[i].services)
      })
    }
  })
})
