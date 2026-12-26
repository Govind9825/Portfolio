import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { avatarMeta, decodeAvatar } from "./avatar";

const bin = readFileSync("public/portrait/avatar.bin");
const data = decodeAvatar(bin.buffer.slice(bin.byteOffset, bin.byteOffset + bin.byteLength) as ArrayBuffer);

describe("decodeAvatar", () => {
  it("matches the baked metadata", () => {
    expect(data.count).toBe(avatarMeta.count);
    expect(data.position.length).toBe(data.count * 3);
  });
  it("keeps every point inside the frame with a unit normal and a known material", () => {
    for (let i = 0; i < data.count; i++) {
      expect(Math.abs(data.position[i * 3 + 1])).toBeLessThanOrEqual(1.01);
      expect(Math.hypot(...data.normal.slice(i * 3, i * 3 + 3))).toBeCloseTo(1, 1);
      expect(data.look[i]).toBeLessThanOrEqual(4);
    }
  });
});
