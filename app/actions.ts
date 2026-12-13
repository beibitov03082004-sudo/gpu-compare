"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { formDataToGpu } from "@/lib/validation";
export type FormState = { error?: string; fieldErrors?: Record<string, string> };
export async function createGpu(_state: FormState, formData: FormData): Promise<FormState> {
  const parsed = formDataToGpu(formData);
  if (!parsed.ok) return { fieldErrors: parsed.errors };
  try { await prisma.gpu.create({ data: parsed.value }); }
  catch { return { error: "Не удалось сохранить запись. Проверьте базу и уникальность названия." }; }
  revalidatePath("/");
  redirect("/");
}
export async function updateGpu(_state: FormState, formData: FormData): Promise<FormState> {
  const id = Number(formData.get("id"));
  if (!Number.isInteger(id) || id < 1) return { error: "Некорректный идентификатор записи." };
  const parsed = formDataToGpu(formData);
  if (!parsed.ok) return { fieldErrors: parsed.errors };
  try { await prisma.gpu.update({ where: { id }, data: parsed.value }); }
  catch { return { error: "Не удалось обновить запись. Возможно, она уже удалена." }; }
  revalidatePath("/");
  revalidatePath("/gpus/" + id + "/edit");
  redirect("/");
}
