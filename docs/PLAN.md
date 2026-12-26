# Portfolio rebuild — architecture proposal

Status: **proposal, waiting for OK**. Nothing built yet.

## 0. Skills installed (project scope, `.claude/skills/`)

| Skill | Source | Why |
|---|---|---|
| frontend-design | already in `~/.claude/skills` (Anthropic) | design guidance, read and applied below |
| gsap-core, gsap-timeline, gsap-scrolltrigger, gsap-react, gsap-performance | `greensock/gsap-skills` (official GreenSock, last commit 2026-04) | master timeline, `useGSAP`, ScrollTrigger cleanup |
| wq-performance, wq-core-web-vitals, wq-accessibility, wq-seo | `addyosmani/web-quality-skills` (last commit 2026-08) | Lighthouse 85+/95+ targets |

Skipped: R3F/three.js skills. None are from pmndrs or another first party; community ones are unvetted copies. Will use pmndrs docs directly.
Skipped `web-quality-audit` (ships a shell script; not needed).

## 1. Stack (exact versions pinned at install via `npm view <pkg> version`, no `^`)

- next 16 (App Router, TS strict), react 19
- tailwindcss 4 (CSS-first `@theme` tokens)
- three, @react-three/fiber 9, @react-three/drei 10, @react-three/postprocessing 3
- gsap 3 (+ @gsap/react), framer-motion 12 (`motion`), lenis
- @xyflow/react 12, zustand 5
- vitest + @testing-library for `agent-engine` tests
- Vercel deploy. Old JS site is replaced on a `rebuild` branch; resume PDF + photos kept from `/public`.

## 2. Design system (draft)

**Concept: "the build floor".** The page is a canvas agents work on. The faint grid from the intro never leaves: it is the real layout grid, sections snap to it. Boldness spent in one place: the agent build moment + 3D hero. Everything else quiet.

Color (navy night, not black; amber like control-room signal lamps):

| Token | Hex | Use |
|---|---|---|
| `field` | `#0A1020` | page bg |
| `panel` | `#111a2f` | raised surfaces |
| `rule` | `#1f2c48` | grid lines, borders |
| `ink` | `#e7ebf3` | text |
| `ink-dim` | `#8b97b1` | secondary text |
| `signal` | `#ffb547` | the one accent: CTAs, focus ring, active nodes |

Agents: Layout `#5cc8ff`, Design `#ff6fa8`, Content `#b49cff`, 3D `#3ddbb0`.
Workflow themes shift `signal` + 3D palette only (e.g. AI/ML → teal, frontend → cyan, 3D → pink); base stays.

Type:
- Display: **Big Shoulders Display** (condensed, signage-like; headings set large and tight)
- Body: **IBM Plex Sans**
- Mono: **IBM Plex Mono** (agent log, cursor tags, node labels only)
- Scale (1.25 ratio, 18px base): 14 / 18 / 22 / 28 / 35 / 44 / 56 / 88 / 128. Body 65ch max.

Layout: left-aligned, 12-col grid, 24px gutters, wide margins.

```
┌─────────────────────────────────────────────┐
│ GB                          Rebuild  Resume │
│                                             │
│ Govind Bhatter         ·  ·──·   3D graph   │
│ builds AI agents         ╲ ╱  ╲  (cols 6-12)│
│ that ship.               ·──·──·            │
│ [Tailor this site]                          │
│┌agent log ───────┐                          │
││Design: type…    │                          │
│└─────────────────┘                          │
├─ About ─────── Projects (grid, ranked) ─────┤
```

Principles: grid is structure, not decoration · motion only for the build and for visitor actions · cards differ by importance (featured project spans 2 cols), not one card kit.

## 3. File tree

```
app/
  layout.tsx            fonts, metadata, OG
  page.tsx              reads content, renders <PageShell>
  opengraph-image.tsx   generated OG image
  api/agents/route.ts   free text → workflow (flagged)
components/
  agents/   AgentCursor, AgentLayer, AgentLog, BuildController, build-script.ts
  workflow/ WorkflowCanvas, nodes/{GoalNode,FilterNode,OutputNode}, PresetBar,
            MobileStepPicker, WorkflowLauncher, AskAgents
  three/    HeroScene (lazy), NodeGraph, scene-states.ts, StaticFallback
  sections/ Hero, About, Projects, ProjectCard (tilt), Skills, Experience, Contact
  ui/       Button, Section, SkipButton, FocusRing utils
content/    profile.ts, projects.ts, skills.ts, experience.ts, types.ts
lib/
  agent-engine.ts        pure (workflow, content) => PageConfig
  agent-engine.test.ts
  workflow-hash.ts       encode/decode URL hash
  keyword-matcher.ts     free text fallback
  store.ts               zustand: buildState, pageConfig, workflow
  motion.ts              reduced-motion, device tier
CLAUDE.md
```

