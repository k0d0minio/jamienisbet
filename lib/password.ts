import { randomBytes, scrypt, timingSafeEqual } from "node:crypto"

// scrypt from node:crypto: no extra package. The hash holds its own parameters, so a
// later change of the cost does not break the hashes that exist.
// This file has no relative import: the seed script also runs it with Node.
const COST = { N: 16384, r: 8, p: 1 }
const KEY_LENGTH = 64
const MAX_PASSWORD_LENGTH = 1024

function derive(password: string, salt: Buffer, opts: typeof COST): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    scrypt(password.normalize("NFKC"), salt, KEY_LENGTH, { ...opts, maxmem: 64 * 1024 * 1024 }, (err, key) =>
      err ? reject(err) : resolve(key)
    )
  })
}

export async function hashPassword(password: string): Promise<string> {
  if (password.length < 12) throw new Error("a password needs 12 characters or more")
  if (password.length > MAX_PASSWORD_LENGTH) throw new Error("the password is too long")
  const salt = randomBytes(16)
  const key = await derive(password, salt, COST)
  return ["scrypt", COST.N, COST.r, COST.p, salt.toString("base64"), key.toString("base64")].join("$")
}

export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  if (password.length > MAX_PASSWORD_LENGTH) return false
  const parts = stored.split("$")
  if (parts.length !== 6 || parts[0] !== "scrypt") return false
  const [N, r, p] = parts.slice(1, 4).map(Number)
  if (![N, r, p].every(Number.isInteger)) return false
  const salt = Buffer.from(parts[4], "base64")
  const expected = Buffer.from(parts[5], "base64")
  if (expected.length !== KEY_LENGTH) return false
  const key = await derive(password, salt, { N, r, p })
  return timingSafeEqual(key, expected)
}
