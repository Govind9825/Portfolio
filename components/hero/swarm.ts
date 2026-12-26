import {
  BufferAttribute, BufferGeometry, CanvasTexture, Color, CustomBlending, Group, LinearFilter,
  LinearMipmapLinearFilter, OneFactor, OneMinusSrcAlphaFactor, PerspectiveCamera, Points, Scene,
  ShaderMaterial, Vector2, WebGLRenderer,
} from "three";
import { agents } from "@/content/hero";
import { decodePortrait, portraitMeta } from "@/lib/portrait";

/** Seconds from first arrow to finished bust. */
export const BUILD_SECONDS = 3.4;
const COLS = 5;
const TILE = 128;
const FOV = 28;

const vertex = /* glsl */ `
attribute vec4 aLook;  // tone, glyph, size, accent
attribute vec4 aSeed;
uniform float uBuild, uScatter, uCell, uPx, uDist, uArrow, uHalfW, uHalfH, uHover;
uniform vec2 uPointer;
uniform vec3 uAgents[4];
varying float vGlyph, vAlpha, vFill;
varying vec3 vColor;
varying vec2 vRot;

float ease(float t) { return 1.0 - pow(1.0 - t, 3.0); }

vec3 inbound(float e, int k, vec3 home) {
  // Each agent brings its share from its own corner, along an arc.
  vec2 corner = k == 0 ? vec2(-1.0, 0.75) : k == 1 ? vec2(1.0, 0.9) : k == 2 ? vec2(1.0, -0.7) : vec2(-1.0, -0.85);
  vec3 from = vec3(corner * vec2(uHalfW, uHalfH) * (1.15 + aSeed.w * 0.9) + (aSeed.zx - 0.5) * 0.9, (aSeed.y - 0.5) * 1.6);
  vec3 path = home - from;
  vec3 side = vec3(-path.y, path.x, 0.0) * (0.22 + 0.3 * aSeed.z) * (mod(float(k), 2.0) * 2.0 - 1.0);
  return mix(from, home, e) + side * sin(3.14159 * e) * (1.0 - e * 0.5);
}

void main() {
  int k = int(floor(aSeed.y * 3.999));
  float delay = aSeed.x * 0.38 + (1.0 - (position.y * 0.5 + 0.5)) * 0.24;
  float t = clamp((uBuild - delay) / 0.38, 0.0, 1.0);
  float e = ease(t);
  vec3 p = inbound(e, k, position);
  vec3 q = inbound(min(e + 0.02, 1.02), k, position);
  float arrow = 1.0 - smoothstep(0.90, 0.995, e);

  // Scroll: the bust unravels left to right into a current of arrows.
  float lead = (position.x * 0.5 + 0.5) * 0.30 + aSeed.x * 0.28;
  float s = clamp((uScatter - lead) / 0.42, 0.0, 1.0);
  s = s * s * (3.0 - 2.0 * s);
  vec3 flow = vec3(uHalfW * (0.9 + 1.5 * aSeed.w), (aSeed.z - 0.42) * uHalfH * 1.9, (aSeed.y - 0.35) * 2.4);
  float wave = sin(s * 5.0 + aSeed.y * 6.283) * 0.22;
  p += flow * s + vec3(0.0, wave * s, 0.0);
  vec2 dir = s > 0.001 ? vec2(flow.x, flow.y + cos(s * 5.0 + aSeed.y * 6.283) * 1.1) : (q - p).xy;
  arrow = max(arrow, smoothstep(0.02, 0.10, s));

  // Pointer: glyphs under the cursor turn into arrows and make room.
  vec2 away = position.xy - uPointer;
  float d = length(away);
  float push = uHover * (1.0 - smoothstep(0.0, 0.24, d)) * (1.0 - s) * step(0.999, t);
  if (push > 0.001) {
    vec2 n = away / max(d, 0.001);
    p += vec3(n * push * 0.10, push * 0.22 * (0.4 + aSeed.z));
    if (push > 0.12) { arrow = max(arrow, smoothstep(0.12, 0.4, push) * step(0.35, aSeed.w)); dir = n; }
  }

  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;
  float isArrow = step(0.5, arrow);
  float size = uCell * aLook.z * 1.28;
  // Only some glyphs travel as full arrows, the rest stay small so the swarm reads as arrows, not noise.
  float hero = step(0.72, aSeed.z);
  size = mix(size, uCell * (hero > 0.5 ? 6.2 : 3.0), isArrow);
  gl_PointSize = max(size * uPx * uDist / -mv.z, 1.0);

  vec2 dn = normalize(dir + vec2(1e-5, 0.0));
  vRot = mix(vec2(0.0, 1.0), dn, isArrow);
  vGlyph = mix(aLook.y, uArrow, isArrow);
  vFill = (1.0 - isArrow) * 0.52 * pow(aLook.x, 1.35);
  float tone = min(1.0, 0.07 + pow(aLook.x, 1.2) * 1.65);
  // Relief shading keeps the far side of the bust darker as it turns.
  tone *= 0.82 + 0.18 * smoothstep(-0.31, 0.15, position.z);
  float base = smoothstep(-1.0, -0.5, position.y);
  float gone = 1.0 - smoothstep(0.72, 1.0, s);
  vAlpha = mix(tone * base, (hero > 0.5 ? 0.95 : 0.5), isArrow) * gone * smoothstep(0.0, 0.04, t);
  vec3 ink = mix(vec3(0.96, 0.96, 0.97), uAgents[0], aLook.w);
  vec3 tint = mix(uAgents[k], ink, smoothstep(0.55, 0.95, e));
  vColor = mix(ink, s > 0.01 ? mix(ink, uAgents[k], step(0.55, aSeed.w)) : (push > 0.12 ? uAgents[k] : tint), isArrow);
}`;

