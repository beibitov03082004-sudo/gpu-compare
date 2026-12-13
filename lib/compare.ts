export type ComparableGpu = { id: number; name: string; tpuScore: number };

export function relativeStrength(gpus: ComparableGpu[]) {
  const leader = Math.max(...gpus.map((gpu) => gpu.tpuScore), 0);
  return gpus.map((gpu) => ({
    ...gpu,
    percent: leader > 0 ? Math.round((gpu.tpuScore / leader) * 100) : 0,
  }));
}

export function toggleSelection(ids: number[], id: number, limit = 6) {
  if (ids.includes(id)) return ids.filter((current) => current !== id);
  if (ids.length >= limit) return ids;
  return [...ids, id];
}
