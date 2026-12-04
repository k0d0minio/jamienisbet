import { cache } from "react"
import { cookies } from "next/headers"
import { redirect } from "next/navigation"

import { findSessionUser, SESSION_DAYS, type AdminUser } from "@/lib/admin-session"

export const SESSION_COOKIE = "admin_session"

export const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/admin",
  maxAge: SESSION_DAYS * 24 * 60 * 60,
}

/** The user of this request, or null. One database read for each request. */
export const getAdminUser = cache(async (): Promise<AdminUser | null> => {
  const token = (await cookies()).get(SESSION_COOKIE)?.value
  if (!token) return null
  return findSessionUser(token)
})

/** Each admin page and action calls this first. No login: go to the login page. */
export async function requireAdminUser(): Promise<AdminUser> {
  const user = await getAdminUser()
  if (!user) redirect("/admin/login")
  return user
}