const fragment = /* glsl */ `
uniform sampler2D uAtlas;
varying float vGlyph, vAlpha, vFill;
varying vec3 vColor;
varying vec2 vRot;
void main() {
  vec2 c = gl_PointCoord - 0.5;             // y down
  // Rotate so the glyph's "up" points along vRot (y up).
  vec2 r = vec2(c.x * vRot.y + c.y * vRot.x, c.y * vRot.y - c.x * vRot.x);
  if (abs(r.x) > 0.5 || abs(r.y) > 0.5) discard;
  float col = mod(vGlyph + 0.5, ${COLS}.0) - 0.5;
  float row = floor((vGlyph + 0.5) / ${COLS}.0);
  vec2 uv = (vec2(col, row) + 0.5 + r * 0.96) / ${COLS}.0;
  float ink = texture2D(uAtlas, vec2(uv.x, 1.0 - uv.y)).r;
  vec2 b = step(abs(c), vec2(0.391));
  float a = max(ink * vAlpha, vFill * b.x * b.y * step(0.001, vAlpha));
  if (a < 0.004) discard;
  gl_FragColor = vec4(vColor * a, a);
}`;

function atlas(): CanvasTexture {
  const c = document.createElement("canvas");
  c.width = c.height = COLS * TILE;
  const x = c.getContext("2d")!;
  x.fillStyle = "#000";
  x.fillRect(0, 0, c.width, c.height);
  x.fillStyle = "#fff";
  x.textAlign = "center";
  x.textBaseline = "middle";
  const mono = getComputedStyle(document.documentElement).getPropertyValue("--font-jetbrains") || "monospace";
  x.font = `700 ${TILE * 1.22}px ${mono}, monospace`;
  [...portraitMeta.glyphs].forEach((g, i) => {
    x.fillText(g, (i % COLS + 0.5) * TILE, (Math.floor(i / COLS) + 0.53) * TILE);
  });
  const i = portraitMeta.glyphs.length;
  x.save();
  x.translate((i % COLS + 0.5) * TILE, (Math.floor(i / COLS) + 0.5) * TILE);
  x.beginPath();
  x.moveTo(0, -0.44 * TILE);
  x.lineTo(0.31 * TILE, 0.36 * TILE);
  x.lineTo(0, 0.2 * TILE);
  x.lineTo(-0.31 * TILE, 0.36 * TILE);
  x.closePath();
  x.fill();
  x.restore();
  const t = new CanvasTexture(c);
  t.minFilter = LinearMipmapLinearFilter;
  t.magFilter = LinearFilter;
  t.anisotropy = 4;
  return t;
}

export type Swarm = {
  /** 0 to 1 scroll progress through the hero. */
  setScroll(turn: number, scatter: number): void;
  rebuild(): void;
  setActive(on: boolean): void;
  dispose(): void;
};

/**
 * Draws the bust. `frame` is the element whose box the bust should fill, so CSS owns the layout.
 */
