import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { getTranslations, setRequestLocale } from "next-intl/server"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Eyebrow } from "@/components/brand/eyebrow"
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react"

import { Link } from "@/i18n/navigation"
import { Container } from "@/components/shell/section"
import { Markdown } from "@/components/markdown"
import { getCaseStudy, getCaseStudySlugs } from "@/lib/work"
import { routing, type Locale } from "@/i18n/routing"

type Params = { params: Promise<{ locale: string; slug: string }> }

export function generateStaticParams() {
  return routing.locales.flatMap((locale) =>
    getCaseStudySlugs().map((slug) => ({ locale, slug }))
  )
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { locale, slug } = await params
  const study = getCaseStudy(slug, locale as Locale)
  if (!study) return {}
  return { title: study.title, description: study.summary }
}

export default async function CaseStudyPage({ params }: Params) {
  const { locale, slug } = await params
  setRequestLocale(locale)
  const t = await getTranslations("caseStudy")
  const tServices = await getTranslations("services.items")
  const study = getCaseStudy(slug, locale as Locale)
  if (!study) notFound()

  return (
    <article className="py-12 sm:py-16">
      <Container size="md" className="flex flex-col gap-10">
        <div className="flex flex-col gap-6">
          <Button asChild variant="ghost" size="sm" className="-ml-3 w-fit">
            <Link href="/work">
              <ArrowLeft />
              {t("allWork")}
            </Link>
          </Button>
          <Eyebrow rule index={String(study.year)}>
            {study.client}
          </Eyebrow>
          <h1 className="text-2xl font-semibold tracking-tight text-balance sm:text-5xl">
            {study.title}
          </h1>
          <p className="text-lg text-pretty text-muted-foreground">{study.summary}</p>
          {study.url ? (
            <Button asChild variant="outline" size="sm" className="w-fit">
              <a href={study.url} target="_blank" rel="noopener noreferrer">
                {t("visitSite")}
                <ArrowUpRight />
              </a>
            </Button>
          ) : null}
        </div>

        <dl className="grid gap-6 border-y border-border py-6 sm:grid-cols-3">
          <Meta label={t("services")}>
            <BadgeRow
              items={study.services.map((id) => tServices(`${id}.title`))}
              emptyLabel={t("empty")} />
          </Meta>
          <Meta label={t("stack")}>
            <BadgeRow items={study.stack} emptyLabel={t("empty")} />
          </Meta>
          <Meta label={t("outcome")}>
            <p className="text-sm text-foreground">{study.outcome}</p>
          </Meta>
        </dl>

        <div className="flex w-full max-w-[var(--layout-sm)] flex-col gap-4">
          {locale !== "en" ? (
            <p className="text-sm text-muted-foreground">{t("bodyInEnglish")}</p>
          ) : null}
          <Markdown lang={locale !== "en" ? "en" : undefined}>{study.body}</Markdown>
        </div>

        <div className="flex w-full max-w-[var(--layout-sm)] flex-col gap-4 rounded-lg border border-border bg-muted p-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-pretty">
            {t("ctaLead")}{" "}
            <span className="text-[var(--text-2)]">{t("ctaTrail")}</span>
          </p>
          <Button asChild className="w-fit shrink-0">
            <Link href="/#contact">
              {t("ctaButton")}
              <ArrowRight />
            </Link>
          </Button>
        </div>
      </Container>
    </article>
  )
}

function Meta({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-2">
      <dt>
        <Eyebrow>{label}</Eyebrow>
      </dt>
      <dd>{children}</dd>
    </div>
  )
}

function BadgeRow({ items, emptyLabel }: { items: string[]; emptyLabel: string }) {
  if (items.length === 0)
    return <p className="text-sm text-muted-foreground">{emptyLabel}</p>
  return (
    <div className="flex flex-wrap gap-1.5">
      {items.map((item) => (
        <Badge
          key={item}
          variant="secondary"
          className="min-w-0 max-w-full shrink whitespace-normal break-words text-start leading-normal">
          {item}
        </Badge>
      ))}
    </div>
  )
}
