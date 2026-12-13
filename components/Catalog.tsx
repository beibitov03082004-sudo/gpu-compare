"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { relativeStrength, toggleSelection } from "@/lib/compare";
export type GpuCard = { id: number; name: string; vendor: string; memoryGb: number; memoryType: string; busWidth: number; boostMhz: number; tdpW: number; releaseYear: number; tpuScore: number };
export function Catalog({ gpus, allGpus }: { gpus: GpuCard[]; allGpus: GpuCard[] }) {
  const [selected, setSelected] = useState<number[]>([]);
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => {
    try {
      const stored: unknown = JSON.parse(sessionStorage.getItem("gpu-compare") ?? "[]");
      if (Array.isArray(stored)) setSelected(stored.filter((id): id is number => Number.isInteger(id)).slice(0, 6));
    } catch { setSelected([]); }
    setHydrated(true);
  }, []);
  useEffect(() => { if (hydrated) sessionStorage.setItem("gpu-compare", JSON.stringify(selected)); }, [selected, hydrated]);
  const selectedGpus = useMemo(() => selected.flatMap((id) => { const gpu = allGpus.find((item) => item.id === id); return gpu ? [gpu] : []; }), [selected, allGpus]);
  const strengths = relativeStrength(selectedGpus);
  function toggle(id: number) { setSelected((current) => toggleSelection(current, id)); }
  return (
    <>
      {gpus.length === 0 && <p className="rounded-2xl border border-line bg-card px-6 py-8 text-muted">Ничего не найдено. Измените фильтры или добавьте запись.</p>}
      <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {gpus.map((gpu) => (
          <li key={gpu.id} className="rounded-2xl border border-line bg-card p-5">
            <div className="flex items-start justify-between gap-3">
              <h2 className="text-lg font-semibold leading-snug">{gpu.name}</h2>
              <span className="shrink-0 rounded-full bg-accent-dark px-2.5 py-1 text-xs font-medium text-accent">{gpu.vendor}</span>
            </div>
            <dl className="mt-4 grid grid-cols-2 gap-x-3 gap-y-2 text-sm">
              <Spec label="Память" value={gpu.memoryGb + " ГБ " + gpu.memoryType} /><Spec label="Шина" value={gpu.busWidth + " бит"} />
              <Spec label="Boost" value={gpu.boostMhz + " МГц"} /><Spec label="TDP" value={gpu.tdpW + " Вт"} />
              <Spec label="Год" value={String(gpu.releaseYear)} /><Spec label="Индекс силы" value={String(gpu.tpuScore)} accent />
            </dl>
            <div className="mt-5 flex items-center justify-between gap-3">
              <button className="button-secondary" disabled={!selected.includes(gpu.id) && selected.length >= 6} onClick={() => toggle(gpu.id)}>{selected.includes(gpu.id) ? "Убрать из сравнения" : selected.length >= 6 ? "Уже 6 карт" : "В сравнение"}</button>
              <Link className="text-sm text-accent hover:underline" href={"/gpus/" + gpu.id + "/edit"}>Изменить</Link>
            </div>
          </li>
        ))}
      </ul>
      {selectedGpus.length > 0 && (
        <section className="mt-10 overflow-x-auto rounded-2xl border border-line bg-panel p-5">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div><h2 className="text-xl font-semibold">Сравнение</h2><p className="text-sm text-muted">{selected.length}/6 видеокарт</p></div>
            <button className="button-secondary" onClick={() => setSelected([])}>Очистить</button>
          </div>
          <table className="w-full min-w-[640px] border-collapse text-left text-sm">
            <thead><tr><th className="p-2 text-muted">Характеристика</th>{selectedGpus.map((gpu) => <th key={gpu.id} className="p-2 align-top"><Link className="hover:text-accent" href={"/gpus/" + gpu.id + "/edit"}>{gpu.name}</Link></th>)}</tr></thead>
            <tbody>
              <CompareRow label="Производитель" values={selectedGpus.map((gpu) => gpu.vendor)} />
              <CompareRow label="Память" values={selectedGpus.map((gpu) => gpu.memoryGb + " ГБ " + gpu.memoryType)} />
              <CompareRow label="Шина" values={selectedGpus.map((gpu) => gpu.busWidth + " бит")} />
              <CompareRow label="Boost" values={selectedGpus.map((gpu) => gpu.boostMhz + " МГц")} />
              <CompareRow label="TDP" values={selectedGpus.map((gpu) => gpu.tdpW + " Вт")} />
              <CompareRow label="Год" values={selectedGpus.map((gpu) => String(gpu.releaseYear))} />
              <CompareRow label="Индекс" values={selectedGpus.map((gpu) => String(gpu.tpuScore))} />
            </tbody>
          </table>
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            {strengths.map((gpu) => <div key={gpu.id} className="text-sm">
              <div className="mb-1 flex justify-between gap-3"><span>{gpu.name}</span><span className="font-semibold text-accent">{gpu.percent}%</span></div>
              <div className="h-2 rounded-full bg-graphite"><div className="h-2 rounded-full bg-accent" style={{ width: gpu.percent + "%" }} /></div>
            </div>)}
          </div>
        </section>
      )}
    </>
  );
}
function Spec({ label, value, accent = false }: { label: string; value: string; accent?: boolean }) {
  return <div><dt className="text-muted">{label}</dt><dd className={accent ? "font-semibold text-accent" : "text-ink"}>{value}</dd></div>;
}
function CompareRow({ label, values }: { label: string; values: string[] }) {
  return <tr className="border-t border-line"><th className="p-2 font-medium text-muted">{label}</th>{values.map((value, index) => <td key={index} className="p-2">{value}</td>)}</tr>;
}
