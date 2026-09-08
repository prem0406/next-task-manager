import { createClient } from "@/utils/supabase/server";
import { logout } from "@/app/login/action";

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

        {error && (
          <p className="text-sm text-red-600 dark:text-red-400">
            Failed to load tasks.
          </p>
        )}

        <ul className="space-y-2">
          {tasks?.map((task) => (
            <li
              key={task.id}
              className="flex items-center gap-3 px-3 py-3 rounded-lg border border-neutral-200 dark:border-neutral-700"
            >
              <input
                type="checkbox"
                checked={task.done}
                readOnly
                className="w-5 h-5"
              />
              <span
                className={
                  task.done
                    ? "line-through text-neutral-400 dark:text-neutral-500"
                    : "text-neutral-900 dark:text-neutral-100"
                }
              >
                {task.title}
              </span>
            </li>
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
