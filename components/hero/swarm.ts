import {
  BufferAttribute, BufferGeometry, CanvasTexture, Color, CustomBlending, Group, LinearFilter, LinearMipmapLinearFilter,
  OneFactor, OneMinusSrcAlphaFactor, PerspectiveCamera, Points, Scene, ShaderMaterial, Vector2, Vector3, WebGLRenderer,
} from "three";
import { agents } from "@/content/agents";
import { CURSOR_PATH } from "@/components/ui/AgentCursor";
import { decodeFigure } from "@/lib/figure";
import { buildScreens, layout, type ScreenId } from "./screens";

/** Seconds from first arrow to finished scene. */
export const BUILD_SECONDS = 3.6;
const RAMP = ".:-=+*xo#%8@";
const CODE = "{}<>/=01;";
const GLYPHS = RAMP + CODE;
const COLS = 5;
const TILE = 128;
const FOV = 26;

const vertex = /* glsl */ `
attribute vec4 aSeed;
attribute float aLook; // 0 skin, 1 hair, 2 jacket, 3 headphones
uniform float uBuild, uScatter, uScreens, uCell, uPx, uDist, uHalfW, uHalfH, uHover;
uniform vec2 uPointer;
uniform vec3 uAgents[4];
varying float vGlyph, vAlpha, vSolid, vTone;
varying vec3 vColor;
varying vec2 vRot;

float ease(float t) { return 1.0 - pow(1.0 - t, 3.0); }

vec3 inbound(float e, int k, vec3 home) {
  vec2 corner = k == 0 ? vec2(-1.0, 0.75) : k == 1 ? vec2(1.0, 0.9) : k == 2 ? vec2(1.0, -0.7) : vec2(-1.0, -0.85);
  vec3 from = vec3(corner * vec2(uHalfW, uHalfH) * (1.12 + aSeed.w * 0.9) + (aSeed.zx - 0.5) * 0.9, (aSeed.y - 0.5) * 1.6);
  vec3 path = home - from;
  vec3 side = vec3(-path.y, path.x, 0.0) * (0.22 + 0.3 * aSeed.z) * (mod(float(k), 2.0) * 2.0 - 1.0);
  return mix(from, home, e) + side * sin(3.14159 * e) * (1.0 - e * 0.5);
}

void main() {
  int k = int(floor(aSeed.y * 3.999));
  float delay = aSeed.x * 0.34 + (position.y * 0.5 + 0.5) * 0.22; // from the waist up
  float t = clamp((uBuild - delay) / 0.36, 0.0, 1.0);
  float e = ease(t);
  vec3 p = inbound(e, k, position);
  vec3 q = inbound(min(e + 0.02, 1.02), k, position);
  float arrow = 1.0 - smoothstep(0.90, 0.995, e);

  float lead = (position.y * -0.5 + 0.5) * 0.28 + aSeed.x * 0.30;
  float s = clamp((uScatter - lead) / 0.42, 0.0, 1.0);
  s = s * s * (3.0 - 2.0 * s);
  arrow = max(arrow, smoothstep(0.02, 0.10, s));

  mat3 turn = mat3(modelViewMatrix);
  vec3 n = normalize(turn * normal);
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  // The current is fixed to the screen, not to the turning figure: it always runs to the right.
  vec3 flow = vec3(uHalfW * (0.9 + 1.5 * aSeed.w), (aSeed.z - 0.42) * uHalfH * 1.9, (aSeed.y - 0.35) * 2.0);
  mv.xyz += flow * s + vec3(0.0, sin(s * 5.0 + aSeed.y * 6.283) * 0.22 * s, 0.0);
  vec2 dir = s > 0.001 ? vec2(flow.x, flow.y + cos(s * 5.0 + aSeed.y * 6.283) * 1.1) : (turn * (q - p)).xy;

  vec2 here = mv.xy;
  vec2 away = here - uPointer;
  float d = length(away);
  float push = uHover * (1.0 - smoothstep(0.0, 0.2, d)) * (1.0 - s) * step(0.999, t) * step(0.0, n.z);
  if (push > 0.02) {
    vec2 u = away / max(d, 0.001);
    mv.xyz += vec3(u * push * 0.07, push * 0.16 * aSeed.z);
    if (push > 0.15 && aSeed.w > 0.5) { arrow = 1.0; dir = u; }
  }
  gl_Position = projectionMatrix * mv;

  // A dark room. The screens in front of him rim his outline in ice blue; a faint warm lamp shapes his back.
  vec3 at = (modelMatrix * vec4(position, 1.0)).xyz;
  float graze = 1.0 - max(n.z, 0.0);
  float rim = pow(graze, 1.9);
  float above = 0.45 + 0.55 * smoothstep(-0.55, 0.25, at.y);
  float key = max(dot(n, normalize(vec3(-0.55, 0.62, 0.56))), 0.0);
  float side = max(dot(n, normalize(vec3(0.85, 0.12, 0.35))), 0.0);
  float albedo = aLook < 0.5 ? 0.62 : aLook < 1.5 ? 0.20 : aLook < 2.5 ? 0.27 : 0.52;
  float lit = albedo * (0.10 + 0.72 * key + 0.34 * side);
  float gloss = aLook > 2.5 ? pow(max(dot(n, normalize(vec3(-0.3, 0.45, 0.85))), 0.0), 30.0) * 0.8 : aLook > 0.5 && aLook < 1.5 ? pow(key, 7.0) * 0.16 : 0.0;
  float glow = rim * above * (aLook > 0.5 && aLook < 1.5 ? 0.7 : 1.0) * uScreens;
  float tone = clamp(lit + gloss + glow, 0.0, 1.0);
  vec3 body = aLook < 0.5 ? vec3(1.0, 0.80, 0.66) : aLook < 1.5 ? vec3(0.80, 0.86, 1.0) : aLook < 2.5 ? vec3(0.62, 0.78, 1.0) : vec3(0.95, 0.97, 1.0);
  vec3 ink = mix(body, vec3(0.50, 0.84, 1.0), clamp(glow * 1.7 / max(tone, 0.05), 0.0, 1.0));

  float isArrow = step(0.5, arrow);
  float big = step(0.78, aSeed.z);
  float cell = uCell * (aLook > 2.5 ? 0.62 : aLook > 1.5 ? 1.0 : 0.78);
  float size = mix(cell, uCell * (big > 0.5 ? 4.0 : 1.8), isArrow);
  gl_PointSize = clamp(size * uPx * uDist / -mv.z, 1.0, uPx * 0.085); // near the camera they stay cursors, not billboards

  vec2 dn = normalize(dir + vec2(1e-5, 0.0));
  vRot = mix(vec2(0.0, 1.0), dn, isArrow);
  float code = ${RAMP.length}.0 + floor(aSeed.w * ${CODE.length - 0.01});
  float g = min(floor(pow(tone, 0.8) * ${RAMP.length}.0), ${RAMP.length - 1}.0);
  if (aLook > 1.5 && aLook < 2.5 && tone > 0.10) g = code;
  vGlyph = mix(g, ${GLYPHS.length}.0, isArrow);
  vTone = tone;
  float facing = smoothstep(0.0, 0.14, n.z);
  vSolid = (1.0 - isArrow) * step(0.02, facing);
  float base = smoothstep(-1.0, -0.62, position.y);
  float gone = 1.0 - smoothstep(0.72, 1.0, s);
  vAlpha = mix(facing * base, (big > 0.5 ? 0.96 : 0.55), isArrow) * gone * smoothstep(0.0, 0.04, t);
  vec3 tint = mix(uAgents[k], vec3(0.96), smoothstep(0.55, 0.95, e));
  vec3 flying = s > 0.01 ? mix(vec3(0.96), uAgents[k], step(0.3, aSeed.w)) : (push > 0.15 ? uAgents[k] : tint);
  vColor = mix(ink, flying, isArrow);
}`;

