"use client"

import { useState } from "react"
import useSWR from "swr"
import { format } from "date-fns"
import {
  RefreshCw,
  Database,
  Users,
  CreditCard,
  GraduationCap,
  Loader2,
  ShieldAlert,
} from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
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
import { useAuth } from "@/components/auth-provider"
import { toast } from "sonner"
import type { SyncLog } from "@/lib/types"

const fetcher = (url: string) =>
  fetch(url).then((r) => {
    if (r.status === 403) throw new Error("Forbidden")
    return r.json()
  })

const syncActions = [
  {
    type: "full" as const,
    label: "Full Sync",
    description: "Synchronize all data across systems",
    icon: Database,
  },
  {
    type: "students" as const,
    label: "Students",
    description: "Sync student records only",
    icon: Users,
  },
  {
    type: "payments" as const,
    label: "Payments",
    description: "Sync payment data only",
    icon: CreditCard,
  },
  {
    type: "enrollments" as const,
    label: "Enrollments",
    description: "Sync enrollment records only",
    icon: GraduationCap,
  },
]

export default function SyncPage() {
  const { user } = useAuth()
  const [syncing, setSyncing] = useState<string | null>(null)

  const {
    data,
    isLoading,
    mutate,
  } = useSWR<{ logs: (SyncLog & { triggered_by_name: string })[] }>(
    user?.role === "admin" ? "/api/sync" : null,
    fetcher
  )

  if (user?.role !== "admin") {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <ShieldAlert className="mb-4 h-12 w-12 text-destructive" />
        <h2 className="text-lg font-semibold text-foreground">
          Access Denied
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Only administrators can access sync management.
        </p>
      </div>
    )
  }

  async function triggerSync(syncType: string) {
    setSyncing(syncType)
    try {
      const res = await fetch("/api/sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sync_type: syncType }),
      })

      if (!res.ok) {
        throw new Error("Sync failed")
      }

      const result = await res.json()
      if (result.log.status === "success") {
        toast.success(
          `Sync completed: ${result.log.records_synced} records synchronized`
        )
      } else if (result.log.status === "partial") {
        toast.warning(
          `Sync partial: ${result.log.records_synced} records synced, ${result.log.errors} errors`
        )
      }

      mutate()
    } catch {
      toast.error("Failed to trigger sync")
    } finally {
      setSyncing(null)
    }
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Sync Actions */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {syncActions.map((action) => (
          <Card key={action.type} className="border-border bg-card">
            <CardContent className="flex flex-col gap-3 p-5">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-secondary">
                <action.icon className="h-5 w-5 text-primary" />
              </div>
              <div>
                <h3 className="text-sm font-medium text-foreground">
                  {action.label}
                </h3>
                <p className="text-xs text-muted-foreground">
                  {action.description}
                </p>
              </div>
              <Button
                variant="outline"
                size="sm"
                className="w-full border-input bg-transparent"
                disabled={syncing !== null}
                onClick={() => triggerSync(action.type)}
              >
                {syncing === action.type ? (
                  <>
                    <Loader2 className="mr-1.5 h-3 w-3 animate-spin" />
                    Syncing...
                  </>
                ) : (
                  <>
                    <RefreshCw className="mr-1.5 h-3 w-3" />
                    Run Sync
                  </>
                )}
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Sync History */}
      <Card className="border-border bg-card">
        <CardHeader className="pb-3">
          <CardTitle className="text-base text-foreground">
            Sync History
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
          ) : !data?.logs || data.logs.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">
              No sync history available.
            </p>
          ) : (
            <div className="rounded-lg border border-border">
              <Table>
                <TableHeader>
                  <TableRow className="border-border hover:bg-transparent">
                    <TableHead className="text-muted-foreground">Type</TableHead>
                    <TableHead className="text-muted-foreground">Status</TableHead>
                    <TableHead className="text-muted-foreground">Records</TableHead>
                    <TableHead className="text-muted-foreground">Errors</TableHead>
                    <TableHead className="text-muted-foreground">Triggered By</TableHead>
                    <TableHead className="text-muted-foreground">Started</TableHead>
                    <TableHead className="text-muted-foreground">Details</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.logs.map((log) => (
                    <TableRow key={log.id} className="border-border">
                      <TableCell className="capitalize text-foreground">
                        {log.sync_type}
                      </TableCell>
                      <TableCell>
                        <StatusBadge status={log.status} />
                      </TableCell>
                      <TableCell className="font-mono text-sm text-foreground">
                        {log.records_synced}
                      </TableCell>
                      <TableCell
                        className={`font-mono text-sm ${
                          log.errors > 0
                            ? "text-destructive"
                            : "text-muted-foreground"
                        }`}
                      >
                        {log.errors}
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {log.triggered_by_name}
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {format(
                          new Date(log.started_at),
                          "MMM d, yyyy HH:mm"
                        )}
                      </TableCell>
                      <TableCell className="max-w-[200px] truncate text-muted-foreground">
                        {log.details || "—"}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
