import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { decodePortrait, portraitMeta } from "./portrait";

const bin = readFileSync("public/portrait/portrait.bin");
const buffer = bin.buffer.slice(bin.byteOffset, bin.byteOffset + bin.byteLength) as ArrayBuffer;

describe("decodePortrait", () => {
  it("matches the baked metadata", () => {
    const p = decodePortrait(buffer);
    expect(p.count).toBe(portraitMeta.count);
    expect(p.look.length).toBe(p.count * 4);
  });
  it("keeps every glyph inside the bust and the atlas", () => {
    const p = decodePortrait(buffer);
    for (let i = 0; i < p.count; i++) {
      expect(Math.abs(p.home[i * 3 + 1])).toBeLessThanOrEqual(1);
      expect(p.look[i * 4 + 1]).toBeLessThan(portraitMeta.glyphs.length);
    }
  });
  it("thins evenly and deterministically", () => {
    const a = decodePortrait(buffer, 0.5);
    expect(a.count / portraitMeta.count).toBeCloseTo(0.5, 1);
    expect(decodePortrait(buffer, 0.5).count).toBe(a.count);
  });
});
