"use client"

import Link from "next/link"
import { format } from "date-fns"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Skeleton } from "@/components/ui/skeleton"
import { StatusBadge } from "@/components/isms/status-badge"
import type { StudentWithDetails } from "@/lib/types"

interface StudentTableProps {
  students: StudentWithDetails[]
  loading: boolean
}

function formatCurrency(cents: number): string {
  return new Intl.NumberFormat("en-EU", {
    style: "currency",
    currency: "EUR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(cents / 100)
}

function TableSkeleton() {
  return (
    <>
      {Array.from({ length: 5 }).map((_, i) => (
        <TableRow key={`skeleton-${i}`} className="border-border">
          <TableCell>
            <Skeleton className="h-5 w-32 bg-secondary" />
          </TableCell>
          <TableCell>
            <Skeleton className="h-5 w-40 bg-secondary" />
          </TableCell>
          <TableCell>
            <Skeleton className="h-5 w-24 bg-secondary" />
          </TableCell>
          <TableCell>
            <Skeleton className="h-5 w-36 bg-secondary" />
          </TableCell>
          <TableCell>
            <Skeleton className="h-5 w-20 bg-secondary" />
          </TableCell>
          <TableCell>
            <Skeleton className="h-5 w-16 bg-secondary" />
          </TableCell>
          <TableCell>
            <Skeleton className="h-5 w-20 bg-secondary" />
          </TableCell>
        </TableRow>
      ))}
    </>
  )
}

export function StudentTable({ students, loading }: StudentTableProps) {
  return (
    <div className="rounded-lg border border-border">
      <Table>
        <TableHeader>
          <TableRow className="border-border hover:bg-transparent">
            <TableHead className="text-muted-foreground">Name</TableHead>
            <TableHead className="text-muted-foreground">Email</TableHead>
            <TableHead className="text-muted-foreground">Country</TableHead>
            <TableHead className="text-muted-foreground">Course</TableHead>
            <TableHead className="text-muted-foreground">Payment</TableHead>
            <TableHead className="text-muted-foreground">Paid</TableHead>
            <TableHead className="text-muted-foreground">Status</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {loading ? (
            <TableSkeleton />
          ) : students.length === 0 ? (
            <TableRow className="border-border">
              <TableCell
                colSpan={7}
                className="h-32 text-center text-muted-foreground"
              >
                No students found matching your filters.
              </TableCell>
            </TableRow>
          ) : (
            students.map((student) => (
              <TableRow
                key={student.id}
                className="border-border transition-colors hover:bg-secondary/50"
              >
                <TableCell>
                  <Link
                    href={`/students/${student.id}`}
                    className="font-medium text-foreground transition-colors hover:text-primary"
                  >
                    {student.first_name} {student.last_name}
                  </Link>
                </TableCell>
                <TableCell className="text-muted-foreground">
                  {student.email}
                </TableCell>
                <TableCell className="text-muted-foreground">
                  {student.country || "—"}
                </TableCell>
                <TableCell className="max-w-[200px] truncate text-muted-foreground">
                  {student.latest_course || "—"}
                </TableCell>
                <TableCell>
                  {student.payment_status ? (
                    <StatusBadge status={student.payment_status} />
                  ) : (
                    <span className="text-muted-foreground">—</span>
                  )}
                </TableCell>
                <TableCell className="font-mono text-sm text-foreground">
                  {formatCurrency(student.total_paid_cents)}
                </TableCell>
                <TableCell>
                  <StatusBadge status={student.status} />
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  )
}
