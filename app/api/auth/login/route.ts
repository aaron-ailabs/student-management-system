import { NextResponse } from "next/server"
import { getDb } from "@/lib/db"
import { createSession, setSessionCookie } from "@/lib/auth"
import { z } from "zod"
import bcrypt from "bcryptjs"

const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(1, "Password is required"),
})

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const parsed = loginSchema.safeParse(body)

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.errors[0].message },
        { status: 400 }
      )
    }

    const { email, password } = parsed.data
    const sql = getDb()

    const users = await sql`
      SELECT id, email, password_hash, full_name, role
      FROM admin_users
      WHERE email = ${email}
      LIMIT 1
    `

    if (users.length === 0) {
      console.log("[v0] Login failed: user not found for", email)
      return NextResponse.json(
        { error: "Invalid email or password" },
        { status: 401 }
      )
    }

    const user = users[0]
    console.log("[v0] Login attempt for:", email, "Hash exists:", !!user.password_hash)

    if (!user.password_hash) {
      console.log("[v0] Login failed: no password hash for", email)
      return NextResponse.json(
        { error: "Invalid email or password" },
        { status: 401 }
      )
    }

    // Use bcryptjs to verify password
    const valid = await bcrypt.compare(password, user.password_hash)
    console.log("[v0] Password verification result:", valid)

    if (!valid) {
      return NextResponse.json(
        { error: "Invalid email or password" },
        { status: 401 }
      )
    }

    // Create session token
    const token = await createSession(user.id)
    console.log("[v0] Session created for user:", user.id, "token:", token.substring(0, 8))

    // Set the cookie BEFORE creating the response
    await setSessionCookie(token)

    // Create and return response with success
    return NextResponse.json(
      {
        success: true,
        user: {
          id: user.id,
          email: user.email,
          full_name: user.full_name,
          role: user.role,
        },
      },
      { status: 200 }
    )
  } catch (err) {
    console.error("[v0] Login error:", err)
    return NextResponse.json(
      { error: "Internal server error", details: String(err) },
      { status: 500 }
    )
  }
}

