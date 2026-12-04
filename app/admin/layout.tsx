import type { Metadata } from "next"
import "../globals.css"

// The admin page is a second root layout, outside [locale]: English only, never indexed.
export const metadata: Metadata = {
  title: "Enquiries — admin",
  robots: { index: false, follow: false },
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-dvh bg-background text-foreground">
        <main className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6">{children}</main>
      </body>
    </html>
  )
}
