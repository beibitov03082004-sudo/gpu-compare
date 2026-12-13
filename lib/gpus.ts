import { Prisma } from "@prisma/client";
import { prisma } from "./prisma";
import { formDataToGpu } from "./validation";

export type FormState = { error?: string; fieldErrors?: Record<string, string> };
export type SaveResult = { ok: true; id: number } | { ok: false; state: FormState };
export type Search = { q?: string; vendor?: string; minMemory?: string; maxTdp?: string };

const vendors = ["NVIDIA", "AMD", "Intel"] as const;
const orderBy = [{ tpuScore: "desc" }, { name: "asc" }] satisfies Prisma.GpuOrderByWithRelationInput[];

function fail(error: string): SaveResult {
  return { ok: false, state: { error } };
}

function hasCode(error: unknown, code: string) {
  return error instanceof Prisma.PrismaClientKnownRequestError && error.code === code;
}

const duplicateName: SaveResult = {
  ok: false,
  state: { fieldErrors: { name: "Видеокарта с таким названием уже есть." } },
};

export async function createGpuRecord(formData: FormData): Promise<SaveResult> {
  const parsed = formDataToGpu(formData);
  if (!parsed.ok) return { ok: false, state: { fieldErrors: parsed.errors } };
  try {
    const { id } = await prisma.gpu.create({ data: parsed.value });
    return { ok: true, id };
  } catch (error) {
    if (hasCode(error, "P2002")) return duplicateName;
    return fail("Не удалось сохранить запись. Проверьте подключение к базе.");
  }
}

export async function updateGpuRecord(formData: FormData): Promise<SaveResult> {
  const id = Number(formData.get("id"));
  if (!Number.isInteger(id) || id < 1) return fail("Некорректный идентификатор записи.");
  const parsed = formDataToGpu(formData);
  if (!parsed.ok) return { ok: false, state: { fieldErrors: parsed.errors } };
  try {
    await prisma.gpu.update({ where: { id }, data: parsed.value });
    return { ok: true, id };
  } catch (error) {
    if (hasCode(error, "P2002")) return duplicateName;
    if (hasCode(error, "P2025")) return fail("Запись не найдена. Возможно, она уже удалена.");
    return fail("Не удалось обновить запись. Проверьте подключение к базе.");
  }
}

export function listGpus(search: Search = {}) {
  const q = search.q?.trim();
  const vendor = vendors.find((item) => item === search.vendor);
  const minMemory = Number(search.minMemory);
  const maxTdp = Number(search.maxTdp);
  return prisma.gpu.findMany({
    where: {
      ...(q ? { name: { contains: q, mode: "insensitive" } } : {}),
      ...(vendor ? { vendor } : {}),
      ...(Number.isFinite(minMemory) && minMemory > 0 ? { memoryGb: { gte: minMemory } } : {}),
      ...(Number.isFinite(maxTdp) && maxTdp > 0 ? { tdpW: { lte: maxTdp } } : {}),
    },
    orderBy,
  });
}
