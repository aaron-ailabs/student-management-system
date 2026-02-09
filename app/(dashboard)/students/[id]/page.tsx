"use client"

import React from "react"

import { use } from "react"
import useSWR from "swr"
import { format } from "date-fns"
import { ArrowLeft, Mail, Phone, MapPin, Briefcase, Calendar } from "lucide-react"
import Link from "next/link"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Skeleton } from "@/components/ui/skeleton"
import { Button } from "@/components/ui/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { StatusBadge } from "@/components/isms/status-badge"
import { WorkflowChecklist } from "@/components/isms/workflow-checklist"
import { NotesSection } from "@/components/isms/notes-section"
import type { Student, Enrollment, Payment, AcademicProgress, Note } from "@/lib/types"

interface StudentDetailData {
  student: Student
  enrollments: (Enrollment & { course_name: string; total_modules: number })[]
  payments: (Payment & { course_name: string })[]
  tasks: Array<{
    task_definition_id: string
    task_name: string
    task_description: string | null
    sort_order: number
    completed: boolean
    completed_at: string | null
    completed_by: string | null
    completed_by_name: string | null
    student_id: string
  }>
  progress: (AcademicProgress & {
    course_name: string
    total_modules: number
  })[]
  notes: Note[]
}

const fetcher = (url: string) => fetch(url).then((r) => r.json())

