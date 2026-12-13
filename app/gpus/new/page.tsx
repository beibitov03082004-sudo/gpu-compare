import Link from "next/link";
import { createGpu } from "@/app/actions";
import { GpuForm } from "@/components/GpuForm";
export default function NewGpuPage() {
  return <main className="mx-auto max-w-3xl px-4 py-10"><Link href="/" className="text-sm text-muted hover:text-ink">← К каталогу</Link><h1 className="my-5 text-3xl font-semibold">Новая видеокарта</h1><GpuForm action={createGpu} /></main>;
}
