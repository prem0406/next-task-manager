import { redirect } from "next/navigation";
import { getAdminDb } from "@/utils/firebase/admin";
import { getSessionUser } from "@/utils/firebase/session";
import { serializeTask } from "@/utils/firebase/tasks";
import type { Task } from "./types";
import TaskManager from "./task-manager";
import SettingsMenu from "./setting-menu";

export default async function Home() {
  const user = await getSessionUser();
  if (!user) {
    redirect("/login");
  }

  let tasks: Task[] = [];
  let loadError = false;

  try {
    const snapshot = await getAdminDb()
      .collection("tasks")
      .orderBy("created_at", "desc")
      .get();

    tasks = snapshot.docs.map((doc) => serializeTask(doc.id, doc.data()));
  } catch (error) {
    console.error("Failed to load tasks:", error);
    loadError = true;
  }

  return (
    <div className="min-h-screen bg-white dark:bg-neutral-900 px-4 py-6">
      <div className="max-w-md mx-auto space-y-4">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-xl font-semibold">Tasks</h1>
            <p className="text-sm text-muted">shared list</p>
          </div>
          <SettingsMenu />
        </div>

        {loadError && (
          <p className="text-sm text-red-600 dark:text-red-400">
            Failed to load tasks.
          </p>
        )}

        <TaskManager initialTasks={tasks} />
      </div>
    </div>
  );
}
