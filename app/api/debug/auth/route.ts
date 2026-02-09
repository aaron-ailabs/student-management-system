import { getDb } from "@/lib/db"
import bcrypt from "bcryptjs"

/**
 * Debug endpoint - Check database connection and password hash status
 * GET /api/debug/auth
 */
export async function GET() {
  try {
    const sql = getDb()

    // Test 1: Check if we can connect to database
    console.log("[v0] TEST 1: Checking database connection...")
    const connectionTest = await sql`SELECT 1 as test`
    console.log("[v0] Connection OK:", connectionTest)

    // Test 2: Check admin_users table exists and has data
    console.log("[v0] TEST 2: Querying admin_users table...")
    const users = await sql`SELECT id, email, password_hash FROM admin_users`
    console.log("[v0] Found admin users:", users.length)
    users.forEach((u: any) => {
      console.log(`[v0]   - ${u.email}: hash length=${u.password_hash?.length}, starts with $2=${u.password_hash?.startsWith("$2")}`)
    })

    // Test 3: Try to hash a password
    console.log("[v0] TEST 3: Testing bcrypt hash...")
    const testHash = await bcrypt.hash("admin123", 12)
    console.log("[v0] Hash created:", testHash.substring(0, 20) + "...")

    // Test 4: Try to verify against hash
    console.log("[v0] TEST 4: Testing bcrypt verify...")
    const isValid = await bcrypt.compare("admin123", testHash)
    console.log("[v0] Verify result:", isValid)

    // Test 5: Check sessions table
    console.log("[v0] TEST 5: Checking sessions table...")
    const sessions = await sql`SELECT count(*) as count FROM sessions`
    console.log("[v0] Session records:", sessions[0].count)

    return Response.json({
      status: "OK",
      dbConnected: true,
      adminUsersCount: users.length,
      adminUsers: users.map((u: any) => ({
        email: u.email,
        hashExists: !!u.password_hash,
        hashIsBcrypt: u.password_hash?.startsWith("$2"),
      })),
      bcryptWorks: isValid,
      sessionsCount: sessions[0].count,
    })
  } catch (err) {
    console.error("[v0] DEBUG ERROR:", err)
    return Response.json(
      {
        status: "ERROR",
        error: String(err),
        message: (err as any).message,
      },
      { status: 500 }
    )
  }
}
