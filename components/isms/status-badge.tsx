import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"

type StatusType =
  | "paid"
  | "partly_paid"
  | "outstanding"
  | "overdue"
  | "refunded"
  | "active"
  | "inactive"
  | "graduated"
  | "withdrawn"
  | "enrolled"
  | "in_progress"
  | "completed"
  | "dropped"
  | "success"
  | "partial"
  | "failed"
  | "in_progress"

const statusConfig: Record<
  string,
  { label: string; className: string }
> = {
  // Payment statuses
  paid: {
    label: "Paid",
    className: "bg-success/15 text-success border-success/30",
  },
  partly_paid: {
    label: "Partly Paid",
    className: "bg-warning/15 text-warning border-warning/30",
  },
  outstanding: {
    label: "Outstanding",
    className: "bg-muted text-muted-foreground border-border",
  },
  overdue: {
    label: "Overdue",
    className: "bg-destructive/15 text-destructive border-destructive/30",
  },
  refunded: {
    label: "Refunded",
    className: "bg-secondary text-secondary-foreground border-border",
  },
  // Student statuses
  active: {
    label: "Active",
    className: "bg-success/15 text-success border-success/30",
  },
  inactive: {
    label: "Inactive",
    className: "bg-muted text-muted-foreground border-border",
  },
  graduated: {
    label: "Graduated",
    className: "bg-primary/15 text-primary border-primary/30",
  },
  withdrawn: {
    label: "Withdrawn",
    className: "bg-destructive/15 text-destructive border-destructive/30",
  },
  // Enrollment statuses
  enrolled: {
    label: "Enrolled",
    className: "bg-primary/15 text-primary border-primary/30",
  },
  in_progress: {
    label: "In Progress",
    className: "bg-warning/15 text-warning border-warning/30",
  },
  completed: {
    label: "Completed",
    className: "bg-success/15 text-success border-success/30",
  },
  dropped: {
    label: "Dropped",
    className: "bg-destructive/15 text-destructive border-destructive/30",
  },
  // Sync statuses
  success: {
    label: "Success",
    className: "bg-success/15 text-success border-success/30",
  },
  partial: {
    label: "Partial",
    className: "bg-warning/15 text-warning border-warning/30",
  },
  failed: {
    label: "Failed",
    className: "bg-destructive/15 text-destructive border-destructive/30",
  },
}

interface StatusBadgeProps {
  status: StatusType | string
  className?: string
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const config = statusConfig[status] || {
    label: status,
    className: "bg-muted text-muted-foreground border-border",
  }

  return (
    <Badge
      variant="outline"
      className={cn("text-xs font-medium", config.className, className)}
    >
      {config.label}
    </Badge>
  )
}
