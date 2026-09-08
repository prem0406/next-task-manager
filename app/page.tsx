import { createClient } from "@/utils/supabase/server";
import TaskManager from "./task-manager";
import SettingsMenu from "./setting-menu";

export default async function Home() {
  const supabase = await createClient();

  const { data: tasks, error } = await supabase
    .from("tasks")
    .select("*")
    .order("created_at", { ascending: false });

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

        {error && (
          <p className="text-sm text-red-600 dark:text-red-400">
            Failed to load tasks.
          </p>
        )}

        <TaskManager initialTasks={tasks ?? []} />
      </div>
    </div>
  );
}
