"use client";

import { useRef, useState, useTransition } from "react";
import { addTask } from "./actions";

export default function AddTaskForm() {
  const [title, setTitle] = useState("");
  const [isPending, startTransition] = useTransition();
  const inputRef = useRef<HTMLInputElement>(null);

  function handleSubmit(e: React.SubmitEvent) {
    e.preventDefault();
    if (!title.trim()) return;

    const value = title;
    setTitle(""); // clear immediately, feels responsive

    startTransition(async () => {
      await addTask(value);
      inputRef.current?.focus();
    });
  }

  return (
    <form onSubmit={handleSubmit} className="flex gap-2">
      <input
        ref={inputRef}
        type="text"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Add a task..."
        className="flex-1 px-3 py-2 rounded-lg border border-neutral-300 dark:border-neutral-600 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100"
      />
      <button
        type="submit"
        disabled={isPending}
        className="px-4 py-2 rounded-lg bg-neutral-900 dark:bg-neutral-100 text-white dark:text-neutral-900 font-medium disabled:opacity-50"
      >
        Add
      </button>
    </form>
  );
}
