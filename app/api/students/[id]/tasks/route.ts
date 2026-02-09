import { NextResponse } from "next/server"
import { getSession } from "@/lib/auth"
import { getDb } from "@/lib/db"
import { z } from "zod"

const toggleTaskSchema = z.object({
  task_definition_id: z.string().uuid(),
  completed: z.boolean(),
})

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getSession()
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const { id: studentId } = await params
  const body = await request.json()
  const parsed = toggleTaskSchema.safeParse(body)

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.errors[0].message },
      { status: 400 }
    )
  }

  const { task_definition_id, completed } = parsed.data
  const sql = getDb()

  if (completed) {
    await sql`
      INSERT INTO student_tasks (student_id, task_definition_id, completed, completed_at, completed_by)
      VALUES (${studentId}, ${task_definition_id}, true, NOW(), ${user.id})
      ON CONFLICT (student_id, task_definition_id)
      DO UPDATE SET completed = true, completed_at = NOW(), completed_by = ${user.id}
    `
  } else {
    await sql`
      UPDATE student_tasks
      SET completed = false, completed_at = NULL, completed_by = NULL
      WHERE student_id = ${studentId} AND task_definition_id = ${task_definition_id}
    `
  }

  return NextResponse.json({ success: true })
}
