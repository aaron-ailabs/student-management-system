import { NextResponse } from "next/server"
import { getSession } from "@/lib/auth"
import { getDb } from "@/lib/db"
import { z } from "zod"

export async function GET() {
  const user = await getSession()
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  if (user.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  const sql = getDb()
  const logs = await sql`
    SELECT sl.*, a.full_name AS triggered_by_name
    FROM sync_logs sl
    LEFT JOIN admin_users a ON a.id = sl.initiated_by
    ORDER BY sl.started_at DESC
    LIMIT 50
  `

  return NextResponse.json({ logs })
}

const syncSchema = z.object({
  sync_type: z.enum(["full", "students", "payments", "enrollments"]),
})

export async function POST(request: Request) {
  const user = await getSession()
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  if (user.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  const body = await request.json()
  const parsed = syncSchema.safeParse(body)

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.errors[0].message },
      { status: 400 }
    )
  }

  const sql = getDb()
  const { sync_type } = parsed.data

  // Create sync log entry (in_progress)
  const result = await sql`
    INSERT INTO sync_logs (sync_type, status, initiated_by, started_at)
    VALUES (${sync_type}, 'in_progress', ${user.id}, NOW())
    RETURNING *
  `

  const syncId = result[0].id

  // Simulate sync completion (in production, this would be an async job)
  const recordCount = Math.floor(Math.random() * 50) + 10
  const createdCount = Math.floor(recordCount * 0.6)
  const updatedCount = recordCount - createdCount

  await sql`
    UPDATE sync_logs
    SET status = 'completed', records_processed = ${recordCount}, records_created = ${createdCount},
        records_updated = ${updatedCount}, completed_at = NOW()
    WHERE id = ${syncId}
  `

  const updated = await sql`
    SELECT sl.*, a.full_name AS triggered_by_name
    FROM sync_logs sl
    LEFT JOIN admin_users a ON a.id = sl.initiated_by
    WHERE sl.id = ${syncId}
  `

  return NextResponse.json({ log: updated[0] })
}
