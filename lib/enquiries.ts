import { desc, eq, sql } from "drizzle-orm"

import { enquiries } from "@/db/schema"
import { hasDatabase, orm } from "@/lib/db"

export const STATUSES = ["new", "read", "answered", "archived"] as const
/** What the admin reads for each stored value; the stored values stay as they are. */
export const STATUS_LABELS = {
  new: "New",
  read: "Read",
  answered: "Answered",
  archived: "Archived",
} as const satisfies Record<(typeof STATUSES)[number], string>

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
  /** The last change of the status. The two are null when the status never changed. */
  statusChangedAt: Date | null
  statusChangedBy: string | null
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

/** Set the status. CHANGED_BY is the email of the admin: when the status is different
 *  from the status in the database, the row keeps the time and this email. Without
 *  CHANGED_BY the row keeps no record. True when the enquiry is in the database. */
export async function setEnquiryStatus(id: number, status: EnquiryStatus, changedBy?: string): Promise<boolean> {
  const isChange = sql`${enquiries.status} <> ${status}`
  const rows = await orm()
    .update(enquiries)
    .set({
      status,
      ...(changedBy && {
        statusChangedAt: sql`case when ${isChange} then now() else ${enquiries.statusChangedAt} end`,
        statusChangedBy: sql`case when ${isChange} then ${changedBy} else ${enquiries.statusChangedBy} end`,
      }),
    })
    .where(eq(enquiries.id, id))
    .returning({ id: enquiries.id })
  return rows.length === 1
}

const changeDate = new Intl.DateTimeFormat("en-GB", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Europe/Lisbon",
})

/** The text next to the status on the admin page: the date and time of the last change
 *  and the email of the admin. Null when the status never changed. */
export function statusChangeText(e: Pick<Enquiry, "statusChangedAt" | "statusChangedBy">): string | null {
  if (!e.statusChangedAt || !e.statusChangedBy) return null
  return `Changed ${changeDate.format(e.statusChangedAt)} by ${e.statusChangedBy}`
}

const changeDay = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeZone: "Europe/Lisbon" })

/** The short form for the list: only the date of the last change. Null when the status never changed. */
export function statusChangeDateText(e: Pick<Enquiry, "statusChangedAt" | "statusChangedBy">): string | null {
  if (!e.statusChangedAt || !e.statusChangedBy) return null
  return `Changed ${changeDay.format(e.statusChangedAt)}`
}
