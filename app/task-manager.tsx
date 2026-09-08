"use client";

import {
  useEffect,
  useOptimistic,
  useRef,
  useState,
  useTransition,
} from "react";
import { createClient } from "@/utils/supabase/client";
import { addTask, deleteTask, toggleTask } from "./actions";
import TaskItem from "./task-item";
import { Task } from "./types";
import { reducer } from "./task.reducer";

export default function TaskManager({
  initialTasks,
}: {
  initialTasks: Task[];
}) {
  const [tasks, setTasks] = useState<Task[]>(initialTasks);
  const [prevInitialTasks, setPrevInitialTasks] = useState(initialTasks);

  if (initialTasks !== prevInitialTasks) {
    setPrevInitialTasks(initialTasks);
    setTasks(initialTasks);
  }

  // Optimistic overlay on top of the real `tasks` state
  const [optimisticTasks, setOptimisticTask] = useOptimistic(tasks, reducer);

  const [title, setTitle] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const supabase = createClient();

    const channel = supabase
      .channel("tasks-changes")
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "tasks" },
        (payload) => {
          setTasks((current) => {
            if (current.some((t) => t.id === (payload.new as Task).id))
              return current;
            return [payload.new as Task, ...current];
          });
        },
      )
      .on(
        "postgres_changes",
        { event: "UPDATE", schema: "public", table: "tasks" },
        (payload) => {
          setTasks((current) =>
            current.map((task) =>
              task.id === payload.new.id ? (payload.new as Task) : task,
            ),
          );
        },
      )
      .on(
        "postgres_changes",
        { event: "DELETE", schema: "public", table: "tasks" },
        (payload) => {
          setTasks((current) =>
            current.filter((task) => task.id !== payload.old.id),
          );
        },
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;

    const value = title.trim();
    setTitle("");
    setErrorMsg(null);

    startTransition(async () => {
      setOptimisticTask({
        type: "add",
        task: {
          id: `temp-${Date.now()}`,
          title: value,
          done: false,
          created_at: new Date().toISOString(),
        },
      });

      try {
        await addTask(value);
      } catch {
        setErrorMsg("Failed to add task. Please try again.");
        setTitle(value); // restore what they typed so they don't lose it
      }
    });
  }

  function handleToggle(id: string, done: boolean) {
    startTransition(async () => {
      setOptimisticTask({
        type: "toggle",
        id,
        done,
      });

      try {
        await toggleTask(id, done);
      } catch {
        setErrorMsg("Failed to Mark Done. Please try again.");
      }
    });
  }

  function handleDelete(id: string) {
    startTransition(async () => {
      setOptimisticTask({
        type: "delete",
        id,
      });

      try {
        await deleteTask(id);
      } catch {
        setErrorMsg("Failed to Delete. Please try again.");
      }
    });
  }

  return (
    <div className="space-y-6">
      <form onSubmit={handleSubmit} className="flex gap-2">
        <input
          ref={inputRef}
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Add something…"
          className="flex-1 px-4 py-3 rounded-full border border-[var(--color-border)] bg-transparent text-[var(--color-text)] placeholder:text-[var(--color-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)]"
        />
        <button
          type="submit"
          disabled={isPending}
          className="px-5 py-3 rounded-full bg-[var(--color-accent)] text-white font-medium disabled:opacity-50"
        >
          Add
        </button>
      </form>

      {errorMsg && (
        <p className="text-sm text-red-600 dark:text-red-400">{errorMsg}</p>
      )}

      {optimisticTasks.length === 0 ? (
        <p className="text-sm text-[var(--color-muted)] text-center py-12">
          Nothing on the list yet — add what you need.
        </p>
      ) : (
        <div className="divide-y divide-[var(--color-border)]">
          {optimisticTasks.map((task) => (
            <TaskItem
              key={task.id}
              task={task}
              onToggle={handleToggle}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}
    </div>
  );
}
