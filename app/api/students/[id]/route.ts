import { NextResponse } from "next/server"
import { getSession } from "@/lib/auth"
import { getDb } from "@/lib/db"

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getSession()
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const { id } = await params
  const sql = getDb()

  const [students, enrollments, payments, tasks, progress, notes] =
    await Promise.all([
      sql`SELECT * FROM students WHERE id = ${id} LIMIT 1`,
      sql`
      SELECT e.*, c.name AS course_name, c.total_modules
      FROM enrollments e
      JOIN courses c ON c.id = e.course_id
      WHERE e.student_id = ${id}
      ORDER BY e.enrolled_at DESC
    `,
      sql`
      SELECT p.*, c.name AS course_name
      FROM payments p
      JOIN enrollments e ON e.id = p.enrollment_id
      JOIN courses c ON c.id = e.course_id
      WHERE p.student_id = ${id}
      ORDER BY p.due_date DESC
    `,
      sql`
      SELECT st.*, td.name AS task_name, td.description AS task_description, td.sort_order,
        a.full_name AS completed_by_name
      FROM admin_task_definitions td
      LEFT JOIN student_tasks st ON st.task_definition_id = td.id AND st.student_id = ${id}
      LEFT JOIN admin_users a ON a.id = st.completed_by
      ORDER BY td.sort_order ASC
    `,
      sql`
      SELECT ap.*, c.name AS course_name, c.total_modules
      FROM academic_progress ap
      JOIN enrollments e ON e.id = ap.enrollment_id
      JOIN courses c ON c.id = e.course_id
      WHERE ap.student_id = ${id}
      ORDER BY c.name
    `,
      sql`
      SELECT n.*, a.full_name AS admin_name
      FROM notes n
      JOIN admin_users a ON a.id = n.author_id
      WHERE n.student_id = ${id}
      ORDER BY n.created_at DESC
    `,
    ])

  if (students.length === 0) {
    return NextResponse.json({ error: "Student not found" }, { status: 404 })
  }

  return NextResponse.json({
    student: students[0],
    enrollments,
    payments,
    tasks: tasks.map((t) => ({
      task_definition_id: t.id || t.task_definition_id,
      task_name: t.task_name || t.name,
      task_description: t.task_description || t.description,
      sort_order: t.sort_order,
      completed: t.completed ?? false,
      completed_at: t.completed_at,
      completed_by: t.completed_by,
      completed_by_name: t.completed_by_name,
      student_id: id,
    })),
    progress,
    notes,
  })
}
