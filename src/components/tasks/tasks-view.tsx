"use client";

import { useTransition } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Plus } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { TaskDialog } from "@/components/tasks/task-dialog";
import { TaskRow } from "@/components/tasks/task-row";
import type { Database } from "@/lib/supabase/database.types";
import { createTask, deleteTask, updateTask } from "@/app/dashboard/tasks/actions";

type Task = Database["public"]["Tables"]["tasks"]["Row"];
type Project = Database["public"]["Tables"]["projects"]["Row"];

export function TasksView({
  tasks,
  projects,
  filters,
  plan,
}: {
  tasks: Task[];
  projects: Project[];
  filters: { status: string; priority: string; project: string };
  plan: "free" | "pro";
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  function setFilter(key: string, value: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (value === "all") params.delete(key);
    else params.set(key, value);
    router.push(`/dashboard/tasks?${params.toString()}`);
  }

  async function onCreate(input: Parameters<typeof createTask>[0]) {
    try {
      await createTask(input);
      toast.success("Task created");
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to create task");
      throw err;
    }
  }

  async function onUpdate(
    id: string,
    patch: Parameters<typeof updateTask>[1],
  ) {
    startTransition(async () => {
      try {
        await updateTask(id, patch);
        router.refresh();
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Update failed");
      }
    });
  }

  async function onDelete(id: string) {
    startTransition(async () => {
      try {
        await deleteTask(id);
        toast.success("Task deleted");
        router.refresh();
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Delete failed");
      }
    });
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Tasks</h1>
          <p className="text-sm text-muted-foreground">
            {tasks.length} task{tasks.length === 1 ? "" : "s"}
            {plan === "free" ? " · free plan (50 task cap)" : " · pro plan"}
          </p>
        </div>
        <TaskDialog
          projects={projects}
          onSubmit={onCreate}
          trigger={
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              New task
            </Button>
          }
        />
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <FilterSelect
          label="Status"
          value={filters.status}
          onChange={(v) => setFilter("status", v)}
          options={[
            { value: "all", label: "All statuses" },
            { value: "todo", label: "To do" },
            { value: "in_progress", label: "In progress" },
            { value: "done", label: "Done" },
          ]}
        />
        <FilterSelect
          label="Priority"
          value={filters.priority}
          onChange={(v) => setFilter("priority", v)}
          options={[
            { value: "all", label: "All priorities" },
            { value: "high", label: "High" },
            { value: "medium", label: "Medium" },
            { value: "low", label: "Low" },
          ]}
        />
        <FilterSelect
          label="Project"
          value={filters.project}
          onChange={(v) => setFilter("project", v)}
          options={[
            { value: "all", label: "All projects" },
            ...projects.map((p) => ({ value: p.id, label: p.name })),
          ]}
        />
      </div>

      {tasks.length === 0 ? (
        <div className="rounded-lg border border-dashed p-12 text-center">
          <h3 className="text-lg font-medium">No tasks match your filters</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Create a new task or reset your filters to see everything.
          </p>
        </div>
      ) : (
        <div className="divide-y rounded-lg border bg-background">
          {tasks.map((task) => (
            <TaskRow
              key={task.id}
              task={task}
              projects={projects}
              onUpdate={onUpdate}
              onDelete={onDelete}
              disabled={isPending}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function FilterSelect({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
}) {
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger className="h-9 w-[180px]">
        <SelectValue placeholder={label} />
      </SelectTrigger>
      <SelectContent>
        {options.map((opt) => (
          <SelectItem key={opt.value} value={opt.value}>
            {opt.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
