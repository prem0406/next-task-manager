"use server";

import { revalidatePath } from "next/cache";
import { FieldValue } from "firebase-admin/firestore";
import { getAdminDb } from "@/utils/firebase/admin";
import { getSessionUser } from "@/utils/firebase/session";

async function requireSessionUser() {
  const user = await getSessionUser();
  if (!user) {
    throw new Error("Unauthorized");
  }
  return user;
}

export async function addTask(title: string) {
  await requireSessionUser();

  const trimmed = title.trim();
  if (!trimmed) return;

  await getAdminDb().collection("tasks").add({
    title: trimmed,
    done: false,
    created_at: FieldValue.serverTimestamp(),
  });

  revalidatePath("/");
}

export async function toggleTask(id: string, done: boolean) {
  await requireSessionUser();

  if (!id) {
    throw new Error("Missing task ID");
  }

  await getAdminDb().collection("tasks").doc(id).update({ done });

  revalidatePath("/");
}

export async function deleteTask(id: string) {
  await requireSessionUser();

  if (!id) {
    throw new Error("Missing task ID");
  }

  await getAdminDb().collection("tasks").doc(id).delete();

  revalidatePath("/");
}
