import meta from "@/public/portrait/avatar.json";

/** Layout of public/portrait/avatar.bin, written by scripts/bake-avatar.py. */
export const avatarMeta = meta;
export type AvatarData = { count: number; position: Float32Array; normal: Float32Array; look: Float32Array; seed: Float32Array };

/** Decodes the character's surface points. One unit is half the height of the bust. */
export function decodeAvatar(buffer: ArrayBuffer): AvatarData {
  const view = new DataView(buffer);
  const count = Math.floor(buffer.byteLength / meta.stride);
  const position = new Float32Array(count * 3), normal = new Float32Array(count * 3);
  const look = new Float32Array(count), seed = new Float32Array(count * 4);
  let r = 1337;
  const rand = () => ((r = (r * 16807) % 2147483647) - 1) / 2147483646;
  for (let i = 0; i < count; i++) {
    const o = i * meta.stride;
    for (let k = 0; k < 3; k++) {
      position[i * 3 + k] = view.getInt16(o + k * 2, true) / 16000;
      normal[i * 3 + k] = view.getInt8(o + 6 + k) / 127;
    }
    const material = view.getUint8(o + 9);
    look[i] = material === 4 ? 2 : material; // the sculpted chest mark is too small to read, so it is plain hoodie
    for (let k = 0; k < 4; k++) seed[i * 4 + k] = rand();
  }
  return { count, position, normal, look, seed };
}
