import meta from "@/public/portrait/portrait.json";

/** Layout of public/portrait/portrait.bin, written by scripts/bake-portrait.py. */
const STRIDE = 8;
/** Depth of the bust in world units. Higher turns more dramatically but distorts the face. */
const RELIEF = 0.62;
export const portraitMeta = meta;

export type PortraitData = { count: number; home: Float32Array; look: Float32Array; seed: Float32Array };

/** Decodes the glyph cloud. World space: bust is 2 units tall, centred on the origin. */
export function decodePortrait(buffer: ArrayBuffer, keep = 1): PortraitData {
  const view = new DataView(buffer);
  const total = Math.floor(buffer.byteLength / STRIDE);
  const home: number[] = [];
  const look: number[] = [];
  const seed: number[] = [];
  let r = 1337;
  const rand = () => ((r = (r * 16807) % 2147483647) - 1) / 2147483646;
  for (let i = 0; i < total; i++) {
    const s = [rand(), rand(), rand(), rand()];
    if (s[3] > keep) continue;
    const o = i * STRIDE;
    const packed = view.getUint8(o + 7);
    home.push(
      (view.getUint16(o, true) / 65535 - 0.5) * 2 * meta.aspect,
      -(view.getUint16(o + 2, true) / 65535 - 0.5) * 2,
      (view.getUint16(o + 4, true) / 65535 - 0.5) * RELIEF,
    );
    look.push(view.getUint8(o + 6) / 255, packed & 31, packed & 32 ? 2 : 1, packed & 64 ? 1 : 0);
    seed.push(...s);
  }
  return { count: home.length / 3, home: new Float32Array(home), look: new Float32Array(look), seed: new Float32Array(seed) };
}
