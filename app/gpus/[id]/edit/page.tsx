import Link from "next/link";
import { notFound } from "next/navigation";
import { updateGpu } from "@/app/actions";
import { GpuForm } from "@/components/GpuForm";
import { prisma } from "@/lib/prisma";
export const dynamic = "force-dynamic";
export default async function EditGpuPage({ params }: { params: Promise<{ id: string }> }) {
  const id = Number((await params).id);
  if (!Number.isInteger(id) || id < 1) notFound();
  const gpu = await prisma.gpu.findUnique({ where: { id } });
  if (!gpu) notFound();
  return <main className="mx-auto max-w-3xl px-4 py-10"><Link href="/" className="text-sm text-muted hover:text-ink">← К каталогу</Link><h1 className="my-5 text-3xl font-semibold">Изменить: {gpu.name}</h1><GpuForm action={updateGpu} initial={gpu} /></main>;
}
