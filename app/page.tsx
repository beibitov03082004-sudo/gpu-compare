import Link from "next/link";
import { listGpus, type Search } from "@/lib/gpus";
import { Catalog } from "@/components/Catalog";

export const dynamic = "force-dynamic";

export default async function HomePage({ searchParams }: { searchParams: Promise<Search> }) {
  const search = await searchParams;
  const q = search.q?.trim() ?? "";
  const vendor = ["NVIDIA", "AMD", "Intel"].includes(search.vendor ?? "") ? search.vendor : undefined;
  const allGpus = await listGpus();
  const gpus = await listGpus(search);
  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <header className="mb-8 flex flex-wrap items-start justify-between gap-4 rounded-2xl border border-line bg-panel px-6 py-5">
        <div><p className="text-sm font-medium text-accent">Каталог</p><h1 className="mt-1 text-3xl font-semibold tracking-tight">Сравнение видеокарт</h1>
          <p className="mt-2 max-w-2xl text-muted">Учебный каталог. Индекс силы — ориентир по публичным характеристикам и относительному рейтингу TechPowerUp.</p></div>
        <Link href="/gpus/new" className="button-primary">Добавить видеокарту</Link>
      </header>
      <form method="get" className="mb-6 grid gap-3 rounded-2xl border border-line bg-panel p-4 sm:grid-cols-2 lg:grid-cols-5">
        <input className="field lg:col-span-2" name="q" placeholder="Поиск по названию" defaultValue={q} />
        <select className="field" name="vendor" defaultValue={vendor ?? ""}><option value="">Все производители</option><option>NVIDIA</option><option>AMD</option><option>Intel</option></select>
        <input className="field" name="minMemory" type="number" min="1" placeholder="Память от, ГБ" defaultValue={search.minMemory ?? ""} />
        <input className="field" name="maxTdp" type="number" min="1" placeholder="TDP до, Вт" defaultValue={search.maxTdp ?? ""} />
        <div className="flex gap-3 lg:col-span-5"><button className="button-secondary">Применить фильтры</button><Link href="/" className="self-center text-sm text-muted">Сбросить</Link></div>
      </form>
      <Catalog gpus={gpus} allGpus={allGpus} />
    </main>
  );
}
