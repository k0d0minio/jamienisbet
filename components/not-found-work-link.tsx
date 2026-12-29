"use client"

import { Button } from "@/components/ui/button"

import { Link, usePathname } from "@/i18n/navigation"

// The not-found page's second link: shown only for an address under /work.
export function WorkLink({ label }: { label: string }) {
  const pathname = usePathname()
  if (pathname !== "/work" && !pathname.startsWith("/work/")) return null
  return (
    <Button asChild variant="outline">
      <Link href="/work">{label}</Link>
    </Button>
  )
}
