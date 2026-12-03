import { afterAll, beforeAll, describe, expect, it } from "vitest"

import { authenticate, createSession, deleteSession, findSessionUser } from "@/lib/admin-session"
import { closeDb, db } from "@/lib/db"
import { hashPassword } from "@/lib/password"

const email = `session-${Date.now()}@test.invalid`
let userId = 0

describe.skipIf(!process.env.DATABASE_URL)("admin login and sessions (database)", () => {
  beforeAll(async () => {
    const hash = await hashPassword("viewer-password-1")
    const [row] = await db()<{ id: string }[]>`
      insert into admin_users (email, password_hash, role) values (${email}, ${hash}, 'viewer') returning id`
    userId = Number(row.id)
  })

  afterAll(async () => {
    await db()`delete from admin_users where id = ${userId}`
    await closeDb()
  })

  it("logs in with the right password, any case of the email", async () => {
    expect(await authenticate(email.toUpperCase(), "viewer-password-1")).toEqual({ id: userId, email, role: "viewer" })
  })

  it("refuses a wrong password and an unknown email", async () => {
    expect(await authenticate(email, "wrong-password-1")).toBeNull()
    expect(await authenticate("nobody@test.invalid", "viewer-password-1")).toBeNull()
  })

  it("finds the user of a session, and not after log out", async () => {
    const token = await createSession(userId)
    expect(await findSessionUser(token)).toMatchObject({ id: userId, role: "viewer" })
    expect(await findSessionUser(token + "x")).toBeNull()
    await deleteSession(token)
    expect(await findSessionUser(token)).toBeNull()
  })

  it("does not store the token, only its hash", async () => {
    const token = await createSession(userId)
    const rows = await db()`select 1 from admin_sessions where token_hash = ${token}`
    expect(rows).toHaveLength(0)
    await deleteSession(token)
  })

  it("refuses an expired session", async () => {
    const token = await createSession(userId)
    await db()`update admin_sessions set expires_at = now() - interval '1 minute' where user_id = ${userId}`
    expect(await findSessionUser(token)).toBeNull()
  })
})
