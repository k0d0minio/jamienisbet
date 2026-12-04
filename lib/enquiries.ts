import { desc, eq } from "drizzle-orm"

import { enquiries } from "@/db/schema"
import { hasDatabase, orm } from "@/lib/db"

export const STATUSES = ["new", "read", "answered", "archived"] as const
export type EnquiryStatus = (typeof STATUSES)[number]

export function isStatus(value: unknown): value is EnquiryStatus {
  return typeof value === "string" && (STATUSES as readonly string[]).includes(value)
}

export type NewEnquiry = {
  name: string
  email: string
  message: string
  service: string | null
  language: string
}

export type Enquiry = NewEnquiry & {
  id: number
  status: EnquiryStatus
  createdAt: Date
}

export async function saveEnquiry(e: NewEnquiry): Promise<number> {
  const [row] = await orm()
    .insert(enquiries)
    .values({ name: e.name, email: e.email, message: e.message, service: e.service, language: e.language })
    .returning({ id: enquiries.id })
  return row.id
}

/** For the contact form: never throws. True when the enquiry is in the database. */
export async function storeEnquiry(e: NewEnquiry): Promise<boolean> {
  if (!hasDatabase()) {
    console.info("[contact] enquiry not stored: DATABASE_URL is not set")
    return false
  }
  try {
    await saveEnquiry(e)
    return true
  } catch (err) {
    console.error("[contact] the database write failed; the pool and the mail continue:", err)
    return false
  }
}

export async function listEnquiries(limit = 200): Promise<Enquiry[]> {
  return orm().select().from(enquiries).orderBy(desc(enquiries.createdAt), desc(enquiries.id)).limit(limit)
}

export async function getEnquiry(id: number): Promise<Enquiry | null> {
  const [row] = await orm().select().from(enquiries).where(eq(enquiries.id, id))
  return row ?? null
}

export async function setEnquiryStatus(id: number, status: EnquiryStatus): Promise<boolean> {
  const rows = await orm()
    .update(enquiries)
    .set({ status })
    .where(eq(enquiries.id, id))
    .returning({ id: enquiries.id })
  return rows.length === 1
}
