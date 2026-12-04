import fs from "node:fs"
import path from "node:path"
import matter from "gray-matter"

import { routing, type Locale } from "@/i18n/routing"
import { isServiceId, type ServiceId } from "@/lib/services"

// Case studies are plain markdown + YAML frontmatter in content/work/*.md
// (ICM Principle 2 — plain text is the interface). This loader runs on the
// server at build/request time.
//
// The frontmatter is in English. A block per other locale ("fr:", "pt:") gives
// the title, the summary and the outcome in that language. A missing field
// falls back to English. The services are ids from lib/services.ts: the page
// shows the title of the service in the language of the page.

const WORK_DIR = path.join(process.cwd(), "content", "work")

export type CaseStudy = {
  slug: string
  title: string
  summary: string
  client: string
  year: number
  services: ServiceId[]
  stack: string[]
  outcome: string
  featured: boolean
  order: number
  cover?: string
  /** Public URL of the delivered site, when there is one to link to. */
  url?: string
  body: string
}

export const TRANSLATED_FIELDS = ["title", "summary", "outcome"] as const

function readAll(locale: Locale): CaseStudy[] {
  if (!fs.existsSync(WORK_DIR)) return []
  return fs
    .readdirSync(WORK_DIR)
    .filter((file) => file.endsWith(".md"))
    .map((file) => {
      const raw = fs.readFileSync(path.join(WORK_DIR, file), "utf8")
      const { data, content } = matter(raw)
      const slug = (data.slug as string) || file.replace(/\.md$/, "")
      const local = (locale === routing.defaultLocale ? {} : data[locale] || {}) as Partial<
        Record<(typeof TRANSLATED_FIELDS)[number], string>
      >
      return {
        slug,
        title: local.title || (data.title as string) || slug,
        summary: local.summary || (data.summary as string) || "",
        client: (data.client as string) || "Confidential",
        year: Number(data.year) || new Date().getFullYear(),
        services: ((data.services as string[]) || []).filter(isServiceId),
        stack: (data.stack as string[]) || [],
        outcome: local.outcome || (data.outcome as string) || "",
        featured: Boolean(data.featured),
        order: Number(data.order) || 999,
        cover: (data.cover as string) || undefined,
        url: (data.url as string) || undefined,
        body: content.trim(),
      } satisfies CaseStudy
    })
    .filter((study) => !study.slug.startsWith("_"))
}

export function getCaseStudies(locale: Locale = routing.defaultLocale): CaseStudy[] {
  return readAll(locale).sort((a, b) => a.order - b.order || b.year - a.year)
}

/** Featured studies if any are flagged; otherwise everything. */
export function getFeaturedCaseStudies(
  locale: Locale = routing.defaultLocale
): CaseStudy[] {
  const all = getCaseStudies(locale)
  const featured = all.filter((study) => study.featured)
  return featured.length > 0 ? featured : all
}

export function getCaseStudy(
  slug: string,
  locale: Locale = routing.defaultLocale
): CaseStudy | undefined {
  return readAll(locale).find((study) => study.slug === slug)
}

export function getCaseStudySlugs(): string[] {
  return readAll(routing.defaultLocale).map((study) => study.slug)
}
