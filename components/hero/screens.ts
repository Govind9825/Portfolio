import {
  AdditiveBlending, BufferAttribute, BufferGeometry, CanvasTexture, Color, Group, LinearFilter, LinearMipmapLinearFilter,
  Mesh, PlaneGeometry, Points, ShaderMaterial, Vector3,
} from "three";
import { screens } from "@/content/screens";

const ICE = "#cfefff", BLUE = "#57c4ff", DIM = "rgba(120,200,255,.62)", FAINT = "rgba(110,190,255,.2)";
export type ScreenId = "graph" | "code" | "latency" | "icpc" | "leetcode";

/** Size and pose in scene units. `x` is pulled in on narrow stages. */
export const layout: Record<ScreenId, { w: number; h: number; x: number; y: number; z: number; turn: number; wide?: boolean; at: number }> = {
  graph: { w: 1.56, h: 0.88, x: 0, y: 0.43, z: -1.05, turn: 0, at: 0.3 },
  code: { w: 0.9, h: 0.6, x: -1.16, y: -0.235, z: -0.42, turn: 0.5, at: 0.4 },
  latency: { w: 0.9, h: 0.6, x: 1.16, y: -0.235, z: -0.42, turn: -0.5, at: 0.46 },
  icpc: { w: 0.52, h: 0.26, x: -1.3, y: 0.68, z: -0.8, turn: 0.36, wide: true, at: 0.54 },
  leetcode: { w: 0.52, h: 0.26, x: 1.3, y: 0.68, z: -0.8, turn: -0.36, wide: true, at: 0.58 },
};

