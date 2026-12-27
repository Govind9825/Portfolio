/** Maps page scroll to a place on the navbar's track, and back. Stop i sits at whole number i. */

// The marker lingers on a section's name and does most of its travelling near the section's end.
const ease = (t: number) => 0.35 * t + 0.65 * t ** 4;
const unease = (v: number) => {
  let lo = 0, hi = 1;
  for (let i = 0; i < 24; i++) { const mid = (lo + hi) / 2; if (ease(mid) < v) lo = mid; else hi = mid; }
  return (lo + hi) / 2;
};

/** `tops` are the scroll offsets where each section starts, ascending. */
export function placeAt(tops: number[], y: number): number {
  const last = tops.length - 1;
  if (y <= tops[0]) return 0;
  for (let i = 0; i < last; i++) if (y < tops[i + 1]) return i + ease((y - tops[i]) / (tops[i + 1] - tops[i]));
  return last;
}

export function scrollAt(tops: number[], place: number): number {
  const last = tops.length - 1;
  if (place <= 0) return tops[0];
  if (place >= last) return tops[last];
  const i = Math.floor(place);
  return tops[i] + unease(place - i) * (tops[i + 1] - tops[i]);
}

/** Linear lookup of a list at a fractional index. */
export function between(list: number[], place: number): number {
  const i = Math.min(Math.max(Math.floor(place), 0), list.length - 1), j = Math.min(i + 1, list.length - 1);
  return list[i] + (list[j] - list[i]) * (place - i);
}

/** Inverse of `between` for an ascending list. */
export function indexOf(list: number[], value: number): number {
  const last = list.length - 1;
  if (value <= list[0]) return 0;
  for (let i = 0; i < last; i++) if (value < list[i + 1]) return i + (value - list[i]) / (list[i + 1] - list[i]);
  return last;
}
