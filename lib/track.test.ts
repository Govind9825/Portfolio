import { describe, expect, it } from "vitest";
import { between, indexOf, placeAt, scrollAt } from "./track";

const tops = [0, 2970, 5400, 11000, 13200, 14300, 15800];

describe("track", () => {
  it("puts the marker exactly on a stop at the top of its section", () => {
    tops.forEach((y, i) => { expect(placeAt(tops, y)).toBeCloseTo(i, 6); expect(scrollAt(tops, i)).toBeCloseTo(y, 3); });
  });
  it("round-trips, always moves forward, and stays within its ends", () => {
    let before = -1;
    for (let y = 0; y <= 15800; y += 79) {
      const place = placeAt(tops, y);
      expect(place).toBeGreaterThan(before);
      expect(scrollAt(tops, place)).toBeCloseTo(y, 1);
      before = place;
    }
    expect(placeAt(tops, -50)).toBe(0);
    expect(placeAt(tops, 99999)).toBe(6);
    expect(scrollAt(tops, 9)).toBe(15800);
  });
  it("converts pixels to places and back", () => {
    const centres = [20, 70, 120, 190];
    expect(between(centres, indexOf(centres, 155))).toBeCloseTo(155);
    expect(indexOf(centres, 0)).toBe(0);
    expect(indexOf(centres, 400)).toBe(3);
  });
});
