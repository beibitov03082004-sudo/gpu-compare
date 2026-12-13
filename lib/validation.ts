import type { Vendor } from "@prisma/client";

export type GpuInput = {
  name: string;
  vendor: Vendor;
  memoryGb: number;
  memoryType: string;
  busWidth: number;
  boostMhz: number;
  tdpW: number;
  releaseYear: number;
  tpuScore: number;
};

export type ValidationResult =
  | { ok: true; value: GpuInput }
  | { ok: false; errors: Record<string, string> };

const vendors = ["NVIDIA", "AMD", "Intel"] as const;
const numericFields = ["memoryGb", "busWidth", "boostMhz", "tdpW", "releaseYear"] as const;

export function validateGpu(raw: Record<string, unknown>): ValidationResult {
  const errors: Record<string, string> = {};
  const name = typeof raw.name === "string" ? raw.name.trim() : "";
  const vendor = raw.vendor;
  const memoryType = typeof raw.memoryType === "string" ? raw.memoryType.trim() : "";

  if (!name) errors.name = "Введите название видеокарты.";
  else if (name.length > 100) errors.name = "Название должно быть не длиннее 100 символов.";
  if (!vendors.includes(vendor as (typeof vendors)[number])) errors.vendor = "Выберите производителя.";
  if (!memoryType || memoryType.length > 20) errors.memoryType = "Укажите тип памяти (до 20 символов).";

  const numbers: Record<string, number> = {};
  for (const field of numericFields) {
    const value = typeof raw[field] === "number" ? raw[field] as number : Number(raw[field]);
    const min = field === "releaseYear" ? 1980 : 1;
    const max = field === "releaseYear" ? 2035 : 10000;
    if (!Number.isInteger(value) || value < min || value > max) {
      errors[field] = field === "releaseYear"
        ? "Укажите год выпуска от 1980 до 2035."
        : "Введите целое положительное число.";
    } else numbers[field] = value;
  }

  const tpuScore = typeof raw.tpuScore === "number" ? raw.tpuScore : Number(raw.tpuScore);
  if (!Number.isFinite(tpuScore) || tpuScore <= 0 || tpuScore > 100000) {
    errors.tpuScore = "Индекс силы должен быть числом больше нуля.";
  }

  if (Object.keys(errors).length) return { ok: false, errors };
  return {
    ok: true,
    value: {
      name,
      vendor: vendor as Vendor,
      memoryType,
      ...numbers,
      tpuScore,
    } as GpuInput,
  };
}

export function formDataToGpu(formData: FormData): ValidationResult {
  return validateGpu(Object.fromEntries(formData.entries()));
}
