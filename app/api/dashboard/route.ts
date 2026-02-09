import { NextResponse } from "next/server"
import { getSession } from "@/lib/auth"
import { getDb } from "@/lib/db"

export async function GET() {
  const user = await getSession()
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const sql = getDb()

  const [studentStats, enrollmentStats, paymentStats, courseStats] =
    await Promise.all([
      sql`
      SELECT
        COUNT(*)::int AS total_students,
        COUNT(*) FILTER (WHERE status = 'active')::int AS active_students
      FROM students
    `,
      sql`
      SELECT
        COUNT(*)::int AS total_enrollments,
        COUNT(*) FILTER (WHERE status = 'completed')::int AS completed_enrollments
      FROM enrollments
    `,
      sql`
      SELECT
        COALESCE(SUM(amount_cents) FILTER (WHERE status = 'paid'), 0)::bigint AS total_revenue_cents,
        COUNT(*) FILTER (WHERE status = 'outstanding')::int AS outstanding_payments,
        COUNT(*) FILTER (WHERE status = 'overdue')::int AS overdue_payments
      FROM payments
    `,
      sql`
      SELECT
        c.name,
        COUNT(e.id) FILTER (WHERE e.status != 'dropped')::int AS enrolled,
        COUNT(e.id) FILTER (WHERE e.status = 'completed')::int AS completed
      FROM courses c
      LEFT JOIN enrollments e ON e.course_id = c.id
      GROUP BY c.id, c.name
      ORDER BY c.name
    `,
    ])

  return NextResponse.json({
    total_students: studentStats[0].total_students,
    active_students: studentStats[0].active_students,
    total_enrollments: enrollmentStats[0].total_enrollments,
    completed_enrollments: enrollmentStats[0].completed_enrollments,
    total_revenue_cents: Number(paymentStats[0].total_revenue_cents),
    outstanding_payments: paymentStats[0].outstanding_payments,
    overdue_payments: paymentStats[0].overdue_payments,
    courses: courseStats,
  })
}
