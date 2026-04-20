"use client";

import { format, isPast, isToday } from "date-fns";
import { CalendarClock, MoreHorizontal, Pencil, Trash2 } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { TaskDialog } from "@/components/tasks/task-dialog";
import { cn } from "@/lib/utils";
import type { Database } from "@/lib/supabase/database.types";
import type { TaskInputT } from "@/app/dashboard/tasks/actions";

type Task = Database["public"]["Tables"]["tasks"]["Row"];
type Project = Database["public"]["Tables"]["projects"]["Row"];

const PRIORITY_VARIANT: Record<
  Task["priority"],
  "secondary" | "warning" | "destructive"
> = {
  low: "secondary",
  medium: "warning",
  high: "destructive",
};

export function TaskRow({
  task,
  projects,
  onUpdate,
  onDelete,
  disabled,
}: {
  task: Task;
  projects: Project[];
  onUpdate: (id: string, patch: Partial<TaskInputT>) => void;
  onDelete: (id: string) => void;
  disabled?: boolean;
}) {
  const project = task.project_id
    ? projects.find((p) => p.id === task.project_id)
    : null;

  const due = task.due_date ? new Date(task.due_date) : null;
  const isOverdue = due && task.status !== "done" && isPast(due) && !isToday(due);

  return (
    <div className="flex items-center gap-3 px-4 py-3">
      <Checkbox
        checked={task.status === "done"}
        onCheckedChange={(checked) =>
          onUpdate(task.id, { status: checked ? "done" : "todo" })
        }
        disabled={disabled}
      />
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <p
            className={cn(
              "truncate text-sm font-medium",
              task.status === "done" &&
                "text-muted-foreground line-through",
            )}
          >
            {task.title}
          </p>
          <Badge
            variant={PRIORITY_VARIANT[task.priority]}
            className="capitalize"
          >
            {task.priority}
          </Badge>
          {project ? (
            <span
              className="inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs text-muted-foreground"
              style={{ borderColor: project.color }}
            >
              <span
                className="h-1.5 w-1.5 rounded-full"
                style={{ backgroundColor: project.color }}
              />
              {project.name}
            </span>
          ) : null}
        </div>
        <div className="mt-1 flex items-center gap-3 text-xs text-muted-foreground">
          {due ? (
            <span
              className={cn(
                "inline-flex items-center gap-1",
                isOverdue && "text-destructive",
              )}
            >
              <CalendarClock className="h-3.5 w-3.5" />
              {format(due, "MMM d, yyyy")}
            </span>
          ) : null}
          {task.description ? (
            <span className="line-clamp-1 max-w-md">{task.description}</span>
          ) : null}
        </div>
      </div>

      <Select
        value={task.status}
        onValueChange={(v) =>
          onUpdate(task.id, { status: v as Task["status"] })
        }
      >
        <SelectTrigger className="h-8 w-[140px]">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="todo">To do</SelectItem>
          <SelectItem value="in_progress">In progress</SelectItem>
          <SelectItem value="done">Done</SelectItem>
        </SelectContent>
      </Select>

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button size="icon" variant="ghost" disabled={disabled}>
            <MoreHorizontal className="h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <EditTaskMenuItem
            task={task}
            projects={projects}
            onUpdate={(patch) => onUpdate(task.id, patch)}
          />
          <DropdownMenuItem
            className="text-destructive focus:text-destructive"
            onClick={() => onDelete(task.id)}
          >
            <Trash2 className="mr-2 h-4 w-4" />
            Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}

function EditTaskMenuItem({
  task,
  projects,
  onUpdate,
}: {
  task: Task;
  projects: Project[];
  onUpdate: (patch: Partial<TaskInputT>) => void;
}) {
  return (
    <TaskDialog
      projects={projects}
      task={task}
      onSubmit={async (input) => {
        onUpdate(input);
      }}
      trigger={
        <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
          <Pencil className="mr-2 h-4 w-4" />
          Edit
        </DropdownMenuItem>
      }
    />
  );
}