const fragment = /* glsl */ `
uniform sampler2D uAtlas;
varying float vGlyph, vAlpha, vSolid, vTone;
varying vec3 vColor;
varying vec2 vRot;
void main() {
  if (vAlpha < 0.01) discard;
  vec2 c = gl_PointCoord - 0.5;
  vec2 r = vec2(c.x * vRot.y + c.y * vRot.x, c.y * vRot.y - c.x * vRot.x);
  float ink = 0.0;
  if (abs(r.x) < 0.5 && abs(r.y) < 0.5) {
    float g = floor(vGlyph + 0.5);
    vec2 uv = (vec2(mod(g, ${COLS}.0), floor(g / ${COLS}.0)) + 0.5 + r * 0.96) / ${COLS}.0;
    ink = texture2D(uAtlas, vec2(uv.x, 1.0 - uv.y)).r;
  }
  if (vSolid > 0.5) {
    // Every glyph sits on a dark disc, so the figure is solid and hides what is behind it.
    if (dot(c, c) > 0.25) discard;
    float lit = ink * (0.16 + 1.05 * vTone) + 0.42 * vTone;
    gl_FragDepth = gl_FragCoord.z + (ink > 0.35 ? 0.0 : 0.00035);
    gl_FragColor = vec4(vColor * min(lit, 1.0) * vAlpha, vAlpha);
  } else {
    float a = ink * vAlpha;
    if (a < 0.05) discard;
    gl_FragDepth = gl_FragCoord.z;
    gl_FragColor = vec4(vColor * a, a);
  }
}`;

