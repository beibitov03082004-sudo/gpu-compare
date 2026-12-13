"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createGpuRecord, updateGpuRecord, type FormState } from "@/lib/gpus";
export async function createGpu(_state: FormState, formData: FormData): Promise<FormState> {
  const result = await createGpuRecord(formData);
  if (!result.ok) return result.state;
  revalidatePath("/");
  redirect("/");
}
export async function updateGpu(_state: FormState, formData: FormData): Promise<FormState> {
  const result = await updateGpuRecord(formData);
  if (!result.ok) return result.state;
  revalidatePath("/");
  revalidatePath("/gpus/" + result.id + "/edit");
  redirect("/");
}
