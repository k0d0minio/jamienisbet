import type { ComponentType } from "react"
import { getLocale, getTranslations } from "next-intl/server"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { ArrowRight, Clock, Sparkles, TrendingUp, Wrench } from "lucide-react"

import { Link } from "@/i18n/navigation"
import { Container, Section, SectionHeading } from "@/components/shell/section"
import { PROBLEM_IDS, PROBLEMS, type ProblemId } from "@/lib/problems"
import { freeLookHref } from "@/lib/site"

// Icon per problem is structure (locale-invariant); titles/descriptions are copy
// in the "problems.items.<id>" namespace.
const icons: Record<ProblemId, ComponentType<{ className?: string }>> = {
  busywork: Clock,
  getFound: TrendingUp,
  custom: Wrench,
}

export async function Problems() {
  const t = await getTranslations("problems")
  const tServices = await getTranslations("services")
  const freeLook = freeLookHref(await getLocale())

  return (
    <Section id="help" className="border-b border-border">
      <Container className="flex flex-col gap-12">
        <SectionHeading
          eyebrow={t("eyebrow")}
          index="01"
          title={t("title")}
          intro={t("intro")}
        />
        <div className="grid gap-4 lg:grid-cols-3">
          {PROBLEM_IDS.map((id) => {
            const Icon = icons[id]
            const { covers } = PROBLEMS[id]
            return (
              <Card key={id} className="gap-5">
                <CardHeader className="gap-3">
                  <div className="flex size-10 items-center justify-center rounded-md bg-primary-soft text-primary">
                    <Icon className="size-5" />
                  </div>
                  <CardTitle as="h3" className="text-xl">
                    {t(`items.${id}.title`)}
                  </CardTitle>
                </CardHeader>
                <CardContent className="flex flex-1 flex-col gap-4 text-sm text-muted-foreground">
                  <p>{t(`items.${id}.description`)}</p>
                  <div className="mt-auto flex flex-col gap-2">
                    <span className="text-xs font-medium text-muted-foreground">
                      {t("coversLabel")}
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {covers.map((service) => (
                        <Link
                          key={service}
                          href={{ pathname: "/", query: { service }, hash: "contact" }}
                          className="group inline-flex items-center gap-1 rounded-full border border-border bg-muted px-2.5 py-1 text-xs text-foreground/80 underline-offset-4 transition-colors hover:border-primary/40 hover:bg-primary-soft hover:text-primary"
                        >
                          {tServices(`items.${service}.title`)}
                          <ArrowRight className="size-3 transition-transform group-hover:translate-x-0.5" />
                        </Link>
                      ))}
                    </div>
                  </div>
                </CardContent>
                <CardFooter>
                  {/* Every problem starts the same way — with the free look, on
                      the desk, in a new tab. The covered-service chips above
                      still reach the contact form with their locale-invariant
                      id. */}
                  <Button asChild variant="outline" size="sm" className="w-fit">
                    <a href={freeLook} target="_blank" rel="noopener noreferrer">
                      {t("cta")}
                      <ArrowRight />
                    </a>
                  </Button>
                </CardFooter>
              </Card>
            )
          })}
        </div>

        {/* AI advice folded in rather than given its own bucket — the answer
            is the free look, which sorts what belongs to software, to a
            person, or to nothing. */}
        <p className="inline-flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
          <Sparkles className="size-4 text-primary" />
          {t("aiAsideLead")}{" "}
          <a
            href={freeLook}
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-primary underline-offset-4 hover:underline"
          >
            {t("aiAsideLink")}
          </a>
        </p>
      </Container>
    </Section>
  )
}
