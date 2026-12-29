import { redirect } from "next/navigation"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { getAdminUser } from "@/lib/admin-auth"

import { LoginForm } from "./login-form"

export default async function LoginPage() {
  if (await getAdminUser()) redirect("/admin")
  return (
    <div className="mx-auto max-w-sm pt-16">
      <Card>
        <CardHeader>
          <CardTitle as="h1">Log in to the enquiries</CardTitle>
        </CardHeader>
        <CardContent>
          <LoginForm />
        </CardContent>
      </Card>
    </div>
  )
}
