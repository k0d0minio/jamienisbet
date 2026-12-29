import Link from "next/link"
import { redirect } from "next/navigation"

import { Alert, AlertDescription } from "@/components/ui/alert"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { getAdminUser } from "@/lib/admin-auth"
import messages from "@/messages/en.json"

import { LoginForm } from "./login-form"

// The admin is English only: its two new words come from the English catalogue,
// so the other languages' copies of them stay in step with it.
const { loginTitle, loggedOut } = messages.admin

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ loggedOut?: string }>
}) {
  if (await getAdminUser()) redirect("/admin")
  const justLoggedOut = (await searchParams).loggedOut === "1"
  return (
    <div className="mx-auto flex max-w-sm flex-col gap-4 pt-16">
      <Card>
        <CardHeader>
          <CardTitle as="h1">{loginTitle}</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          {justLoggedOut ? (
            <Alert variant="info">
              <AlertDescription>{loggedOut}</AlertDescription>
            </Alert>
          ) : null}
          <LoginForm />
        </CardContent>
      </Card>
      <Link
        href="/"
        className="inline-flex min-h-6 items-center self-center text-sm text-muted-foreground underline-offset-4 hover:underline pointer-coarse:min-h-11"
      >
        Back to the site
      </Link>
    </div>
  )
}
