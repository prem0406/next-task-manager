"use client";

import {
  useEffect,
  useOptimistic,
  useRef,
  useState,
  useTransition,
} from "react";
import { collection, onSnapshot, orderBy, query } from "firebase/firestore";
import { getClientDb } from "@/utils/firebase/client";
import { serializeTask } from "@/utils/firebase/tasks";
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
    const db = getClientDb();
    const tasksQuery = query(
      collection(db, "tasks"),
      orderBy("created_at", "desc"),
    );

    const unsubscribe = onSnapshot(
      tasksQuery,
      (snapshot) => {
        setTasks(
          snapshot.docs.map((doc) => serializeTask(doc.id, doc.data())),
        );
      },
      (error) => {
        console.error("Realtime tasks listener error:", error);
      },
    );

    return () => {
      unsubscribe();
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
          className="flex-1 px-4 py-3 rounded-full border border-border bg-transparent text-text placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-accent"
        />
        <button
          type="submit"
          disabled={isPending}
          className="px-5 py-3 rounded-full bg-accent text-white font-medium disabled:opacity-50"
        >
          Add
        </button>
      </form>

      {errorMsg && (
        <p className="text-sm text-red-600 dark:text-red-400">{errorMsg}</p>
      )}

      {optimisticTasks.length === 0 ? (
        <p className="text-sm text-muted text-center py-12">
          Nothing on the list yet — add what you need.
        </p>
      ) : (
        <div className="border-t border-border">
          {optimisticTasks.map((task) => (
            <div key={task.id} className="border-b border-border">
              <TaskItem
                task={task}
                onToggle={handleToggle}
                onDelete={handleDelete}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
