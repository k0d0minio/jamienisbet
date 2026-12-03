// The two roles of the admin page (J, 2026-12-03: "Yes" to admin and viewer).
// The database has the same list (db/migrations/0001_enquiries_and_admin.sql).
export const ROLES = ["admin", "viewer"] as const

export type Role = (typeof ROLES)[number]

export function isRole(value: unknown): value is Role {
  return typeof value === "string" && (ROLES as readonly string[]).includes(value)
}

/** Only "admin" can change the status of an enquiry. "viewer" can only read. */
export function canChangeStatus(role: Role): boolean {
  return role === "admin"
}
