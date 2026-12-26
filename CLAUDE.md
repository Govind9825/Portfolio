# Govind Bhatter portfolio

Personal site that behaves like a live agentic system: named agent cursors build the page on first load, and a workflow builder lets visitors rebuild it for their goal. Full proposal: `docs/PLAN.md`.

## Stack (versions pinned exactly in package.json — never add `^`)
Next.js 16 App Router + TypeScript strict · Tailwind 4 (CSS-first `@theme` in `app/globals.css`) · React Three Fiber 9 + drei + postprocessing · GSAP 3 + @gsap/react (`useGSAP`) · Framer Motion · Lenis · @xyflow/react · Zustand · Vitest. Deploy: Vercel.

## Folders
- `content/` — all copy and data, typed in `content/types.ts`. Components never hard-code copy.
- `lib/` — pure logic. `agent-engine.ts` is `(workflow, content) => PageConfig`, unit tested. `page-config.ts` holds `PageConfig` + defaults.
- `components/sections/` — page sections. Render from props only. `PageSections` renders in `config.sectionOrder`.
- `components/agents/` — cursors, agent log, build timeline + `build-script.ts`.
- `components/workflow/` — React Flow canvas, nodes, presets, mobile step picker.
- `components/three/` — R3F scene, always lazy (`next/dynamic`, `ssr:false`), with static fallback.
- `components/ui/` — small primitives (Button, Section).

## Design system
Concept: "the build floor". The faint grid (`.build-grid`) is the real layout grid and never goes away. Boldness lives in the agent build + 3D hero; everything else is quiet.

Color tokens (Tailwind names): `field #0a1020` bg · `panel #111a2f` surface · `panel-2 #16213a` · `rule #1f2c48` lines · `ink #e7ebf3` text · `ink-dim #8b97b1` secondary · `signal` = the one accent (default amber `#ffb547`; text on it uses `signal-ink`).
Themes change only `--signal` via `html[data-theme=ai|frontend|design]`. Base palette never changes.
Agents: layout `#5cc8ff` · design `#ff6fa8` · content `#b49cff` · three `#3ddbb0` (`agent-*` tokens).

Type: display = Big Shoulders (`.display` class, tight leading) for headings only · body = IBM Plex Sans · mono = IBM Plex Mono, **only** for agent log, cursor tags, workflow node labels.
Scale 1.25 on 18px: `text-xs 14 / sm 16 / base 18 / lg 22 / xl 28 / 2xl 35 / 3xl 44 / 4xl 56 / 5xl 88 / 6xl 128`.

Layout: left-aligned, 12-col grid, max width 1280, side padding 20px mobile / 40px desktop, sections `py-24 md:py-32`. Body text ≤ 65ch.

Don'ts (from frontend-design skill): no ALL-CAPS eyebrow labels, no accenting one word in a headline, no `→` on buttons, no numbered 01/02 markers unless real sequence, no one-card-kit (size cards by importance), no fade-up on every section. Motion only for the build sequence and for visitor actions.

## Conventions
- Every animatable block gets `data-build-id="<id>"`; the build script targets those. Animate only transform/opacity/clip-path → zero layout shift.
- Real content is SSR'd in final position. Animations decorate it, never gate it.
- Respect `prefers-reduced-motion` (show final state + short fade) everywhere.
- Accessibility: visible focus (`:focus-visible` uses signal), ARIA labels on custom controls, keyboard paths for canvas/workflow.
- Ask Govind before adding any paid service or API key. Secrets server-side only (no `NEXT_PUBLIC_` for keys).
- Git: repo has "dubious ownership" on this drive; use `git -c safe.directory=<path>` per command.

## Commands
`npm run dev` · `npm run build` · `npm run typecheck` · `npm test`
