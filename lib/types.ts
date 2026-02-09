export type AdminRole = "admin" | "staff"

export interface AdminUser {
  id: string
  email: string
  full_name: string
  role: AdminRole
  created_at: string
}

export interface SessionUser {
  id: string
  email: string
  full_name: string
  role: AdminRole
}

export type StudentStatus = "active" | "inactive" | "graduated" | "withdrawn"

export interface Student {
  id: string
  first_name: string
  last_name: string
  email: string
  profession: string | null
  country: string | null
  phone: string | null
  enrollment_date: string
  status: StudentStatus
  created_at: string
  updated_at: string
}

export interface StudentWithDetails extends Student {
  enrollment_count: number
  total_paid_cents: number
  latest_course: string | null
  payment_status: PaymentStatus | null
}

export interface Course {
  id: string
  name: string
  description: string | null
  total_modules: number
  price_cents: number
  currency: string
}

export type EnrollmentStatus = "enrolled" | "in_progress" | "completed" | "dropped"

export interface Enrollment {
  id: string
  student_id: string
  course_id: string
  progress_pct: number
  status: EnrollmentStatus
  enrolled_at: string
  completed_at: string | null
  course_name?: string
  total_modules?: number
}

export type PaymentStatus = "outstanding" | "partly_paid" | "paid" | "overdue" | "refunded"

export interface Payment {
  id: string
  student_id: string
  enrollment_id: string
  amount_cents: number
  currency: string
  status: PaymentStatus
  due_date: string
  paid_at: string | null
  payment_method: string | null
  invoice_number: string
  course_name?: string
}

export interface AdminTaskDefinition {
  id: string
  name: string
  description: string | null
  sort_order: number
}

export interface StudentTask {
  id: string
  student_id: string
  task_definition_id: string
  completed: boolean
  completed_at: string | null
  completed_by: string | null
  task_name?: string
  task_description?: string | null
  sort_order?: number
  completed_by_name?: string | null
}

export interface AcademicProgress {
  id: string
  student_id: string
  enrollment_id: string
  modules_completed: number
  current_module: string | null
  exam_eligible: boolean
  exam_date: string | null
  exam_result: string | null
  certificate_issued: boolean
  certificate_number: string | null
  course_name?: string
  total_modules?: number
}

export interface Note {
  id: string
  student_id: string
  author_id: string
  content: string
  created_at: string
  admin_name?: string
}

export type SyncStatus = "pending" | "in_progress" | "completed" | "failed"

export interface SyncLog {
  id: string
  initiated_by: string
  sync_type: string
  status: SyncStatus
  records_processed: number
  records_created: number
  records_updated: number
  records_failed: number
  error_message: string | null
  started_at: string
  completed_at: string | null
  triggered_by_name?: string
}

export interface DashboardMetrics {
  total_students: number
  active_students: number
  total_enrollments: number
  completed_enrollments: number
  total_revenue_cents: number
  outstanding_payments: number
  overdue_payments: number
  courses: Array<{
    name: string
    enrolled: number
    completed: number
  }>
}

export interface PaginatedResponse<T> {
  data: T[]
  total: number
  page: number
  per_page: number
  total_pages: number
}

export interface StudentFilters {
  search?: string
  course?: string
  payment_status?: PaymentStatus | "all"
  student_status?: StudentStatus | "all"
  page?: number
  per_page?: number
}
