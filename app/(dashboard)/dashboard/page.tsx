"use client"

import { useState, useCallback } from "react"
import useSWR from "swr"
import {
  Users,
  GraduationCap,
  CreditCard,
  AlertTriangle,
} from "lucide-react"
import { MetricCard } from "@/components/isms/metric-card"
import { StudentFilters } from "@/components/isms/student-filters"
import { StudentTable } from "@/components/isms/student-table"
import { PaginationControls } from "@/components/isms/pagination-controls"
import type { DashboardMetrics, PaginatedResponse, StudentWithDetails, Course } from "@/lib/types"

const fetcher = (url: string) => fetch(url).then((r) => r.json())

function formatCurrency(cents: number): string {
  return new Intl.NumberFormat("de-DE", {
    style: "currency",
    currency: "EUR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(cents / 100)
}

export default function DashboardPage() {
  const [search, setSearch] = useState("")
  const [course, setCourse] = useState("all")
  const [paymentStatus, setPaymentStatus] = useState("all")
  const [studentStatus, setStudentStatus] = useState("all")
  const [page, setPage] = useState(1)
  const [perPage, setPerPage] = useState(10)

  const { data: metrics } = useSWR<DashboardMetrics>(
    "/api/dashboard",
    fetcher
  )

  const { data: coursesData } = useSWR<{ courses: Course[] }>(
    "/api/courses",
    fetcher
  )

  const queryParams = new URLSearchParams({
    search,
    course,
    payment_status: paymentStatus,
    student_status: studentStatus,
    page: page.toString(),
    per_page: perPage.toString(),
  }).toString()

  const { data: studentsData, isLoading: studentsLoading } = useSWR<
    PaginatedResponse<StudentWithDetails>
  >(`/api/students?${queryParams}`, fetcher)

  const handleSearchChange = useCallback(
    (value: string) => {
      setSearch(value)
      setPage(1)
    },
    []
  )

  const handleFilterChange = useCallback(
    (setter: (v: string) => void) => (value: string) => {
      setter(value)
      setPage(1)
    },
    []
  )

  const handlePerPageChange = useCallback((value: number) => {
    setPerPage(value)
    setPage(1)
  }, [])

  return (
    <div className="flex flex-col gap-6">
      {/* Metric Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <MetricCard
          title="Total Students"
          value={metrics?.total_students ?? "—"}
          subtitle={`${metrics?.active_students ?? 0} active`}
          icon={Users}
          variant="default"
        />
        <MetricCard
          title="Enrollments"
          value={metrics?.total_enrollments ?? "—"}
          subtitle={`${metrics?.completed_enrollments ?? 0} completed`}
          icon={GraduationCap}
          variant="success"
        />
        <MetricCard
          title="Revenue"
          value={
            metrics ? formatCurrency(metrics.total_revenue_cents) : "—"
          }
          subtitle={`${metrics?.outstanding_payments ?? 0} outstanding`}
          icon={CreditCard}
          variant="default"
        />
        <MetricCard
          title="Overdue Payments"
          value={metrics?.overdue_payments ?? "—"}
          subtitle="Requires attention"
          icon={AlertTriangle}
          variant={
            metrics && metrics.overdue_payments > 0
              ? "destructive"
              : "default"
          }
        />
      </div>

      {/* Filters */}
      <StudentFilters
        search={search}
        onSearchChange={handleSearchChange}
        course={course}
        onCourseChange={handleFilterChange(setCourse)}
        paymentStatus={paymentStatus}
        onPaymentStatusChange={handleFilterChange(setPaymentStatus)}
        studentStatus={studentStatus}
        onStudentStatusChange={handleFilterChange(setStudentStatus)}
        courses={coursesData?.courses ?? []}
      />

      {/* Student Table */}
      <StudentTable
        students={studentsData?.data ?? []}
        loading={studentsLoading}
      />

      {/* Pagination */}
      {studentsData && studentsData.total > 0 && (
        <PaginationControls
          page={studentsData.page}
          totalPages={studentsData.total_pages}
          perPage={studentsData.per_page}
          total={studentsData.total}
          onPageChange={setPage}
          onPerPageChange={handlePerPageChange}
        />
      )}
    </div>
  )
}
