import { createHash, randomBytes } from "node:crypto"

import { db } from "@/lib/db"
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

function toUser(r: { id: string; email: string; role: string }): AdminUser | null {
  return isRole(r.role) ? { id: Number(r.id), email: r.email, role: r.role } : null
}

export async function authenticate(email: string, password: string): Promise<AdminUser | null> {
  const [row] = await db()<{ id: string; email: string; role: string; password_hash: string }[]>`
    select id, email, role, password_hash from admin_users
    where email = ${email.trim().toLowerCase()}`
  const ok = await verifyPassword(password, row?.password_hash ?? DUMMY_HASH)
  return ok && row ? toUser(row) : null
}

/** Make a session. Returns the token for the cookie. */
export async function createSession(userId: number): Promise<string> {
  const token = randomBytes(32).toString("base64url")
  const sql = db()
  await sql`delete from admin_sessions where expires_at < now()`
  await sql`
    insert into admin_sessions (token_hash, user_id, expires_at)
    values (${hashToken(token)}, ${userId}, now() + make_interval(days => ${SESSION_DAYS}))`
  return token
}

export async function findSessionUser(token: string): Promise<AdminUser | null> {
  const [row] = await db()<{ id: string; email: string; role: string }[]>`
    select u.id, u.email, u.role from admin_sessions s
    join admin_users u on u.id = s.user_id
    where s.token_hash = ${hashToken(token)} and s.expires_at > now()`
  return row ? toUser(row) : null
}

export async function deleteSession(token: string): Promise<void> {
  await db()`delete from admin_sessions where token_hash = ${hashToken(token)}`
}
