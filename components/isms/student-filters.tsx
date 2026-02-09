"use client"

import { Search } from "lucide-react"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import type { Course } from "@/lib/types"

interface StudentFiltersProps {
  search: string
  onSearchChange: (value: string) => void
  course: string
  onCourseChange: (value: string) => void
  paymentStatus: string
  onPaymentStatusChange: (value: string) => void
  studentStatus: string
  onStudentStatusChange: (value: string) => void
  courses: Course[]
}

export function StudentFilters({
  search,
  onSearchChange,
  course,
  onCourseChange,
  paymentStatus,
  onPaymentStatusChange,
  studentStatus,
  onStudentStatusChange,
  courses,
}: StudentFiltersProps) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
      <div className="relative flex-1">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Search students..."
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          className="border-input bg-secondary pl-9 text-foreground placeholder:text-muted-foreground"
        />
      </div>
      <Select value={course} onValueChange={onCourseChange}>
        <SelectTrigger className="w-full border-input bg-secondary text-foreground sm:w-48">
          <SelectValue placeholder="All Courses" />
        </SelectTrigger>
        <SelectContent className="border-border bg-popover">
          <SelectItem value="all">All Courses</SelectItem>
          {courses.map((c) => (
            <SelectItem key={c.id} value={c.id}>
              {c.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Select value={paymentStatus} onValueChange={onPaymentStatusChange}>
        <SelectTrigger className="w-full border-input bg-secondary text-foreground sm:w-40">
          <SelectValue placeholder="Payment Status" />
        </SelectTrigger>
        <SelectContent className="border-border bg-popover">
          <SelectItem value="all">All Payments</SelectItem>
          <SelectItem value="paid">Paid</SelectItem>
          <SelectItem value="partly_paid">Partly Paid</SelectItem>
          <SelectItem value="outstanding">Outstanding</SelectItem>
          <SelectItem value="overdue">Overdue</SelectItem>
        </SelectContent>
      </Select>
      <Select value={studentStatus} onValueChange={onStudentStatusChange}>
        <SelectTrigger className="w-full border-input bg-secondary text-foreground sm:w-36">
          <SelectValue placeholder="Student Status" />
        </SelectTrigger>
        <SelectContent className="border-border bg-popover">
          <SelectItem value="all">All Status</SelectItem>
          <SelectItem value="active">Active</SelectItem>
          <SelectItem value="inactive">Inactive</SelectItem>
          <SelectItem value="graduated">Graduated</SelectItem>
          <SelectItem value="withdrawn">Withdrawn</SelectItem>
        </SelectContent>
      </Select>
    </div>
  )
}
