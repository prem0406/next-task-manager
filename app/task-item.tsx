"use client";

import { useTransition } from "react";
import { toggleTask, deleteTask } from "./actions";

type Task = {
  id: string;
  title: string;
  done: boolean;
};

export default function TaskItem({ task }: { task: Task }) {
  const [isPending, startTransition] = useTransition();

  function handleToggle() {
    startTransition(async () => {
      await toggleTask(task.id, !task.done);
    });
  }

  function handleDelete() {
    if (!confirm(`Delete "${task.title}"?`)) return;

    startTransition(async () => {
      await deleteTask(task.id);
    });
  }

  return (
    <li className="flex items-center gap-3 px-3 py-3 rounded-lg border border-neutral-200 dark:border-neutral-700">
      <input
        type="checkbox"
        checked={task.done}
        onChange={handleToggle}
        disabled={isPending}
        className="w-5 h-5"
      />
      <span
        className={
          task.done
            ? "flex-1 line-through text-neutral-400 dark:text-neutral-500"
            : "flex-1 text-neutral-900 dark:text-neutral-100"
        }
      >
        {task.title}
      </span>
      <button
        onClick={handleDelete}
        disabled={isPending}
        aria-label="Delete task"
        className="text-neutral-400 dark:text-neutral-500 disabled:opacity-50 px-2 py-1"
      >
        ✕
      </button>
    </li>
  );
}
