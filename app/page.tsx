import { createClient } from "@/utils/supabase/server";
import { logout } from "@/app/login/action";
import AddTaskForm from "./add-task-form";
import TaskItem from "./task-item";

export default async function Home() {
  const supabase = await createClient();

  const { data: tasks, error } = await supabase
    .from("tasks")
    .select("*")
    .order("created_at", { ascending: false });

  return (
    <div className="min-h-screen bg-white dark:bg-neutral-900 px-4 py-6">
      <div className="max-w-md mx-auto space-y-4">
        <div className="flex items-center justify-between">
          <h1 className="text-lg font-semibold text-neutral-900 dark:text-neutral-100">
            Tasks
          </h1>
          <form action={logout}>
            <button
              type="submit"
              className="text-sm text-neutral-500 dark:text-neutral-400"
            >
              Log out
            </button>
          </form>
        </div>

        <AddTaskForm />

        {error && (
          <p className="text-sm text-red-600 dark:text-red-400">
            Failed to load tasks.
          </p>
        )}

        <ul className="space-y-2">
          {tasks?.map((task) => (
            <TaskItem key={task.id} task={task} />
          ))}
        </ul>

        {tasks?.length === 0 && (
          <p className="text-sm text-neutral-400 text-center py-8">
            No tasks yet.
          </p>
        )}
      </div>
    </div>
  );
}