## 4. Agent build script (declarative, one GSAP master timeline)

```ts
type Step = {
  agent: 'layout' | 'design' | 'content' | 'three';
  action: 'move' | 'drag' | 'type' | 'pick' | 'drop' | 'log';
  target: string;        // data-build-id on a real element
  at: number;            // seconds on master timeline (parallel agents)
  duration: number;
  payload?: string;      // text to type, token to apply, log line
};

export const buildScript: Step[] = [
  { agent: 'layout',  action: 'log',  target: '-',          at: 0.0, duration: 0,   payload: 'Laying out 12-col grid' },
  { agent: 'layout',  action: 'drag', target: 'hero',       at: 0.2, duration: 0.9 },
  { agent: 'design',  action: 'pick', target: 'signal',     at: 0.4, duration: 0.7, payload: '#ffb547' },
  { agent: 'content', action: 'type', target: 'hero-title', at: 1.0, duration: 1.1, payload: 'Govind Bhatter' },
  { agent: 'three',   action: 'drop', target: 'hero-scene', at: 1.3, duration: 0.8 },
  { agent: 'layout',  action: 'drag', target: 'projects',   at: 1.6, duration: 0.8 },
  { agent: 'design',  action: 'pick', target: 'type-scale', at: 2.0, duration: 0.6, payload: 'Applying type scale' },
  { agent: 'content', action: 'type', target: 'about-title',at: 2.4, duration: 0.7 },
  { agent: 'layout',  action: 'drag', target: 'skills',     at: 2.8, duration: 0.7 },
  { agent: 'layout',  action: 'drag', target: 'experience', at: 3.4, duration: 0.7 },
  { agent: 'content', action: 'type', target: 'contact-title', at: 4.0, duration: 0.6 },
  { agent: 'design',  action: 'log',  target: '-',          at: 4.8, duration: 0,   payload: 'Contrast checks pass' },
  // all agents exit by 5.6s
];
```

How it avoids layout shift: real sections render in final position from first paint (SSR, SEO-safe). The build only animates `transform`/`opacity`/`clip-path` on them — ghost boxes fly in, then cross-fade into the real block. Nothing changes size.

Rules: plays once (`localStorage.gb_built=1`), Skip jumps timeline to end, Rebuild replays, reduced-motion = 300ms fade. Mobile: only Layout + Content cursors, shorter script.

## 5. Workflow → page config (pure)

```ts
type WorkflowState = { goals: GoalId[]; filters: { stack?: string[]; type?: ProjectType[] } };
type PageConfig = {
  sectionOrder: SectionId[];
  projects: { id: string; score: number }[];   // filtered + ranked
  hero: { headline: string; sub: string };
  theme: ThemeId;
  scene: SceneState;          // 'network' | 'grid' | 'orbit' | 'calm'
  density: 'full' | 'brief';  // "2-minute version"
};
```

Presets: Frontend hire · AI/ML deep dive · 2-minute version · 3D & design.
Hash: `#wf=ai,brief;stack=python` (short, readable, shareable).
Run: nodes light in order (edges animate) → agents reappear → page morphs via Framer `layout` / `layoutId`.

## 6. 3D

Instanced node spheres + line segments, emissive, subtle Bloom. Mouse = parallax tilt, scroll = slow orbit + fade. States lerp node positions between layouts. `dynamic(() => import(...), { ssr:false })`, DPR `[1, 1.5]`, `PerformanceMonitor` drops bloom then node count, static CSS gradient when no WebGL / `deviceMemory < 4` / reduced data.

## 7. Questions before build

1. Contact: old site used **EmailJS** (keys already in `.env.local`). Keep it, or plain `mailto:` + links (no service)?
2. LLM "Tell the agents" route: needs an API key (Anthropic, paid). Build it flag-off with keyword fallback only, and add key later?
3. Old site: replace fully on a `rebuild` branch? (keep resume PDF + photos)
4. Git says repo has "dubious ownership" (drive moved from other PC). OK to run `git config --global --add safe.directory` for this folder?
