import { useTranslations } from "next-intl"

import { Link } from "@/i18n/navigation"
import { Badge } from "@/components/ui/badge"
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Eyebrow } from "@/components/brand/eyebrow"
import { ArrowUpRight } from "lucide-react"

import type { CaseStudy } from "@/lib/work"

export function CaseStudyCard({ study }: { study: CaseStudy }) {
  const tServices = useTranslations("services.items")
  return (
    <Card className="group relative gap-4 transition-shadow hover:shadow-md">
      <CardHeader>
        <Eyebrow index={String(study.year)}>{study.client}</Eyebrow>
        <CardTitle className="text-xl">
          <Link
            href={`/work/${study.slug}`}
            className="after:absolute after:inset-0"
          >
            {study.title}
          </Link>
        </CardTitle>
      </CardHeader>

      <CardContent className="flex-1 text-sm text-muted-foreground">
        {study.summary}
      </CardContent>

      <CardFooter className="items-end justify-between gap-3">
        <div className="flex min-w-0 flex-wrap gap-1.5">
          {study.services.slice(0, 3).map((service) => (
            <Badge key={service} variant="secondary">
              {tServices(`${service}.title`)}
            </Badge>
          ))}
        </div>
        <ArrowUpRight className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-primary" />
      </CardFooter>
    </Card>
  )
}
