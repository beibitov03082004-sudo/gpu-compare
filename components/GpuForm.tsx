"use client";
import Link from "next/link";
import { startTransition, useActionState, type FormEvent } from "react";
import type { FormState } from "@/lib/gpus";
type Props = {
  action: (state: FormState, formData: FormData) => Promise<FormState>;
  initial?: { id?: number; name: string; vendor: string; memoryGb: number; memoryType: string; busWidth: number; boostMhz: number; tdpW: number; releaseYear: number; tpuScore: number };
};
const fields = [
  ["name", "Название", "text"], ["memoryGb", "Память (ГБ)", "number"],
  ["memoryType", "Тип памяти", "text"], ["busWidth", "Шина (бит)", "number"],
  ["boostMhz", "Boost (МГц)", "number"], ["tdpW", "TDP (Вт)", "number"],
  ["releaseYear", "Год выпуска", "number"], ["tpuScore", "Индекс силы", "number"],
] as const;
export function GpuForm({ action, initial }: Props) {
  const [state, formAction, pending] = useActionState(action, {});
  // React 19 сбрасывает поля после form action, поэтому отправляем вручную:
  // при ошибке сервера введённые значения остаются в форме.
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    startTransition(() => formAction(formData));
  }
  return (
    <form action={formAction} onSubmit={handleSubmit} className="grid gap-4 rounded-2xl border border-line bg-card p-6 sm:grid-cols-2">
      {initial?.id && <input type="hidden" name="id" value={initial.id} />}
      <label className="grid gap-1 text-sm sm:col-span-2">
        <span>Производитель</span>
        <select name="vendor" defaultValue={initial?.vendor ?? "NVIDIA"} className="field">
          <option value="NVIDIA">NVIDIA</option><option value="AMD">AMD</option><option value="Intel">Intel</option>
        </select>
        {state.fieldErrors?.vendor && <span className="text-muted">{state.fieldErrors.vendor}</span>}
      </label>
      {fields.map(([name, label, type]) => (
        <label key={name} className="grid gap-1 text-sm">
          <span>{label}</span>
          <input className="field" name={name} type={type} required
            min={type === "number" ? (name === "releaseYear" ? 1980 : 1) : undefined}
            max={name === "releaseYear" ? 2035 : undefined}
            step={name === "tpuScore" ? "any" : type === "number" ? 1 : undefined}
            defaultValue={initial?.[name as keyof NonNullable<Props["initial"]>] as string | number | undefined} />
          {state.fieldErrors?.[name] && <span className="text-muted">{state.fieldErrors[name]}</span>}
        </label>
      ))}
      {state.error && <p className="text-muted sm:col-span-2">{state.error}</p>}
      <div className="flex items-center gap-4 sm:col-span-2">
        <button className="button-primary" disabled={pending}>{pending ? "Сохраняю…" : "Сохранить"}</button>
        <Link href="/" className="text-sm text-muted hover:text-ink">Отмена</Link>
      </div>
    </form>
  );
}
