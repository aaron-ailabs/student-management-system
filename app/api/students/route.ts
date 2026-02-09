import { NextResponse } from "next/server"
import { getSession } from "@/lib/auth"
import { getDb } from "@/lib/db"

export async function GET(request: Request) {
  const user = await getSession()
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const url = new URL(request.url)
  const search = url.searchParams.get("search") || ""
  const course = url.searchParams.get("course") || "all"
  const paymentStatus = url.searchParams.get("payment_status") || "all"
  const studentStatus = url.searchParams.get("student_status") || "all"
  const page = Math.max(1, parseInt(url.searchParams.get("page") || "1", 10))
  const perPage = Math.min(
    50,
    Math.max(1, parseInt(url.searchParams.get("per_page") || "10", 10))
  )
  const offset = (page - 1) * perPage

  const sql = getDb()

  // Build the query with conditional filters using CTEs
  const countResult = await sql`
    SELECT COUNT(DISTINCT s.id)::int AS total
    FROM students s
    LEFT JOIN enrollments e ON e.student_id = s.id
    LEFT JOIN payments p ON p.student_id = s.id
    LEFT JOIN courses c ON c.id = e.course_id
    WHERE
      (${search} = '' OR s.first_name ILIKE '%' || ${search} || '%' OR s.last_name ILIKE '%' || ${search} || '%' OR s.email ILIKE '%' || ${search} || '%')
      AND (${course} = 'all' OR c.id = ${course})
      AND (${paymentStatus} = 'all' OR p.status = ${paymentStatus})
      AND (${studentStatus} = 'all' OR s.status = ${studentStatus})
  `

  const total = countResult[0].total

  const rows = await sql`
    SELECT DISTINCT ON (s.id)
      s.id, s.first_name, s.last_name, s.email, s.profession, s.country,
      s.phone, s.enrollment_date, s.status,
      s.created_at, s.updated_at,
      (SELECT COUNT(*)::int FROM enrollments WHERE student_id = s.id) AS enrollment_count,
      (SELECT COALESCE(SUM(amount_cents), 0)::bigint FROM payments WHERE student_id = s.id AND status = 'paid') AS total_paid_cents,
      (SELECT c2.name FROM enrollments e2 JOIN courses c2 ON c2.id = e2.course_id WHERE e2.student_id = s.id ORDER BY e2.enrolled_at DESC LIMIT 1) AS latest_course,
      (SELECT p2.status FROM payments p2 WHERE p2.student_id = s.id ORDER BY p2.due_date DESC LIMIT 1) AS payment_status
    FROM students s
    LEFT JOIN enrollments e ON e.student_id = s.id
    LEFT JOIN payments p ON p.student_id = s.id
    LEFT JOIN courses c ON c.id = e.course_id
    WHERE
      (${search} = '' OR s.first_name ILIKE '%' || ${search} || '%' OR s.last_name ILIKE '%' || ${search} || '%' OR s.email ILIKE '%' || ${search} || '%')
      AND (${course} = 'all' OR c.id = ${course})
      AND (${paymentStatus} = 'all' OR p.status = ${paymentStatus})
      AND (${studentStatus} = 'all' OR s.status = ${studentStatus})
    ORDER BY s.id, s.enrollment_date DESC
    LIMIT ${perPage} OFFSET ${offset}
  `

  return NextResponse.json({
    data: rows.map((r) => ({
      ...r,
      total_paid_cents: Number(r.total_paid_cents),
    })),
    total,
    page,
    per_page: perPage,
    total_pages: Math.ceil(total / perPage),
  })
}
