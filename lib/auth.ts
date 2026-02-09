import { cookies } from "next/headers"
import { getDb } from "@/lib/db"
import type { SessionUser } from "@/lib/types"

const SESSION_COOKIE = "isms_session"
const SESSION_MAX_AGE = 60 * 60 * 24 // 24 hours in seconds

export async function getSession(): Promise<SessionUser | null> {
  const cookieStore = await cookies()
  const token = cookieStore.get(SESSION_COOKIE)?.value

  if (!token) return null

  const sql = getDb()
  const rows = await sql`
    SELECT s.user_id, s.expires_at, a.email, a.full_name, a.role
    FROM sessions s
    JOIN admin_users a ON a.id = s.user_id
    WHERE s.token = ${token}
      AND s.expires_at > NOW()
    LIMIT 1
  `

  if (rows.length === 0) return null

  const row = rows[0]
  return {
    id: row.user_id,
    email: row.email,
    full_name: row.full_name,
    role: row.role,
  }
}

export async function createSession(userId: string): Promise<string> {
  const sql = getDb()
  const token = crypto.randomUUID()
  const expiresAt = new Date(Date.now() + SESSION_MAX_AGE * 1000)

  await sql`
    INSERT INTO sessions (token, user_id, expires_at)
    VALUES (${token}, ${userId}, ${expiresAt.toISOString()})
  `

  return token
}

export async function setSessionCookie(token: string) {
  const cookieStore = await cookies()
  cookieStore.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: SESSION_MAX_AGE,
    path: "/",
  })
}

export async function clearSession() {
  const cookieStore = await cookies()
  const token = cookieStore.get(SESSION_COOKIE)?.value

  if (token) {
    const sql = getDb()
    await sql`DELETE FROM sessions WHERE token = ${token}`
  }

  cookieStore.delete(SESSION_COOKIE)
}

export async function deleteExpiredSessions() {
  const sql = getDb()
  await sql`DELETE FROM sessions WHERE expires_at < NOW()`
}
