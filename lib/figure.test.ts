import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { figureMeta, decodeFigure } from "./figure";

const bin = readFileSync("public/portrait/engineer.bin");
const data = decodeFigure(bin.buffer.slice(bin.byteOffset, bin.byteOffset + bin.byteLength) as ArrayBuffer);

describe("decodeFigure", () => {
  it("matches the baked metadata", () => {
    expect(data.count).toBe(figureMeta.count);
    expect(data.position.length).toBe(data.count * 3);
  });
  it("keeps every point inside the frame with a unit normal and a known material", () => {
    for (let i = 0; i < data.count; i++) {
      expect(Math.abs(data.position[i * 3 + 1])).toBeLessThanOrEqual(1.01);
      expect(Math.hypot(...data.normal.slice(i * 3, i * 3 + 3))).toBeCloseTo(1, 1);
      expect(data.look[i]).toBeLessThanOrEqual(3);
    }
  });
});
