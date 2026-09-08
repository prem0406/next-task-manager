"use client";

type Task = {
  id: string;
  title: string;
  done: boolean;
};

export default function TaskItem({
  task,
  onToggle,
  onDelete,
}: {
  task: Task;
  onToggle: (id: string, done: boolean) => void;
  onDelete: (id: string) => void;
}) {
  return (
    <li className="flex items-center gap-3 px-3 py-3 rounded-lg border border-neutral-200 dark:border-neutral-700">
      <input
        type="checkbox"
        checked={task.done}
        onChange={() => onToggle(task.id, !task.done)}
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
        onClick={() => {
          if (!confirm(`Delete "${task.title}"?`)) return;
          onDelete(task.id);
        }}
        aria-label="Delete task"
        className="text-neutral-400 dark:text-neutral-500 px-2 py-1"
      >
        ✕
      </button>
    </li>
  );
}
