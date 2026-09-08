"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/utils/supabase/server";

export async function addTask(title: string) {
  if (!title.trim()) return;

  const supabase = await createClient();

  const { error } = await supabase
    .from("tasks")
    .insert({ title: title.trim(), done: false });

  if (error) {
    throw new Error(error.message);
  }

  revalidatePath("/");
}

export async function toggleTask(id: string, done: boolean) {
  const supabase = await createClient();

  const { error } = await supabase.from("tasks").update({ done }).eq("id", id);

  if (error) {
    throw new Error(error.message);
  }

  revalidatePath("/");
}

export async function deleteTask(id: string) {
  const supabase = await createClient();

  const { error } = await supabase.from("tasks").delete().eq("id", id);

  if (error) {
    throw new Error(error.message);
  }

  revalidatePath("/");
}