function draw(id: ScreenId, fonts: { text: string; mono: string; serif: string }) {
  const { w, h } = layout[id], c = document.createElement("canvas");
  const W = (c.width = id === "graph" ? 1536 : 1024), H = (c.height = Math.round((W * h) / w));
  const x = c.getContext("2d")!, u = W / (id === "graph" ? 1536 : 1024);
  const font = (size: number, family: string, weight = 500) => { x.font = `${weight} ${size * u}px ${family}, sans-serif`; };
  x.fillStyle = "rgba(24,92,160,.24)";
  x.fillRect(0, 0, W, H);
  // Corner brackets and a hairline frame.
  x.strokeStyle = FAINT; x.lineWidth = 2; x.strokeRect(9, 9, W - 18, H - 18);
  x.strokeStyle = ICE; x.lineWidth = 5;
  const k = 40;
  for (const [cx, cy, sx, sy] of [[9, 9, 1, 1], [W - 9, 9, -1, 1], [9, H - 9, 1, -1], [W - 9, H - 9, -1, -1]]) {
    x.beginPath(); x.moveTo(cx + sx * k, cy); x.lineTo(cx, cy); x.lineTo(cx, cy + sy * k); x.stroke();
  }
  x.textBaseline = "middle";

  if (id === "graph") {
    const g = screens.graph, at = new Map(g.nodes.map((n) => [n.id, n]));
    x.fillStyle = DIM; font(38, fonts.text, 600); x.fillText(g.title, 56, 66);
    x.strokeStyle = FAINT; x.lineWidth = 1.5;
    for (let i = 1; i < 16; i++) { x.beginPath(); x.moveTo((W * i) / 16, 116); x.lineTo((W * i) / 16, H - 30); x.stroke(); }
    for (let i = 0; i < 8; i++) { const y = 116 + ((H - 146) * i) / 7; x.beginPath(); x.moveTo(30, y); x.lineTo(W - 30, y); x.stroke(); }
    x.strokeStyle = BLUE; x.lineWidth = 4;
    for (const [a, b] of g.edges) {
      const p = at.get(a)!, q = at.get(b)!, mid = ((p.x + q.x) / 2) * W;
      x.beginPath(); x.moveTo(p.x * W, p.y * H); x.bezierCurveTo(mid, p.y * H, mid, q.y * H, q.x * W, q.y * H); x.stroke();
    }
    font(38, fonts.text, 600); x.textAlign = "center";
    for (const n of g.nodes) {
      const half = x.measureText(n.label).width / 2 + 28;
      x.beginPath(); x.roundRect(n.x * W - half, n.y * H - 38, half * 2, 76, 20);
      x.fillStyle = "#06263f"; x.fill(); x.strokeStyle = ICE; x.lineWidth = 3.5; x.stroke();
      x.fillStyle = "#f2fbff"; x.fillText(n.label, n.x * W, n.y * H + 2);
    }
  } else if (id === "code") {
    x.fillStyle = DIM; font(34, fonts.text, 600); x.fillText(screens.code.title, 48, 58);
    font(34, fonts.mono, 500);
    screens.code.lines.forEach((line, i) => {
      const y = 128 + i * ((H - 170) / 11.4);
      x.fillStyle = "rgba(120,200,255,.42)"; x.fillText(String(i + 1).padStart(2), 40, y);
      let at = 112;
      for (const bit of line.split(/(\b(?:def|while|if|for|in|not|return)\b|"[^"]*")/)) {
        x.fillStyle = /^(def|while|if|for|in|not|return)$/.test(bit) ? BLUE : bit.startsWith("\"") ? "#ffc978" : ICE;
        x.fillText(bit, at, y); at += x.measureText(bit).width;
      }
    });
  } else if (id === "latency") {
    const l = screens.latency;
    x.fillStyle = DIM; font(38, fonts.text, 600); x.fillText(l.title, 48, 62);
    x.fillStyle = "#f4fcff"; font(168, fonts.serif, 500); x.fillText(l.value, 42, 196);
    x.fillStyle = DIM; font(40, fonts.text, 500); x.fillText(l.note, 460, 226);
    const base = H - 60, top = 320, y = (v: number) => base - (v / 15) * (base - top);
    const pts: [number, number][] = [[0, 12.4], [0.08, 13.6], [0.16, 9.2], [0.24, 13.9], [0.32, 11], [0.4, 12.8], [0.47, 8.4], [0.53, 8.1], [0.58, 4.2], [0.64, 2], [0.72, 1.4], [0.82, 1.2], [0.91, 1.25], [1, 1.2]];
    x.beginPath(); pts.forEach(([a, v], i) => x[i ? "lineTo" : "moveTo"](48 + a * (W - 96), y(v)));
    x.strokeStyle = ICE; x.lineWidth = 6; x.lineJoin = "round"; x.stroke();
    x.lineTo(W - 48, base); x.lineTo(48, base); x.closePath();
    const fill = x.createLinearGradient(0, top, 0, base); fill.addColorStop(0, "rgba(87,196,255,.42)"); fill.addColorStop(1, "rgba(87,196,255,0)");
    x.fillStyle = fill; x.fill();
  } else {
    const s = screens[id];
    x.fillStyle = DIM; font(74, fonts.text, 600); x.fillText(s.title, 70, H * 0.3);
    x.fillStyle = "#f4fcff"; font(150, fonts.serif, 500); x.fillText(s.value, 64, H * 0.66);
  }
  const t = new CanvasTexture(c);
  t.minFilter = LinearMipmapLinearFilter; t.magFilter = LinearFilter; t.anisotropy = 8;
  return t;
}

const vertex = /* glsl */ `varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
const fragment = /* glsl */ `
uniform sampler2D uMap; uniform float uOn, uAlpha, uTime; varying vec2 vUv;
void main() {
  // Unfolds from a bright line at its centre.
  float open = smoothstep(0.0, 1.0, uOn);
  float edge = abs(vUv.x - 0.5) * 2.0;
  if (edge > open || uAlpha < 0.004) discard;
  vec4 t = texture2D(uMap, vUv);
  float scan = 0.90 + 0.10 * sin(vUv.y * 560.0);
  float sweep = smoothstep(0.10, 0.0, abs(fract(vUv.y + uTime * 0.09) - 0.5)) * 0.07;
  float lip = smoothstep(0.05, 0.0, open - edge) * (1.0 - smoothstep(0.92, 1.0, uOn));
  vec3 c = t.rgb * t.a * scan + vec3(0.20, 0.62, 1.0) * (sweep + 0.035) + vec3(0.7, 0.93, 1.0) * lip;
  gl_FragColor = vec4(c * uAlpha, 1.0);
}`;

/** The screens around the figure, plus the pulses that run through the graph. */
export function buildScreens() {
  const css = getComputedStyle(document.documentElement);
  const family = (name: string, fallback: string) => css.getPropertyValue(name).trim() || fallback;
  const fonts = { text: family("--font-text", "sans-serif"), mono: family("--font-jetbrains", "monospace"), serif: family("--font-serif", "serif") };
  const group = new Group();
  const all = {} as Record<ScreenId, { mesh: Mesh<PlaneGeometry, ShaderMaterial>; texture: CanvasTexture }>;
  for (const id of Object.keys(layout) as ScreenId[]) {
    const l = layout[id], texture = draw(id, fonts), geometry = new PlaneGeometry(l.w, l.h, 28, 1), p = geometry.attributes.position;
    for (let i = 0; i < p.count; i++) p.setZ(i, p.getX(i) ** 2 * 0.2); // gently wrapped around him
    const material = new ShaderMaterial({
      uniforms: { uMap: { value: texture }, uOn: { value: 0 }, uAlpha: { value: 1 }, uTime: { value: 0 } },
      vertexShader: vertex, fragmentShader: fragment, transparent: true, depthWrite: false, blending: AdditiveBlending,
    });
    const mesh = new Mesh(geometry, material);
    mesh.position.set(l.x, l.y, l.z); mesh.rotation.y = l.turn;
    group.add(mesh); all[id] = { mesh, texture };
  }

  // Pulses follow the same curves the texture draws.
  const { nodes, edges } = screens.graph, node = new Map(nodes.map((n) => [n.id, n]));
  const dots = new BufferGeometry(), spots = new Float32Array(edges.length * 2 * 3);
  dots.setAttribute("position", new BufferAttribute(spots, 3));
  const dotMaterial = new ShaderMaterial({
    uniforms: { uSize: { value: 10 }, uAlpha: { value: 0 }, uColor: { value: new Color("#ffffff") } },
    vertexShader: "uniform float uSize; void main() { gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_PointSize = uSize; }",
    fragmentShader: "uniform float uAlpha; uniform vec3 uColor; void main() { float d = length(gl_PointCoord - 0.5); gl_FragColor = vec4(uColor * uAlpha * (smoothstep(0.5, 0.0, d) * 0.6 + smoothstep(0.2, 0.12, d)), 1.0); }",
    transparent: true, depthWrite: false, blending: AdditiveBlending,
  });
  const pulses = new Points(dots, dotMaterial);
  pulses.frustumCulled = false;
  all.graph.mesh.add(pulses);

  const G = layout.graph, v = new Vector3();
  return {
    group,
    /** b: build progress. fade: 1 visible, 0 gone. */
    update(b: number, time: number, fade: number, sides: number, px: number) {
      for (const id of Object.keys(layout) as ScreenId[]) {
        const m = all[id].mesh.material.uniforms, on = Math.min(1, Math.max(0, (b - layout[id].at) / 0.26));
        m.uOn.value = 1 - (1 - on) ** 3; m.uTime.value = time;
        m.uAlpha.value = (id === "graph" ? fade : sides) * 0.92;
      }
      edges.forEach(([a, c], i) => {
        const p = node.get(a)!, q = node.get(c)!, mid = (p.x + q.x) / 2;
        for (let j = 0; j < 2; j++) {
          const t = (time * 0.32 + i * 0.13 + j * 0.5) % 1, s = 1 - t;
          const X = s ** 3 * p.x + 3 * s * s * t * mid + 3 * s * t * t * mid + t ** 3 * q.x;
          const Y = s ** 3 * p.y + 3 * s * s * t * p.y + 3 * s * t * t * q.y + t ** 3 * q.y;
          const lx = (X - 0.5) * G.w;
          spots.set([lx, (0.5 - Y) * G.h, lx * lx * 0.2 + 0.004], (i * 2 + j) * 3);
        }
      });
      dots.attributes.position.needsUpdate = true;
      dotMaterial.uniforms.uSize.value = px; dotMaterial.uniforms.uAlpha.value = fade * Math.min(1, Math.max(0, (b - 0.62) / 0.2));
    },
    /** Pulls the side screens in when the stage is narrow. */
    fit(half: number) {
      const spread = Math.min(1, half / 1.62), narrow = half < 1.25;
      for (const id of Object.keys(layout) as ScreenId[]) {
        const l = layout[id], { mesh } = all[id];
        if (id === "graph") { mesh.scale.setScalar(Math.min(1, (half * 2.35) / l.w)); continue; }
        mesh.position.x = l.x * spread; mesh.scale.setScalar(narrow ? 0.56 : 0.72 + 0.28 * spread);
        mesh.visible = !(narrow && l.wide);
      }
    },
    /** World position of a point on a screen; u and v run 0 to 1 from the top left. */
    locate(id: ScreenId, a: number, d: number) {
      const l = layout[id], x = (a - 0.5) * l.w;
      return all[id].mesh.localToWorld(v.set(x, (0.5 - d) * l.h, x * x * 0.2));
    },
    dispose() {
      for (const s of Object.values(all)) { s.mesh.geometry.dispose(); s.mesh.material.dispose(); s.texture.dispose(); }
      dots.dispose(); dotMaterial.dispose();
    },
  };
}
