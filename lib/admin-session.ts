import { createHash, randomBytes } from "node:crypto"

import { and, eq, gt, lt, sql } from "drizzle-orm"

import { adminSessions, adminUsers } from "@/db/schema"
import { orm } from "@/lib/db"
import { verifyPassword } from "@/lib/password"
import { isRole, type Role } from "@/lib/roles"

// The login and the sessions of the admin page, without Next.js: lib/admin-auth.ts adds
// the cookie. The cookie holds a random token; the database holds only its hash.
export const SESSION_DAYS = 7

export type AdminUser = { id: number; email: string; role: Role }

// A fixed hash, so that an unknown email costs the same time as a wrong password.
const DUMMY_HASH =
  "scrypt$16384$8$1$AAAAAAAAAAAAAAAAAAAAAA==$" + Buffer.alloc(64).toString("base64")

const hashToken = (token: string) => createHash("sha256").update(token).digest("hex")

const userColumns = { id: adminUsers.id, email: adminUsers.email, role: adminUsers.role }

function toUser(r: { id: number; email: string; role: string }): AdminUser | null {
  return isRole(r.role) ? { id: r.id, email: r.email, role: r.role } : null
}

export async function authenticate(email: string, password: string): Promise<AdminUser | null> {
  const [row] = await orm()
    .select({ ...userColumns, passwordHash: adminUsers.passwordHash })
    .from(adminUsers)
    .where(eq(adminUsers.email, email.trim().toLowerCase()))
  const ok = await verifyPassword(password, row?.passwordHash ?? DUMMY_HASH)
  return ok && row ? toUser(row) : null
}

/** Make a session. Returns the token for the cookie. */
export async function createSession(userId: number): Promise<string> {
  const token = randomBytes(32).toString("base64url")
  await orm().delete(adminSessions).where(lt(adminSessions.expiresAt, sql`now()`))
  await orm()
    .insert(adminSessions)
    .values({
      tokenHash: hashToken(token),
      userId,
      expiresAt: sql`now() + interval '${sql.raw(String(SESSION_DAYS))} days'`,
    })
  return token
}

export async function findSessionUser(token: string): Promise<AdminUser | null> {
  const [row] = await orm()
    .select(userColumns)
    .from(adminSessions)
    .innerJoin(adminUsers, eq(adminUsers.id, adminSessions.userId))
    .where(and(eq(adminSessions.tokenHash, hashToken(token)), gt(adminSessions.expiresAt, sql`now()`)))
  return row ? toUser(row) : null
}

export async function deleteSession(token: string): Promise<void> {
  await orm().delete(adminSessions).where(eq(adminSessions.tokenHash, hashToken(token)))
}
