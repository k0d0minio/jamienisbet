import type { Metadata } from "next"
import { useTranslations } from "next-intl"
import { getTranslations } from "next-intl/server"
import { Button } from "@/components/ui/button"
import { Eyebrow } from "@/components/brand/eyebrow"
import { LogoFull } from "@/components/brand/logo"
import { ArrowRight } from "lucide-react"

import { Link } from "@/i18n/navigation"
import { Container, Section } from "@/components/shell/section"

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("notFound")
  return { title: t("metaTitle") }
}

export default function NotFound() {
  const t = useTranslations("notFound")

  return (
    <Section>
      <Container size="md" className="flex flex-col items-start gap-5">
        <LogoFull className="mb-3 size-24" aria-hidden />
        <Eyebrow rule index="404">
          {t("eyebrow")}
        </Eyebrow>
        <h1 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
          {t("title")}
        </h1>
        <p className="text-lg text-pretty text-muted-foreground">{t("body")}</p>
        <Button asChild className="mt-1">
          <Link href="/">
            {t("backHome")}
            <ArrowRight />
          </Link>
        </Button>
      </Container>
    </Section>
  )
}