function atlas() {
  const c = document.createElement("canvas");
  c.width = c.height = COLS * TILE;
  const x = c.getContext("2d")!;
  x.fillStyle = "#000";
  x.fillRect(0, 0, c.width, c.height);
  x.fillStyle = "#fff";
  x.textAlign = "center";
  x.textBaseline = "middle";
  const mono = getComputedStyle(document.documentElement).getPropertyValue("--font-jetbrains") || "monospace";
  x.font = `700 ${TILE * 1.05}px ${mono}, monospace`;
  [...GLYPHS].forEach((g, i) => x.fillText(g, ((i % COLS) + 0.5) * TILE, (Math.floor(i / COLS) + 0.53) * TILE));
  const i = GLYPHS.length;
  x.translate(((i % COLS) + 0.5) * TILE, (Math.floor(i / COLS) + 0.5) * TILE);
  x.rotate(Math.PI / 4); // the pointer's tip is top left; the shader wants it up
  x.scale(TILE / 28, TILE / 28);
  x.translate(-11, -11);
  x.fill(new Path2D(CURSOR_PATH));
  const t = new CanvasTexture(c);
  t.minFilter = LinearMipmapLinearFilter;
  t.magFilter = LinearFilter;
  t.anisotropy = 4;
  return t;
}

export type Swarm = {
  /** dive: 0 at rest, 1 inside the main screen. scatter: 0 whole, 1 gone. */
  setScroll(dive: number, scatter: number): void;
  /** Where a point on a screen is, in pixels from the stage's top left. Null while it is out of view. */
  locate(id: ScreenId, u: number, v: number): { x: number; y: number } | null;
  rebuild(): void;
  setActive(on: boolean): void;
  dispose(): void;
};