function formatCurrency(cents: number): string {
  return new Intl.NumberFormat("de-DE", {
    style: "currency",
    currency: "EUR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(cents / 100)
}

function LoadingSkeleton() {
  return (
    <div className="flex flex-col gap-6">
      <Skeleton className="h-8 w-48 bg-secondary" />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Skeleton className="h-64 bg-secondary lg:col-span-1" />
        <Skeleton className="h-64 bg-secondary lg:col-span-2" />
      </div>
    </div>
  )
}

export default function StudentProfilePage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = use(params)
  const { data, isLoading, mutate } = useSWR<StudentDetailData>(
    `/api/students/${id}`,
    fetcher
  )

  if (isLoading || !data) {
    return <LoadingSkeleton />
  }

  if (!data.student) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <p className="text-lg text-muted-foreground">Student not found</p>
        <Link href="/dashboard" className="mt-4 text-primary hover:underline">
          Back to Dashboard
        </Link>
      </div>
    )
  }

  const { student, enrollments, payments, tasks, progress, notes } = data

  return (
    <div className="flex flex-col gap-6">
      {/* Back button + name */}
      <div className="flex items-center gap-3">
        <Button
          variant="ghost"
          size="icon"
          asChild
          className="h-8 w-8"
        >
          <Link href="/dashboard" aria-label="Back to dashboard">
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <div>
          <h2 className="text-xl font-semibold text-foreground">
            {student.first_name} {student.last_name}
          </h2>
          <div className="flex items-center gap-2">
            <StatusBadge status={student.status} />
            <span className="text-sm text-muted-foreground">
              Enrolled {format(new Date(student.enrollment_date), "MMM d, yyyy")}
            </span>
          </div>
        </div>
      </div>

      {/* Main content grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Left column: Personal info + workflow */}
        <div className="flex flex-col gap-6 lg:col-span-1">
          {/* Personal Information */}
          <Card className="border-border bg-card">
            <CardHeader className="pb-3">
              <CardTitle className="text-base text-foreground">
                Personal Information
              </CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-3">
              <InfoRow
                icon={Mail}
                label="Email"
                value={student.email}
              />
              <InfoRow
                icon={Phone}
                label="Phone"
                value={student.phone || "Not provided"}
              />
              <InfoRow
                icon={MapPin}
                label="Country"
                value={student.country || "Not provided"}
              />
              <InfoRow
                icon={Briefcase}
                label="Profession"
                value={student.profession || "Not provided"}
              />
              <InfoRow
                icon={Calendar}
                label="Enrolled"
                value={format(new Date(student.enrollment_date), "MMMM d, yyyy")}
              />
            </CardContent>
          </Card>

          {/* Workflow Checklist */}
          <WorkflowChecklist
            tasks={tasks}
            studentId={id}
            onUpdate={() => mutate()}
          />
        </div>

        {/* Right column: Enrollments, Payments, Progress, Notes */}
        <div className="flex flex-col gap-6 lg:col-span-2">
          {/* Enrollments */}
          <Card className="border-border bg-card">
            <CardHeader className="pb-3">
              <CardTitle className="text-base text-foreground">
                Enrollments ({enrollments.length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              {enrollments.length === 0 ? (
                <p className="py-4 text-center text-sm text-muted-foreground">
                  No enrollments found.
                </p>
              ) : (
                <div className="rounded-lg border border-border">
                  <Table>
                    <TableHeader>
                      <TableRow className="border-border hover:bg-transparent">
                        <TableHead className="text-muted-foreground">Course</TableHead>
                        <TableHead className="text-muted-foreground">Progress</TableHead>
                        <TableHead className="text-muted-foreground">Status</TableHead>
                        <TableHead className="text-muted-foreground">Enrolled</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {enrollments.map((e) => (
                        <TableRow key={e.id} className="border-border">
                          <TableCell className="font-medium text-foreground">
                            {e.course_name}
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <Progress
                                value={e.progress_pct}
                                className="h-2 w-20 bg-secondary [&>div]:bg-primary"
                              />
                              <span className="text-xs text-muted-foreground">
                                {e.progress_pct}%
                              </span>
                            </div>
                          </TableCell>
                          <TableCell>
                            <StatusBadge status={e.status} />
                          </TableCell>
                          <TableCell className="text-muted-foreground">
                            {format(new Date(e.enrolled_at), "MMM d, yyyy")}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Payments */}
          <Card className="border-border bg-card">
            <CardHeader className="pb-3">
              <CardTitle className="text-base text-foreground">
                Payments ({payments.length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              {payments.length === 0 ? (
                <p className="py-4 text-center text-sm text-muted-foreground">
                  No payments found.
                </p>
              ) : (
                <div className="rounded-lg border border-border">
                  <Table>
                    <TableHeader>
                      <TableRow className="border-border hover:bg-transparent">
                        <TableHead className="text-muted-foreground">Invoice</TableHead>
                        <TableHead className="text-muted-foreground">Course</TableHead>
                        <TableHead className="text-muted-foreground">Amount</TableHead>
                        <TableHead className="text-muted-foreground">Status</TableHead>
                        <TableHead className="text-muted-foreground">Due</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {payments.map((p) => (
                        <TableRow key={p.id} className="border-border">
                          <TableCell className="font-mono text-sm text-foreground">
                            {p.invoice_number}
                          </TableCell>
                          <TableCell className="text-muted-foreground">
                            {p.course_name}
                          </TableCell>
                          <TableCell className="font-mono text-sm text-foreground">
                            {formatCurrency(p.amount_cents)}
                          </TableCell>
                          <TableCell>
                            <StatusBadge status={p.status} />
                          </TableCell>
                          <TableCell className="text-muted-foreground">
                            {format(new Date(p.due_date), "MMM d, yyyy")}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Academic Progress */}
          {progress.length > 0 && (
            <Card className="border-border bg-card">
              <CardHeader className="pb-3">
                <CardTitle className="text-base text-foreground">
                  Academic Progress
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-col gap-4">
                  {progress.map((p) => (
                    <div
                      key={p.id}
                      className="rounded-lg border border-border p-4"
                    >
                      <div className="flex items-center justify-between">
                        <h4 className="text-sm font-medium text-foreground">
                          {p.course_name}
                        </h4>
                        {p.exam_eligible && (
                          <StatusBadge status="active" className="text-xs" />
                        )}
                      </div>
                      <div className="mt-2 grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
                        <div>
                          <p className="text-muted-foreground">Modules</p>
                          <p className="font-medium text-foreground">
                            {p.modules_completed}/{p.total_modules}
                          </p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Current</p>
                          <p className="font-medium text-foreground">
                            {p.current_module || "—"}
                          </p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Exam</p>
                          <p className="font-medium text-foreground">
                            {p.exam_date
                              ? format(new Date(p.exam_date), "MMM d, yyyy")
                              : "Not scheduled"}
                          </p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Result</p>
                          <p className="font-medium text-foreground">
                            {p.exam_result || "—"}
                          </p>
                        </div>
                      </div>
                      {p.certificate_issued && p.certificate_number && (
                        <div className="mt-2 rounded-md bg-success/10 p-2">
                          <p className="text-xs text-success">
                            Certificate: {p.certificate_number}
                          </p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Notes */}
          <NotesSection
            notes={notes}
            studentId={id}
            onNoteAdded={() => mutate()}
          />
        </div>
      </div>
    </div>
  )
}

function InfoRow({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ComponentType<{ className?: string }>
  label: string
  value: string
}) {
  return (
    <div className="flex items-center gap-3">
      <Icon className="h-4 w-4 shrink-0 text-muted-foreground" />
      <div>
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="text-sm text-foreground">{value}</p>
      </div>
    </div>
  )
}
