import { getTranslations } from "next-intl/server"
import {
  SiteFooter as AppShellSiteFooter,
} from "@/components/shell/site-footer"
import { Link } from "@/i18n/navigation"

import { site } from "@/lib/site"

// Thin wrapper over the shared footer frame: resolves this site's catalogs
// and fills the slots (bottom nav from site.nav).
export async function SiteFooter() {
  const t = await getTranslations("footer")
  const tNav = await getTranslations("nav")
  const tHeader = await getTranslations("header")
  const year = new Date().getFullYear()

  return (
    <AppShellSiteFooter
      siteName={site.name}
      homeAriaLabel={tHeader("home", { name: site.name })}
      tagline={t("tagline", { location: site.location })}
      contactHeading={t("getInTouch")}
      email={site.email}
      location={site.location}
      contactExtra={
        <Link
          href="/tech"
          className="inline-flex items-center text-sm text-muted-foreground underline-offset-4 transition-colors hover:text-foreground max-sm:min-h-11 pointer-coarse:min-h-11"
        >
          {t("techTeams")}
        </Link>
      }
      bottomLeft={
        <p className="font-mono text-2xs tracking-[0.12em] text-muted-foreground uppercase">
          {t("copyright", { year, name: site.name })}
        </p>
      }
      bottomRight={
        <nav aria-label={t("navLabel")} className="flex gap-4">
          {site.nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="inline-flex items-center text-sm text-muted-foreground transition-colors hover:text-foreground max-sm:min-h-11 pointer-coarse:min-h-11"
            >
              {tNav(item.id)}
            </Link>
          ))}
        </nav>
      }
    />
  )
}
