// The schema of the database (JAM-665). drizzle-kit reads this file and writes the SQL
// in db/migrations: change this file, then run `pnpm run db:generate`.
// This file has no relative import: the scripts in scripts/ also run it with Node.
import { sql } from "drizzle-orm"
import { bigint, check, index, pgTable, text, timestamp } from "drizzle-orm/pg-core"

const id = () => bigint({ mode: "number" }).primaryKey().generatedAlwaysAsIdentity()
const createdAt = () => timestamp("created_at", { withTimezone: true }).notNull().defaultNow()

export const enquiries = pgTable(
  "enquiries",
  {
    id: id(),
    name: text().notNull(),
    email: text().notNull(),
    message: text().notNull(),
    service: text(),
    language: text().notNull(),
    status: text({ enum: ["new", "read", "answered", "archived"] }).notNull().default("new"),
    createdAt: createdAt(),
    // The last change of the status (JAM-676): the time, and the email of the admin. The
    // email is a copy, not a reference: it stays when the account goes. The two are null
    // until the first change.
    statusChangedAt: timestamp("status_changed_at", { withTimezone: true }),
    statusChangedBy: text("status_changed_by"),
  },
  (t) => [
    check("enquiries_name_check", sql`length(${t.name}) between 1 and 100`),
    check("enquiries_email_check", sql`length(${t.email}) between 3 and 320`),
    check("enquiries_message_check", sql`length(${t.message}) between 1 and 4000`),
    check("enquiries_status_check", sql`${t.status} in ('new', 'read', 'answered', 'archived')`),
    check(
      "enquiries_status_change_check",
      sql`(${t.statusChangedAt} is null) = (${t.statusChangedBy} is null)`
    ),
    index("enquiries_created_at_idx").on(t.createdAt.desc()),
  ]
)

export const adminUsers = pgTable(
  "admin_users",
  {
    id: id(),
    email: text().notNull().unique(),
    passwordHash: text("password_hash").notNull(),
    role: text().notNull(),
    createdAt: createdAt(),
  },
  (t) => [
    check("admin_users_email_check", sql`${t.email} = lower(${t.email})`),
    check("admin_users_role_check", sql`${t.role} in ('admin', 'viewer')`),
  ]
)

// The session cookie holds a random token. The table holds only its SHA-256 hash.
export const adminSessions = pgTable(
  "admin_sessions",
  {
    tokenHash: text("token_hash").primaryKey(),
    userId: bigint("user_id", { mode: "number" })
      .notNull()
      .references(() => adminUsers.id, { onDelete: "cascade" }),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    createdAt: createdAt(),
  },
  (t) => [index("admin_sessions_user_id_idx").on(t.userId)]
)
