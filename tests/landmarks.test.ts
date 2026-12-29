import { readFileSync } from "node:fs"
import path from "node:path"
import { describe, expect, it } from "vitest"

const root = path.resolve(import.meta.dirname, "..")
const read = (file: string) => readFileSync(path.join(root, file), "utf8")
const messages = (locale: string) => JSON.parse(read(`messages/${locale}.json`))

// A screen reader lists the navigation landmarks by name: the header's and the
// footer's must not share one.
describe("the navigation landmarks", () => {
  it.each(["en", "pt", "fr"])("%s names the header and the footer navigation differently", (locale) => {
    const m = messages(locale)
    expect(m.header.navLabel.trim()).not.toBe("")
    expect(m.footer.navLabel.trim()).not.toBe("")
    expect(m.header.navLabel).not.toBe(m.footer.navLabel)
  })

  it("puts the names on the navigation elements", () => {
    expect(read("components/shell/site-header.tsx")).toContain("<nav aria-label={navLabel}")
    expect(read("components/site-header.tsx")).toContain('tHeader("navLabel")')
    expect(read("components/site-footer.tsx")).toContain('<nav aria-label={t("navLabel")}')
  })
})
