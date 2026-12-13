import "./test-db";
import { after, beforeEach, describe, it } from "node:test";
import assert from "node:assert/strict";
import { relativeStrength } from "../lib/compare";
import { createGpuRecord, listGpus, updateGpuRecord } from "../lib/gpus";
import { prisma } from "../lib/prisma";

const base = { name: "Card A", vendor: "NVIDIA", memoryGb: "16", memoryType: "GDDR7", busWidth: "256", boostMhz: "2500", tdpW: "300", releaseYear: "2025", tpuScore: "100" };
function form(values: Partial<Record<keyof typeof base | "id", string>> = {}) {
  const data = new FormData();
  for (const [key, value] of Object.entries({ ...base, ...values })) data.set(key, value);
  return data;
}
async function create(values: Parameters<typeof form>[0] = {}) {
  const result = await createGpuRecord(form(values));
  assert.ok(result.ok, JSON.stringify(result));
  return result.id;
}
const names = (gpus: { name: string }[]) => gpus.map((gpu) => gpu.name);

beforeEach(async () => { await prisma.gpu.deleteMany(); });
after(async () => { await prisma.gpu.deleteMany(); await prisma.$disconnect(); });

describe("создание записи", () => {
  it("сохраняет все поля, запись читается после переподключения", async () => {
    const id = await create();
    await prisma.$disconnect();
    const saved = await prisma.gpu.findUniqueOrThrow({ where: { id } });
    const { createdAt, updatedAt, ...fields } = saved;
    assert.ok(createdAt instanceof Date && updatedAt instanceof Date);
    assert.deepEqual(fields, { id, name: "Card A", vendor: "NVIDIA", memoryGb: 16, memoryType: "GDDR7", busWidth: 256, boostMhz: 2500, tdpW: 300, releaseYear: 2025, tpuScore: 100 });
  });
  it("не создаёт строку с пустым названием", async () => {
    const result = await createGpuRecord(form({ name: "  " }));
    assert.ok(!result.ok && result.state.fieldErrors?.name);
    assert.equal(await prisma.gpu.count(), 0);
  });
  it("не создаёт вторую карту с тем же названием", async () => {
    await create();
    const result = await createGpuRecord(form({ tpuScore: "50" }));
    assert.ok(!result.ok && result.state.fieldErrors?.name);
    assert.equal(await prisma.gpu.count(), 1);
  });
});

describe("просмотр каталога", () => {
  beforeEach(async () => {
    await create({ name: "Radeon Big", vendor: "AMD", memoryGb: "16", tdpW: "300", tpuScore: "80" });
    await create({ name: "Radeon Edge", vendor: "AMD", memoryGb: "12", tdpW: "200", tpuScore: "50" });
    await create({ name: "Radeon Small", vendor: "AMD", memoryGb: "8", tdpW: "150", tpuScore: "30" });
    await create({ name: "GeForce Big", vendor: "NVIDIA", memoryGb: "24", tdpW: "450", tpuScore: "100" });
  });
  it("без фильтров показывает все карты от сильной к слабой", async () => {
    assert.deepEqual(names(await listGpus()), ["GeForce Big", "Radeon Big", "Radeon Edge", "Radeon Small"]);
  });
  it("ищет по фрагменту названия без учёта регистра", async () => {
    assert.deepEqual(names(await listGpus({ q: " big " })), ["GeForce Big", "Radeon Big"]);
    assert.deepEqual(await listGpus({ q: "нет такой" }), []);
  });
  it("фильтр «AMD + память от 12 ГБ» включает границу", async () => {
    assert.deepEqual(names(await listGpus({ vendor: "AMD", minMemory: "12" })), ["Radeon Big", "Radeon Edge"]);
  });
  it("фильтрует по максимальному TDP", async () => {
    assert.deepEqual(names(await listGpus({ maxTdp: "200" })), ["Radeon Edge", "Radeon Small"]);
  });
});

describe("изменение записи", () => {
  it("сохраняет новые значения и меняет лидера сравнения", async () => {
    await create({ name: "Leader", tpuScore: "100" });
    const id = await create({ name: "Weak", tpuScore: "50" });
    const result = await updateGpuRecord(form({ id: String(id), name: "Weak Mod", tpuScore: "200" }));
    assert.deepEqual(result, { ok: true, id });
    const strengths = relativeStrength(await listGpus());
    assert.deepEqual(strengths.map(({ name, percent }) => [name, percent]), [["Weak Mod", 100], ["Leader", 50]]);
  });
  it("при неверном TDP оставляет старые значения", async () => {
    const id = await create();
    const result = await updateGpuRecord(form({ id: String(id), name: "Changed", tdpW: "-5" }));
    assert.ok(!result.ok && result.state.fieldErrors?.tdpW);
    const saved = await prisma.gpu.findUniqueOrThrow({ where: { id } });
    assert.deepEqual([saved.name, saved.tdpW], ["Card A", 300]);
  });
  it("не даёт занять название другой карты", async () => {
    await create({ name: "Taken" });
    const id = await create({ name: "Mine" });
    const result = await updateGpuRecord(form({ id: String(id), name: "Taken" }));
    assert.ok(!result.ok && result.state.fieldErrors?.name);
    assert.equal((await prisma.gpu.findUniqueOrThrow({ where: { id } })).name, "Mine");
  });
  it("сообщает, если записи нет или id некорректен", async () => {
    const missing = await updateGpuRecord(form({ id: "2147483647" }));
    assert.ok(!missing.ok && missing.state.error?.includes("не найдена"));
    const invalid = await updateGpuRecord(form({ id: "abc" }));
    assert.ok(!invalid.ok && invalid.state.error?.includes("идентификатор"));
  });
});
