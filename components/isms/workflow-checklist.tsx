"use client"

import { useState } from "react"
import { format } from "date-fns"
import { Checkbox } from "@/components/ui/checkbox"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ClipboardCheck } from "lucide-react"
import { toast } from "sonner"

interface TaskItem {
  task_definition_id: string
  task_name: string
  task_description: string | null
  sort_order: number
  completed: boolean
  completed_at: string | null
  completed_by_name: string | null
  student_id: string
}

interface WorkflowChecklistProps {
  tasks: TaskItem[]
  studentId: string
  onUpdate: () => void
}

export function WorkflowChecklist({
  tasks,
  studentId,
  onUpdate,
}: WorkflowChecklistProps) {
  const [updating, setUpdating] = useState<string | null>(null)
  const completedCount = tasks.filter((t) => t.completed).length

  async function toggleTask(taskDefId: string, completed: boolean) {
    setUpdating(taskDefId)
    try {
      const res = await fetch(`/api/students/${studentId}/tasks`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          task_definition_id: taskDefId,
          completed,
        }),
      })

      if (!res.ok) {
        throw new Error("Failed to update task")
      }

      toast.success(completed ? "Task completed" : "Task unchecked")
      onUpdate()
    } catch {
      toast.error("Failed to update task")
    } finally {
      setUpdating(null)
    }
  }

  return (
    <Card className="border-border bg-card">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ClipboardCheck className="h-5 w-5 text-primary" />
            <CardTitle className="text-base text-foreground">
              Admin Workflow
            </CardTitle>
          </div>
          <span className="text-sm text-muted-foreground">
            {completedCount}/{tasks.length} completed
          </span>
        </div>
        {/* Progress bar */}
        <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-secondary">
          <div
            className="h-full rounded-full bg-primary transition-all duration-300"
            style={{
              width: `${tasks.length > 0 ? (completedCount / tasks.length) * 100 : 0}%`,
            }}
          />
        </div>
      </CardHeader>
      <CardContent className="flex flex-col gap-1">
        {tasks
          .sort((a, b) => a.sort_order - b.sort_order)
          .map((task) => (
            <div
              key={task.task_definition_id}
              className="flex items-start gap-3 rounded-lg px-3 py-2.5 transition-colors hover:bg-secondary/50"
            >
              <Checkbox
                checked={task.completed}
                onCheckedChange={(checked) =>
                  toggleTask(task.task_definition_id, checked === true)
                }
                disabled={updating === task.task_definition_id}
                className="mt-0.5 border-border data-[state=checked]:border-primary data-[state=checked]:bg-primary"
                aria-label={`Mark "${task.task_name}" as ${task.completed ? "incomplete" : "complete"}`}
              />
              <div className="flex-1">
                <p
                  className={`text-sm font-medium ${
                    task.completed
                      ? "text-muted-foreground line-through"
                      : "text-foreground"
                  }`}
                >
                  {task.task_name}
                </p>
                {task.task_description && (
                  <p className="text-xs text-muted-foreground">
                    {task.task_description}
                  </p>
                )}
                {task.completed && task.completed_at && (
                  <p className="mt-1 text-xs text-muted-foreground">
                    Completed {format(new Date(task.completed_at), "MMM d, yyyy")}
                    {task.completed_by_name && ` by ${task.completed_by_name}`}
                  </p>
                )}
              </div>
            </div>
          ))}
      </CardContent>
    </Card>
  )
}
