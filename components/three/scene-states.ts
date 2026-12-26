import type { SceneState } from "@/lib/page-config";

export type Vec3 = [number, number, number];

export type SceneLayout = {
  positions: Float32Array; // N * 3
  edges: Uint16Array; // pairs of node indices
  color: string; // node + edge tint (matches theme signal)
  edgeOpacity: number;
  spin: number; // idle rotation speed, rad/s
};

export const SCENE_COLORS: Record<SceneState, string> = {
  network: "#ffb547",
  dense: "#3ddbb0",
  grid: "#5cc8ff",
  orbit: "#ff6fa8",
  calm: "#ffb547",
};

/** Deterministic PRNG so layouts match between renders. */
function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function knnEdges(pos: Float32Array, n: number, k: number, maxDist: number): Uint16Array {
  const out: number[] = [];
  const seen = new Set<number>();
  for (let i = 0; i < n; i++) {
    const d: [number, number][] = [];
    for (let j = 0; j < n; j++) {
      if (i === j) continue;
      const dx = pos[i * 3] - pos[j * 3];
      const dy = pos[i * 3 + 1] - pos[j * 3 + 1];
      const dz = pos[i * 3 + 2] - pos[j * 3 + 2];
      d.push([dx * dx + dy * dy + dz * dz, j]);
    }
    d.sort((a, b) => a[0] - b[0]);
    for (let m = 0; m < k && m < d.length; m++) {
      if (d[m][0] > maxDist * maxDist) break;
      const j = d[m][1];
      const key = i < j ? i * 4096 + j : j * 4096 + i;
      if (seen.has(key)) continue;
      seen.add(key);
      out.push(i, j);
    }
  }
  return Uint16Array.from(out);
}

/** Layered, neural-net-like: columns of nodes, edges between neighbouring layers. */
function network(n: number, dense: boolean): { pos: Float32Array; edges: Uint16Array } {
  const r = rng(dense ? 7 : 3);
  const layers = dense ? 7 : 5;
  const pos = new Float32Array(n * 3);
  const layerOf: number[] = [];
  const width = dense ? 4.2 : 3.6;
  for (let i = 0; i < n; i++) {
    const l = i % layers;
    layerOf.push(l);
    const x = (l / (layers - 1) - 0.5) * width;
    const spread = dense ? 1.5 : 1.25 - Math.abs(l - (layers - 1) / 2) * 0.12;
    const a = r() * Math.PI * 2;
    const rad = Math.sqrt(r()) * spread;
    pos[i * 3] = x + (r() - 0.5) * 0.15;
    pos[i * 3 + 1] = Math.sin(a) * rad;
    pos[i * 3 + 2] = Math.cos(a) * rad * 0.6;
  }
  const edges: number[] = [];
  const perNode = dense ? 3 : 2;
  for (let i = 0; i < n; i++) {
    const next = layerOf[i] + 1;
    if (next >= layers) continue;
    const candidates = [];
    for (let j = 0; j < n; j++) if (layerOf[j] === next) candidates.push(j);
    for (let m = 0; m < perNode; m++) edges.push(i, candidates[Math.floor(r() * candidates.length)]);
  }
  return { pos, edges: Uint16Array.from(edges) };
}

/** Tilted plane grid with a soft wave. Reads as layout, columns, UI. */
function grid(n: number): Float32Array {
  const cols = Math.ceil(Math.sqrt(n * 1.4));
  const rows = Math.ceil(n / cols);
  const gap = 3.8 / (cols - 1);
  const pos = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const c = i % cols;
    const row = Math.floor(i / cols);
    const x = (c - (cols - 1) / 2) * gap;
    const y = (row - (rows - 1) / 2) * gap;
    pos[i * 3] = x;
    pos[i * 3 + 1] = y * 0.8 + 0.1 * Math.sin(x * 1.6);
    pos[i * 3 + 2] = -y * 0.6;
  }
  return pos;
}

/** Three tilted rings. Feels like gyroscope / design tool. */
function orbit(n: number): Float32Array {
  const pos = new Float32Array(n * 3);
  const tilts: Vec3[] = [
    [0.3, 0, 0],
    [1.2, 0.6, 0],
    [-0.6, 1.4, 0.3],
  ];
  for (let i = 0; i < n; i++) {
    const ring = i % 3;
    const t = (Math.floor(i / 3) / Math.ceil(n / 3)) * Math.PI * 2;
    const R = 1.25 + ring * 0.38;
    let x = Math.cos(t) * R;
    let y = Math.sin(t) * R;
    let z = 0;
    const [ax, ay] = tilts[ring];
    // rotate X
    const y1 = y * Math.cos(ax) - z * Math.sin(ax);
    const z1 = y * Math.sin(ax) + z * Math.cos(ax);
    y = y1;
    z = z1;
    // rotate Y
    const x2 = x * Math.cos(ay) + z * Math.sin(ay);
    const z2 = -x * Math.sin(ay) + z * Math.cos(ay);
    x = x2;
    z = z2;
    pos.set([x, y, z], i * 3);
  }
  return pos;
}

/** Small fibonacci sphere. Quiet, for the 2-minute version. */
function calm(n: number): Float32Array {
  const pos = new Float32Array(n * 3);
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < n; i++) {
    const y = 1 - (i / (n - 1)) * 2;
    const r = Math.sqrt(1 - y * y);
    const th = golden * i;
    pos.set([Math.cos(th) * r * 1.3, y * 1.3, Math.sin(th) * r * 1.3], i * 3);
  }
  return pos;
}

export function buildLayout(state: SceneState, n: number): SceneLayout {
  switch (state) {
    case "dense": {
      const { pos, edges } = network(n, true);
      return { positions: pos, edges, color: SCENE_COLORS.dense, edgeOpacity: 0.28, spin: 0.06 };
    }
    case "grid": {
      const pos = grid(n);
      return { positions: pos, edges: knnEdges(pos, n, 2, 0.6), color: SCENE_COLORS.grid, edgeOpacity: 0.35, spin: 0.02 };
    }
    case "orbit": {
      const pos = orbit(n);
      return { positions: pos, edges: knnEdges(pos, n, 2, 0.5), color: SCENE_COLORS.orbit, edgeOpacity: 0.4, spin: 0.12 };
    }
    case "calm": {
      const pos = calm(n);
      return { positions: pos, edges: knnEdges(pos, n, 2, 0.6), color: SCENE_COLORS.calm, edgeOpacity: 0.18, spin: 0.03 };
    }
    default: {
      const { pos, edges } = network(n, false);
      return { positions: pos, edges, color: SCENE_COLORS.network, edgeOpacity: 0.22, spin: 0.05 };
    }
  }
}
