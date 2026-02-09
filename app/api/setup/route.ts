import { NextResponse } from "next/server"
import { getDb } from "@/lib/db"
import bcrypt from "bcryptjs"

let setupCompleted = false

// One-time setup endpoint to hash admin passwords correctly.
// Generates real bcrypt hashes for the seeded admin users.
export async function POST() {
  try {
    // Only run setup once per server process
    if (setupCompleted) {
      return NextResponse.json({ message: "Setup already completed" })
    }

    const sql = getDb()

    // Check if passwords are already hashed (starts with $2 = bcrypt)
    const users = await sql`
      SELECT id, password_hash FROM admin_users LIMIT 1
    `

    if (users.length > 0 && users[0].password_hash?.startsWith("$2")) {
      setupCompleted = true
      return NextResponse.json({ message: "Passwords already hashed" })
    }

    const adminHash = await bcrypt.hash("admin123", 12)
    const staffHash = await bcrypt.hash("staff123", 12)

    await sql`
      UPDATE admin_users
      SET password_hash = ${adminHash}
      WHERE email = 'admin@isms.edu'
    `

    await sql`
      UPDATE admin_users
      SET password_hash = ${staffHash}
      WHERE email = 'staff@isms.edu'
    `

    setupCompleted = true
    console.log("[v0] Admin passwords hashed successfully")
    return NextResponse.json({ message: "Admin passwords updated successfully" })
  } catch (err) {
    console.error("[v0] Setup error:", err)
    return NextResponse.json(
      { error: "Setup failed", details: String(err) },
      { status: 500 }
    )
  }
}
