import {
  BufferAttribute, BufferGeometry, CanvasTexture, CatmullRomCurve3, CircleGeometry, Color, CustomBlending, DirectionalLight,
  Group, HemisphereLight, LinearFilter, LinearMipmapLinearFilter, Mesh, MeshBasicMaterial, MeshPhongMaterial, OneFactor,
  OneMinusSrcAlphaFactor, PerspectiveCamera, Points, RepeatWrapping, Scene, ShaderMaterial, SRGBColorSpace, TorusGeometry,
  TubeGeometry, Vector2, Vector3, WebGLRenderer,
} from "three";
import { agents } from "@/content/agents";
import { CURSOR_PATH } from "@/components/ui/AgentCursor";
import { decodeAvatar } from "@/lib/avatar";

/** Seconds from first arrow to finished character. */
export const BUILD_SECONDS = 3.6;
const RAMP = ".:-=+*xo#%8@";
const CODE = "{}<>/=01;";
const GLYPHS = RAMP + CODE;
const COLS = 5;
const TILE = 128;
const FOV = 26;

const vertex = /* glsl */ `
attribute vec4 aSeed;
attribute float aLook; // 0 skin, 1 hair, 2 hoodie, 3 white detail, 4 accent
uniform float uBuild, uScatter, uCell, uPx, uDist, uHalfW, uHalfH, uHover;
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
  float delay = aSeed.x * 0.34 + (position.y * 0.5 + 0.5) * 0.22; // from the hoodie up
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

  // Light the figure: warm key from upper left, rose and clay rims.
  float key = max(dot(n, normalize(vec3(-0.45, 0.62, 0.66))), 0.0);
  float fill = max(dot(n, normalize(vec3(0.7, 0.1, 0.5))), 0.0);
  float rim = pow(1.0 - max(n.z, 0.0), 2.6);
  float gloss = pow(max(dot(n, normalize(vec3(-0.22, 0.42, 0.88))), 0.0), 26.0);
  float albedo = aLook < 0.5 ? 0.92 : aLook < 1.5 ? 0.27 : aLook < 2.5 ? 0.78 : 1.1;
  float tone = albedo * (0.10 + 0.86 * key + 0.20 * fill);
  if (aLook > 0.5 && aLook < 1.5) tone += gloss * 0.42 + pow(key, 6.0) * 0.12;
  vec3 ink = aLook < 0.5 ? vec3(1.0, 0.80, 0.62) : aLook < 1.5 ? vec3(0.66, 0.74, 1.0) : aLook < 2.5 ? mix(vec3(1.0, 0.30, 0.48), vec3(1.0, 0.58, 0.16), clamp(position.x * 0.7 + 0.5, 0.0, 1.0)) : vec3(1.0);
  vec3 rimInk = n.x > 0.0 ? vec3(0.0, 0.88, 0.72) : uAgents[1];
  float rimAmt = rim * (aLook < 0.5 ? 0.45 : 0.75) * smoothstep(-0.2, 0.5, abs(n.x));
  tone = clamp(tone + rimAmt, 0.0, 1.0);
  ink = mix(ink, rimInk, clamp(rimAmt * 1.5, 0.0, 0.85));
  if (aLook > 3.5) { ink = vec3(1.0); tone = max(tone, 0.85); }

  float isArrow = step(0.5, arrow);
  float big = step(0.78, aSeed.z);
  float cell = uCell * (aLook > 1.5 && aLook < 2.5 ? 1.42 : aLook > 2.5 && aLook < 3.5 ? 0.8 : 1.0);
  float size = mix(cell, uCell * (big > 0.5 ? 3.0 : 1.35), isArrow);
  gl_PointSize = max(size * uPx * uDist / -mv.z, 1.0);

  vec2 dn = normalize(dir + vec2(1e-5, 0.0));
  vRot = mix(vec2(0.0, 1.0), dn, isArrow);
  float code = ${RAMP.length}.0 + floor(aSeed.w * ${CODE.length - 0.01});
  float g = min(floor(pow(tone, 0.8) * ${RAMP.length}.0), ${RAMP.length - 1}.0);
  if (aLook > 1.5 && aLook < 2.5 && tone > 0.12) g = code;
  vGlyph = mix(g, ${GLYPHS.length}.0, isArrow);
  vTone = tone;
  float facing = smoothstep(0.0, 0.14, n.z);
  vSolid = (1.0 - isArrow) * step(0.02, facing);
  float base = smoothstep(-1.0, -0.66, position.y);
  float gone = 1.0 - smoothstep(0.72, 1.0, s);
  vAlpha = mix(facing * base, (big > 0.5 ? 0.96 : 0.55), isArrow) * gone * smoothstep(0.0, 0.04, t);
  vec3 tint = mix(uAgents[k], vec3(0.96), smoothstep(0.55, 0.95, e));
  vec3 flying = s > 0.01 ? mix(vec3(0.96), uAgents[k], step(0.45, aSeed.w)) : (push > 0.15 ? uAgents[k] : tint);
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
    float lit = ink * (0.25 + 0.95 * vTone) + 0.44 * vTone;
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

/** Lines of code, reflected in the lenses. */
function codeTexture() {
  const c = document.createElement("canvas");
  c.width = 256; c.height = 512;
  const x = c.getContext("2d")!;
  x.fillStyle = "#07080a";
  x.fillRect(0, 0, 256, 512);
  let r = 11;
  const rand = () => ((r = (r * 48271) % 2147483647) / 2147483647);
  let indent = 0;
  for (let y = 10; y < 512; y += 23) {
    indent = Math.max(0, Math.min(3, indent + Math.round(rand() * 2.4 - 1.2)));
    let at = 44 + indent * 20;
    for (let n = 0; n < 1 + rand() * 3; n++) {
      const w = 18 + rand() * 54;
      x.fillStyle = agents[Math.floor(rand() * 4)].color;
      x.globalAlpha = 0.95;
      x.beginPath();
      x.roundRect(at, y, Math.min(w, 226 - at), 9, 4.5);
      x.fill();
      at += w + 11;
      if (at > 205) break;
    }
  }
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  t.wrapT = RepeatWrapping;
  t.repeat.set(1, 0.5);
  return t;
}

/** Round metal frames as real geometry. */
function buildGlasses() {
  const g = new Group();
  const metal = new MeshPhongMaterial({ color: 0xf2eee6, specular: 0xffffff, shininess: 90, transparent: true });
  const screen = codeTexture();
  const lens = new MeshBasicMaterial({ map: screen, transparent: true, opacity: 0.94, depthWrite: true });
  const y = 0.3, z = 0.4;
  for (const s of [-1, 1]) {
    const eye = new Group();
    eye.position.set(s * 0.143, y, z);
    eye.rotation.y = s * 0.16;
    eye.add(new Mesh(new TorusGeometry(0.116, 0.0098, 16, 72), metal), new Mesh(new CircleGeometry(0.115, 48), lens));
    const hinge = new Vector3(s * 0.258, y + 0.03, z - 0.02);
    const temple = new CatmullRomCurve3([hinge, new Vector3(s * 0.335, y + 0.03, z - 0.13), new Vector3(s * 0.372, y + 0.015, 0.1), new Vector3(s * 0.372, y - 0.01, -0.06), new Vector3(s * 0.35, y - 0.09, -0.12)]);
    g.add(eye, new Mesh(new TubeGeometry(temple, 40, 0.0085, 8), metal));
  }
  const bridge = new CatmullRomCurve3([new Vector3(-0.034, y + 0.03, z + 0.018), new Vector3(0, y + 0.052, z + 0.034), new Vector3(0.034, y + 0.03, z + 0.018)]);
  g.add(new Mesh(new TubeGeometry(bridge, 20, 0.0085, 8), metal));
  return { group: g, metal, lens, screen };
}

export type Swarm = {
  setScroll(turn: number, scatter: number): void;
  rebuild(): void;
  setActive(on: boolean): void;
  dispose(): void;
};

/** Draws the character. `frame` is the element whose box it should fill, so CSS owns the layout. */
export async function createSwarm(canvas: HTMLCanvasElement, frame: HTMLElement, onBuilt: () => void, still = false): Promise<Swarm> {
  const [buffer] = await Promise.all([
    fetch("/portrait/avatar.bin").then((r) => {
      if (!r.ok) throw new Error(`avatar.bin: ${r.status}`);
      return r.arrayBuffer();
    }),
    document.fonts.ready,
  ]);
  const data = decodeAvatar(buffer);
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "high-performance" });
  renderer.setClearColor(0x000000, 0);
  const scene = new Scene();
  const camera = new PerspectiveCamera(FOV, 1, 0.1, 60);
  const group = new Group();
  const sun = new DirectionalLight(0xffffff, 2.6);
  sun.position.set(-2, 3, 4);
  scene.add(group, new HemisphereLight(0xffffff, 0x3a2a2a, 1.5), sun);

  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(data.position, 3));
  geometry.setAttribute("normal", new BufferAttribute(data.normal, 3));
  geometry.setAttribute("aLook", new BufferAttribute(data.look, 1));
  geometry.setAttribute("aSeed", new BufferAttribute(data.seed, 4));
  const texture = atlas();
  const uniforms = {
    uBuild: { value: still ? 1 : 0 }, uScatter: { value: 0 }, uHover: { value: 0 }, uCell: { value: 0.0205 }, uPx: { value: 1 },
    uDist: { value: 1 }, uHalfW: { value: 1 }, uHalfH: { value: 1 }, uPointer: { value: new Vector2(9, 9) },
    uAgents: { value: agents.map((a) => new Color().setStyle(a.color, "srgb-linear")) }, uAtlas: { value: texture },
  };
  const material = new ShaderMaterial({
    uniforms, vertexShader: vertex, fragmentShader: fragment, transparent: true, depthTest: true, depthWrite: true,
    blending: CustomBlending, blendSrc: OneFactor, blendDst: OneMinusSrcAlphaFactor,
  });
  const points = new Points(geometry, material);
  points.frustumCulled = false;
  const glasses = buildGlasses();
  glasses.group.renderOrder = 2;
  group.add(points, glasses.group);

  let width = 1, height = 1, unit = 1, dirty = true;
  const centre = new Vector2();
  const resize = () => {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    if (!width || !height) return;
    const box = frame.getBoundingClientRect(), stage = canvas.getBoundingClientRect();
    unit = box.height / 2;
    const dpr = Math.min(Math.max(devicePixelRatio, 1.5), 2);
    renderer.setPixelRatio(dpr);
    renderer.setSize(width, height, false);
    const visible = height / unit;
    const dist = visible / 2 / Math.tan((FOV * Math.PI) / 360);
    camera.aspect = width / height;
    camera.position.z = dist;
    camera.updateProjectionMatrix();
    centre.set((box.left - stage.left + box.width / 2 - width / 2) / unit, -(box.top - stage.top + box.height / 2 - height / 2) / unit);
    uniforms.uPx.value = unit * dpr;
    uniforms.uDist.value = dist;
    uniforms.uHalfW.value = width / unit / 2;
    uniforms.uHalfH.value = visible / 2;
    dirty = true;
  };

  let active = true, built = false, raf = 0, last = 0, elapsed = still ? 99 : 0, typing = 0;
  let turn = 0, scatter = 0, hoverTo = 0;
  const aim = new Vector2(), eased = new Vector2();
  const smooth = (v: number) => { const x = Math.min(1, Math.max(0, v)); return x * x * (3 - 2 * x); };
  const step = (now: number) => {
    raf = active ? requestAnimationFrame(step) : 0;
    const dt = Math.min((now - last) / 1000, 0.2);
    last = now;
    if (!built) {
      elapsed += dt;
      uniforms.uBuild.value = Math.min(elapsed / BUILD_SECONDS, 1);
      dirty = true;
      if (elapsed >= BUILD_SECONDS) { built = true; typing = still ? 0 : 4.5; onBuilt(); }
    }
    const k = 1 - Math.exp(-dt * 6);
    const dx = aim.x - eased.x, dy = aim.y - eased.y, dh = hoverTo - uniforms.uHover.value;
    if (Math.abs(dx) + Math.abs(dy) + Math.abs(dh) > 0.0008) {
      eased.x += dx * k; eased.y += dy * k; uniforms.uHover.value += dh * k;
      typing = Math.max(typing, 0.5);
      dirty = true;
    }
    if (typing > 0) { typing -= dt; glasses.screen.offset.y -= dt * 0.055; dirty = true; }
    if (!dirty) return;
    dirty = false;
    const b = uniforms.uBuild.value;
    group.rotation.y = 0.2 + eased.x * 0.6 + turn * Math.PI * 2 + (1 - smooth(b)) * -0.7;
    group.rotation.x = 0.03 + eased.y * 0.22;
    group.position.set(centre.x, centre.y, turn * 0.3);
    uniforms.uScatter.value = scatter;
    // The glasses are the finishing touch: last on, and they lift away before the figure breaks up.
    const on = smooth((b - 0.74) / 0.26), off = smooth(scatter / 0.22), show = on * (1 - off);
    glasses.group.visible = show > 0.01;
    glasses.group.position.set(0, (1 - on) * 0.5 + off * 0.35, (1 - on) * 1.1 + off * 0.8);
    glasses.group.rotation.x = (1 - on) * -0.7 - off * 0.5;
    glasses.metal.opacity = show;
    glasses.lens.opacity = show * 0.95;
    renderer.render(scene, camera);
  };

  const onMove = (ev: PointerEvent) => {
    if (ev.pointerType === "touch" || still) return;
    const stage = canvas.getBoundingClientRect();
    const x = ev.clientX - stage.left - width / 2, y = -(ev.clientY - stage.top - height / 2);
    aim.set(x / width, -y / height).multiplyScalar(1.6);
    uniforms.uPointer.value.set(x / unit, y / unit);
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
    setScroll(a, b) { if (!still && (a !== turn || b !== scatter)) { turn = a; scatter = b; typing = Math.max(typing, 0.3); dirty = true; } },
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
      glasses.group.traverse((o) => { if (o instanceof Mesh) o.geometry.dispose(); });
      for (const d of [geometry, material, texture, glasses.metal, glasses.lens, glasses.screen, renderer]) d.dispose();
    },
  };
}