export async function createSwarm(canvas: HTMLCanvasElement, frame: HTMLElement, onBuilt: () => void): Promise<Swarm> {
  const [buffer] = await Promise.all([
    fetch("/portrait/portrait.bin").then((r) => {
      if (!r.ok) throw new Error(`portrait.bin: ${r.status}`);
      return r.arrayBuffer();
    }),
    document.fonts.ready,
  ]);
  const data = decodePortrait(buffer);
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: false, powerPreference: "high-performance" });
  renderer.setClearColor(0x000000, 0);
  const scene = new Scene();
  const camera = new PerspectiveCamera(FOV, 1, 0.1, 60);
  const group = new Group();
  scene.add(group);

  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(data.home, 3));
  geometry.setAttribute("aLook", new BufferAttribute(data.look, 4));
  geometry.setAttribute("aSeed", new BufferAttribute(data.seed, 4));
  const texture = atlas();
  const uniforms = {
    uBuild: { value: 0 }, uScatter: { value: 0 }, uHover: { value: 0 },
    uCell: { value: portraitMeta.cell * 2 * portraitMeta.aspect }, uPx: { value: 1 }, uDist: { value: 1 },
    uHalfW: { value: 1 }, uHalfH: { value: 1 },
    uArrow: { value: portraitMeta.glyphs.length }, uPointer: { value: new Vector2(9, 9) },
    uAgents: { value: agents.map((a) => new Color().setStyle(a.color, "srgb-linear")) }, uAtlas: { value: texture },
  };
  const material = new ShaderMaterial({
    uniforms, vertexShader: vertex, fragmentShader: fragment, transparent: true, depthTest: false, depthWrite: false,
    blending: CustomBlending, blendSrc: OneFactor, blendDst: OneMinusSrcAlphaFactor,
  });
  const points = new Points(geometry, material);
  points.frustumCulled = false;
  group.add(points);

  let width = 1, height = 1, unit = 1;
  const centre = new Vector2();
  const resize = () => {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    if (!width || !height) return;
    const box = frame.getBoundingClientRect(), stage = canvas.getBoundingClientRect();
    unit = box.height / 2; // css px per world unit at z = 0
    // The smallest glyph needs about 5 device pixels, or the grid beats against the screen as moire.
    const dpr = Math.min(Math.max(devicePixelRatio, 5 / (uniforms.uCell.value * unit)), Math.max(2, Math.min(devicePixelRatio, 2.5)));
    renderer.setPixelRatio(dpr);
    renderer.setSize(width, height, false);
    const visible = height / unit;
    const dist = visible / 2 / Math.tan((FOV * Math.PI) / 360);
    camera.aspect = width / height;
    camera.position.z = dist;
    camera.updateProjectionMatrix();
    centre.set((box.left - stage.left + box.width / 2 - width / 2) / unit, -(box.top - stage.top + box.height / 2 - height / 2) / unit);
    group.position.set(centre.x, centre.y, 0);
    uniforms.uPx.value = unit * dpr;
    uniforms.uDist.value = dist;
    uniforms.uHalfW.value = width / unit / 2;
    uniforms.uHalfH.value = visible / 2;
    dirty = true;
  };

  let dirty = true, active = true, built = false, raf = 0, last = 0, elapsed = 0;
  let turn = 0, scatter = 0;
  const aim = new Vector2(), eased = new Vector2();
  let hoverTo = 0;
  const step = (now: number) => {
    raf = active ? requestAnimationFrame(step) : 0;
    const dt = Math.min((now - last) / 1000, 0.2);
    last = now;
    if (!built) {
      elapsed += dt;
      uniforms.uBuild.value = Math.min(elapsed / BUILD_SECONDS, 1);
      dirty = true;
      if (elapsed >= BUILD_SECONDS) { built = true; onBuilt(); }
    }
    const k = 1 - Math.exp(-dt * 6);
    const dx = aim.x - eased.x, dy = aim.y - eased.y, dh = hoverTo - uniforms.uHover.value;
    if (Math.abs(dx) + Math.abs(dy) + Math.abs(dh) > 0.0008) {
      eased.x += dx * k; eased.y += dy * k; uniforms.uHover.value += dh * k;
      dirty = true;
    }
    if (!dirty) return;
    dirty = false;
    group.rotation.y = eased.x * 0.3 + turn * 0.5 + (1 - uniforms.uBuild.value) * -0.5;
    group.rotation.x = eased.y * 0.1;
    group.position.z = turn * 0.55;
    uniforms.uScatter.value = scatter;
    renderer.render(scene, camera);
  };

  const onMove = (ev: PointerEvent) => {
    if (ev.pointerType === "touch") return;
    const stage = canvas.getBoundingClientRect();
    const x = ev.clientX - stage.left - width / 2, y = -(ev.clientY - stage.top - height / 2);
    aim.set(x / width, -y / height).multiplyScalar(1.6);
    uniforms.uPointer.value.set(x / unit - centre.x, y / unit - centre.y);
    hoverTo = 1;
    dirty = true;
  };
  const onLeave = () => { aim.set(0, 0); hoverTo = 0; };
  addEventListener("pointermove", onMove, { passive: true });
  document.documentElement.addEventListener("pointerleave", onLeave);
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  observer.observe(frame);
  resize();
  raf = requestAnimationFrame((n) => { last = n; step(n); });

  return {
    setScroll(a, b) { if (a !== turn || b !== scatter) { turn = a; scatter = b; dirty = true; } },
    rebuild() { elapsed = 0; built = false; dirty = true; },
    setActive(on) {
      if (on === active) return;
      active = on;
      if (on) { last = performance.now(); dirty = true; raf = requestAnimationFrame(step); } else cancelAnimationFrame(raf);
    },
    dispose() {
      active = false;
      cancelAnimationFrame(raf);
      removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      observer.disconnect();
      geometry.dispose(); material.dispose(); texture.dispose(); renderer.dispose();
    },
  };
}
