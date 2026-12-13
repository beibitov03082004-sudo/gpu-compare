import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { relativeStrength, toggleSelection } from "../lib/compare";
import { validateGpu } from "../lib/validation";
const valid = { name: "RTX Example", vendor: "NVIDIA", memoryGb: "12", memoryType: "GDDR6", busWidth: "192", boostMhz: "2500", tdpW: "200", releaseYear: "2024", tpuScore: "80" };
describe("GPU input validation", () => {
  it("accepts a valid GPU and converts numeric fields", () => {
    const result = validateGpu(valid);
    assert.equal(result.ok, true);
    if (result.ok) assert.equal(result.value.memoryGb, 12);
  });
  it("rejects an empty name and non-positive strength", () => {
    const result = validateGpu({ ...valid, name: " ", tpuScore: "0" });
    assert.equal(result.ok, false);
    if (!result.ok) { assert.ok(result.errors.name); assert.ok(result.errors.tpuScore); }
  });
  it("rejects non-numeric TDP and fractional memory", () => {
    const result = validateGpu({ ...valid, tdpW: "unknown", memoryGb: "8.5" });
    assert.equal(result.ok, false);
    if (!result.ok) { assert.ok(result.errors.tdpW); assert.ok(result.errors.memoryGb); }
  });
});
describe("comparison helpers", () => {
  it("normalizes the strongest selected card to 100 percent", () => {
    assert.deepEqual(relativeStrength([{ id: 1, name: "A", tpuScore: 50 }, { id: 2, name: "B", tpuScore: 100 }]).map((x) => x.percent), [50, 100]);
  });
  it("allows at most six cards and toggles selected cards off", () => {
    assert.deepEqual(toggleSelection([1, 2, 3, 4, 5, 6], 7), [1, 2, 3, 4, 5, 6]);
    assert.deepEqual(toggleSelection([1, 2, 3, 4, 5, 6], 3), [1, 2, 4, 5, 6]);
  });
});
