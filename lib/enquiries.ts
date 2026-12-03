import { db, hasDatabase } from "@/lib/db"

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

type Row = {
  id: string
  name: string
  email: string
  message: string
  service: string | null
  language: string
  status: EnquiryStatus
  created_at: Date
}

const toEnquiry = (r: Row): Enquiry => ({
  id: Number(r.id),
  name: r.name,
  email: r.email,
  message: r.message,
  service: r.service,
  language: r.language,
  status: r.status,
  createdAt: r.created_at,
})

export async function saveEnquiry(e: NewEnquiry): Promise<number> {
  const [row] = await db()<{ id: string }[]>`
    insert into enquiries (name, email, message, service, language)
    values (${e.name}, ${e.email}, ${e.message}, ${e.service}, ${e.language})
    returning id`
  return Number(row.id)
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
  const rows = await db()<Row[]>`
    select id, name, email, message, service, language, status, created_at
    from enquiries order by created_at desc, id desc limit ${limit}`
  return rows.map(toEnquiry)
}

export async function getEnquiry(id: number): Promise<Enquiry | null> {
  const [row] = await db()<Row[]>`
    select id, name, email, message, service, language, status, created_at
    from enquiries where id = ${id}`
  return row ? toEnquiry(row) : null
}

export async function setEnquiryStatus(id: number, status: EnquiryStatus): Promise<boolean> {
  const rows = await db()`update enquiries set status = ${status} where id = ${id} returning id`
  return rows.length === 1
}
