"use client";

type Task = { id: string; title: string; done: boolean };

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
    <div
      className={`flex items-center gap-3 py-4 pl-3 pr-1 border-l-2 transition-colors ${
        task.done ? "border-transparent" : "border-[var(--color-accent)]"
      }`}
    >
      <button
        onClick={() => onToggle(task.id, !task.done)}
        aria-label={task.done ? "Mark as not done" : "Mark as done"}
        className={`w-5 h-5 shrink-0 rounded-full border-2 flex items-center justify-center transition-colors ${
          task.done
            ? "bg-[var(--color-accent)] border-[var(--color-accent)]"
            : "border-[var(--color-muted)]"
        }`}
      >
        {task.done && (
          <svg
            viewBox="0 0 12 12"
            className="w-3 h-3 fill-none stroke-white stroke-2"
          >
            <path
              d="M2 6l2.5 2.5L10 3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        )}
      </button>

      <span
        className={`flex-1 ${
          task.done
            ? "line-through text-[var(--color-muted)]"
            : "text-[var(--color-text)]"
        }`}
      >
        {task.title}
      </span>

      <button
        onClick={() => {
          if (!confirm(`Remove "${task.title}"?`)) return;
          onDelete(task.id);
        }}
        aria-label="Delete task"
        className="text-[var(--color-muted)] hover:text-[var(--color-text)] px-3 py-2"
      >
        ✕
      </button>
    </div>
  );
}