/** Draws the engineer and his screens. `frame` is the element whose box he should fill, so CSS owns the layout. */
export async function createSwarm(canvas: HTMLCanvasElement, frame: HTMLElement, onBuilt: () => void, still = false): Promise<Swarm> {
  const [buffer] = await Promise.all([
    fetch("/portrait/engineer.bin").then((r) => {
      if (!r.ok) throw new Error(`engineer.bin: ${r.status}`);
      return r.arrayBuffer();
    }),
    document.fonts.ready,
  ]);
  const data = decodeFigure(buffer);
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "high-performance" });
  renderer.setClearColor(0x000000, 0);
  const scene = new Scene();
  const camera = new PerspectiveCamera(FOV, 1, 0.05, 60);
  const group = new Group();
  scene.add(group);

  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(data.position, 3));
  geometry.setAttribute("normal", new BufferAttribute(data.normal, 3));
  geometry.setAttribute("aLook", new BufferAttribute(data.look, 1));
  geometry.setAttribute("aSeed", new BufferAttribute(data.seed, 4));
  const texture = atlas();
  const uniforms = {
    uBuild: { value: 0 }, uScatter: { value: 0 }, uScreens: { value: 0 }, uHover: { value: 0 }, uCell: { value: 0.0142 },
    uPx: { value: 1 }, uDist: { value: 1 }, uHalfW: { value: 1 }, uHalfH: { value: 1 }, uPointer: { value: new Vector2(9, 9) },
    uAgents: { value: agents.map((a) => new Color().setStyle(a.color, "srgb-linear")) }, uAtlas: { value: texture },
  };
  const material = new ShaderMaterial({
    uniforms, vertexShader: vertex, fragmentShader: fragment, transparent: true, depthTest: true, depthWrite: true,
    blending: CustomBlending, blendSrc: OneFactor, blendDst: OneMinusSrcAlphaFactor,
  });
  const points = new Points(geometry, material);
  points.frustumCulled = false;
  points.renderOrder = 1;
  const wall = buildScreens();
  group.add(wall.group, points);

  let width = 1, height = 1, unit = 1, dist = 1, dpr = 1, dirty = true;
  const centre = new Vector2();
  const resize = () => {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    if (!width || !height) return;
    const box = frame.getBoundingClientRect(), stage = canvas.getBoundingClientRect();
    unit = box.height / 2;
    dpr = Math.min(Math.max(devicePixelRatio, 1.5), 2);
    renderer.setPixelRatio(dpr);
    renderer.setSize(width, height, false);
    const visible = height / unit;
    dist = visible / 2 / Math.tan((FOV * Math.PI) / 360);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    centre.set((box.left - stage.left + box.width / 2 - width / 2) / unit, -(box.top - stage.top + box.height / 2 - height / 2) / unit);
    uniforms.uPx.value = unit * dpr;
    uniforms.uDist.value = dist;
    uniforms.uHalfW.value = width / unit / 2;
    uniforms.uHalfH.value = visible / 2;
    wall.fit(uniforms.uHalfW.value);
    dirty = true;
  };

  let active = true, built = false, raf = 0, last = 0, elapsed = still ? 99 : 0, time = 0;
  let dive = 0, scatter = 0, hoverTo = 0;
  const aim = new Vector2(), eased = new Vector2(), spot = new Vector3();
  const smooth = (v: number) => { const x = Math.min(1, Math.max(0, v)); return x * x * (3 - 2 * x); };
  const step = (now: number) => {
    raf = active && !still ? requestAnimationFrame(step) : 0;
    const dt = Math.min((now - last) / 1000, 0.2);
    last = now;
    time += dt;
    if (!built) {
      elapsed += dt;
      uniforms.uBuild.value = Math.min(elapsed / BUILD_SECONDS, 1);
      if (elapsed >= BUILD_SECONDS) { built = true; onBuilt(); }
    }
    // Once the dive is over there is nothing left to draw.
    if (dive >= 1 && scatter >= 1 && !dirty) return;
    dirty = false;
    const k = 1 - Math.exp(-dt * 5);
    eased.x += (aim.x - eased.x) * k; eased.y += (aim.y - eased.y) * k;
    uniforms.uHover.value += (hoverTo - uniforms.uHover.value) * k;
    const b = uniforms.uBuild.value, d = smooth(dive), fade = 1 - smooth((dive - 0.72) / 0.28);
    group.position.set(centre.x, centre.y, 0);
    group.rotation.y = eased.x * 0.15 * (1 - d) + (1 - smooth(b)) * -0.35 + Math.sin(time * 0.35) * 0.012;
    group.rotation.x = eased.y * 0.05 * (1 - d);
    uniforms.uScatter.value = scatter;
    uniforms.uScreens.value = smooth((b - 0.35) / 0.4) * (1 - scatter * 0.5);
    wall.update(b, time, fade, 1 - smooth(dive / 0.5), 0.034 * unit * dpr * (1 + d));
    // Over his right shoulder and into the main screen, until it fills the view.
    const g = layout.graph, arrive = g.z + Math.max(g.w / 2 / Math.tan((FOV * Math.PI) / 360) / camera.aspect, 0.9) * 0.62;
    const to = 1 - (1 - d) ** 1.25;
    camera.position.set(centre.x * to + Math.sin(d * Math.PI) * 0.34, (centre.y + g.y) * to + Math.sin(d * Math.PI) * 0.16, dist + (arrive - dist) * d);
    camera.lookAt(centre.x * to + Math.sin(d * Math.PI) * 0.1, (centre.y + g.y) * to, camera.position.z - 3);
    renderer.render(scene, camera);
  };

  const onMove = (ev: PointerEvent) => {
    if (ev.pointerType === "touch" || still) return;
    const stage = canvas.getBoundingClientRect();
    const x = ev.clientX - stage.left - width / 2, y = -(ev.clientY - stage.top - height / 2);
    aim.set(x / width, -y / height).multiplyScalar(2);
    uniforms.uPointer.value.set(x / unit, y / unit);
    hoverTo = 1;
  };
  const onLeave = () => { aim.set(0, 0); hoverTo = 0; };
  addEventListener("pointermove", onMove, { passive: true });
  document.documentElement.addEventListener("pointerleave", onLeave);
  const once = () => { if (still && !raf) raf = requestAnimationFrame((n) => { last = n; step(n); }); };
  const observer = new ResizeObserver(() => { resize(); once(); });
  observer.observe(canvas);
  observer.observe(frame);
  resize();
  raf = requestAnimationFrame((n) => { last = n; step(n); });

  return {
    setScroll(a, b) { if (!still && (a !== dive || b !== scatter)) { dive = a; scatter = b; dirty = true; } },
    locate(id, u, v) {
      spot.copy(wall.locate(id, u, v)).project(camera);
      return spot.z > 1 || !width ? null : { x: (spot.x * 0.5 + 0.5) * width, y: (0.5 - spot.y * 0.5) * height };
    },
    rebuild() { elapsed = 0; built = false; dirty = true; },
    setActive(on) {
      if (on === active || still) return;
      active = on;
      if (on) { last = performance.now(); dirty = true; raf = requestAnimationFrame(step); } else cancelAnimationFrame(raf);
    },
    dispose() {
      active = false;
      cancelAnimationFrame(raf);
      removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      observer.disconnect();
      wall.dispose();
      for (const d of [geometry, material, texture, renderer]) d.dispose();
    },
  };
}
