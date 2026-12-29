import { readFileSync } from "node:fs"
import path from "node:path"
import { describe, expect, it } from "vitest"

const css = readFileSync(path.resolve(import.meta.dirname, "..", "tokens", "colors.css"), "utf8")

function luminance(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) =>
    c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  )
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
const contrast = (a: string, b: string) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}
const token = (name: string) => css.match(new RegExp(`--${name}:\\s*(#[0-9A-Fa-f]{6})`))![1]

// The "answered" badge is text-success on bg-success-soft (components/ui/badge.tsx).
describe("the answered badge", () => {
  it("uses the success pair in the badge", () => {
    const badge = readFileSync(path.resolve(import.meta.dirname, "..", "components/ui/badge.tsx"), "utf8")
    expect(badge).toContain('success: "bg-success-soft text-success"')
  })

  it("reads at 4.5:1 or more in the light theme", () => {
    expect(contrast(token("green-500"), token("green-50"))).toBeGreaterThanOrEqual(4.5)
  })

  it("reads at 4.5:1 or more in the dark theme", () => {
    // The dark fill is the green at 16% over the ink page.
    const green = token("success")
    const ink = "#1E1E1E"
    const mix = [1, 3, 5].map((i) =>
      Math.round(parseInt(ink.slice(i, i + 2), 16) * 0.84 + parseInt(green.slice(i, i + 2), 16) * 0.16)
    )
    const fill = `#${mix.map((v) => v.toString(16).padStart(2, "0")).join("")}`
    expect(contrast(green, fill)).toBeGreaterThanOrEqual(4.5)
  })
})
