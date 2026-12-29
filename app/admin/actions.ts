"use server"

import { cookies } from "next/headers"
import { redirect } from "next/navigation"
import { revalidatePath } from "next/cache"
import { z } from "zod"

import { cookieOptions, requireAdminUser, SESSION_COOKIE } from "@/lib/admin-auth"
import { authenticate, createSession, deleteSession } from "@/lib/admin-session"
import { isStatus, setEnquiryStatus } from "@/lib/enquiries"
import { canChangeStatus } from "@/lib/roles"

export type LoginState = { error?: string; email?: string }

const loginSchema = z.object({
  email: z.string().trim().min(3).max(320),
  password: z.string().min(1).max(1024),
})

export async function login(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  })
  const email = String(formData.get("email") ?? "")
  const wrong = { error: "The email or the password is not correct.", email }
  if (!parsed.success) return wrong

  const user = await authenticate(parsed.data.email, parsed.data.password)
  if (!user) return wrong

  const token = await createSession(user.id)
  ;(await cookies()).set(SESSION_COOKIE, token, cookieOptions)
  redirect("/admin")
}

export async function logout(): Promise<void> {
  const jar = await cookies()
  const token = jar.get(SESSION_COOKIE)?.value
  if (token) await deleteSession(token)
  jar.delete({ name: SESSION_COOKIE, path: cookieOptions.path })
  redirect("/admin/login?loggedOut=1")
}

export async function updateStatus(formData: FormData): Promise<void> {
  const user = await requireAdminUser()
  // The page shows the form only to "admin"; the server checks again.
  if (!canChangeStatus(user.role)) throw new Error("Your role cannot change the status.")
  const id = Number(formData.get("id"))
  const status = formData.get("status")
  if (!Number.isInteger(id) || id < 1 || !isStatus(status)) throw new Error("Bad request.")
  await setEnquiryStatus(id, status, user.email)
  revalidatePath("/admin")
  revalidatePath(`/admin/enquiries/${id}`)
}
