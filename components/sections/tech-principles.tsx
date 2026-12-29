import { getTranslations } from "next-intl/server"
import { cn } from "@/lib/utils"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

import { Container, Section, SectionHeading } from "@/components/shell/section"

export async function TechPrinciples() {
  const t = await getTranslations("tech.principles")
  const items = t.raw("items") as { title: string; description: string }[]

  return (
    <Section className="border-b border-border">
      <Container className="flex flex-col gap-12">
        <SectionHeading
          eyebrow={t("eyebrow")}
          index="01"
          title={t("title")}
          intro={t("intro")}
        />
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-6">
          {/* Five principles: three across, then two wider, so no row has an empty slot. */}
          {items.map((item, i) => (
            <Card
              key={item.title}
              className={cn("gap-3", i < 3 ? "xl:col-span-2" : "xl:col-span-3")}
            >
              <CardHeader>
                <CardTitle as="h3" className="text-lg">{item.title}</CardTitle>
              </CardHeader>
              <CardContent className="text-sm text-muted-foreground">
                {item.description}
              </CardContent>
            </Card>
          ))}
        </div>
      </Container>
    </Section>
  )
}
