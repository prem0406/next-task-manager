import type { Task } from "@/app/types";

export function toIsoString(value: unknown): string {
  if (
    value &&
    typeof value === "object" &&
    "toDate" in value &&
    typeof (value as { toDate: unknown }).toDate === "function"
  ) {
    return (value as { toDate: () => Date }).toDate().toISOString();
  }
  return typeof value === "string" ? value : new Date().toISOString();
}

export function serializeTask(
  id: string,
  data: Record<string, unknown>,
): Task {
  return {
    id,
    title: typeof data.title === "string" ? data.title : "",
    done: Boolean(data.done),
    created_at: toIsoString(data.created_at),
  };
}
