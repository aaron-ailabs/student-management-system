import { NextResponse } from "next/server"
import { getSession } from "@/lib/auth"
import { getDb } from "@/lib/db"
import { z } from "zod"

const createNoteSchema = z.object({
  content: z.string().min(1, "Note cannot be empty").max(2000),
})

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getSession()
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const { id: studentId } = await params
  const body = await request.json()
  const parsed = createNoteSchema.safeParse(body)

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.errors[0].message },
      { status: 400 }
    )
  }

  const sql = getDb()

  // Verify student exists
  const student = await sql`SELECT id FROM students WHERE id = ${studentId}`
  if (student.length === 0) {
    return NextResponse.json({ error: "Student not found" }, { status: 404 })
  }

  const result = await sql`
    INSERT INTO notes (student_id, author_id, content)
    VALUES (${studentId}, ${user.id}, ${parsed.data.content})
    RETURNING *
  `

  return NextResponse.json({
    ...result[0],
    admin_name: user.full_name,
  })
}
