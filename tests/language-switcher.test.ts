import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it, vi } from "vitest"

vi.mock("next/navigation", () => ({ useParams: () => ({ locale: "en" }) }))
vi.mock("next-intl", () => ({ useTranslations: () => (key: string) => key }))
vi.mock("@/i18n/navigation", () => ({
  usePathname: () => "/",
  useRouter: () => ({ replace: () => {} }),
}))

import { LanguageSwitcher } from "@/components/shell/language-switcher"

describe("the language switcher", () => {
  it("names each button by its language, in that language", () => {
    const html = renderToStaticMarkup(createElement(LanguageSwitcher))
    for (const name of ["English", "Português", "Français"]) {
      expect(html).toContain(`aria-label="${name}"`)
    }
  })
})
