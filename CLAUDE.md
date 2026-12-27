# Govind Bhatter portfolio

One-page site for an AI and systems engineer. One bold idea: **cursors build everything**. Claude, Gemini, Codex and Govind (named cursors with real icons) plus 13 more, one per letter of GovindBhatter, assemble the hero, then travel the page building each section. 17 cursors, 17 colours (`crewColors`).

The hero is an engineer seen from behind, built from text characters, working on blue holographic screens (`components/hero/screens.ts`, content in `content/screens.ts`). The four named cursors work those screens in a loop. Scrolling flies the camera over his shoulder into the main screen. Keep proportions realistic: a big-headed, front-facing version was rejected as a cartoon.

The earlier "build floor" site is in git history at `a84d3b6`; its plan is `docs/PLAN.md` (historical).

## Stack (exact versions in package.json, never add `^`)
Next.js 16 App Router, TypeScript strict, Tailwind 4 (CSS-first in `app/globals.css`), framer-motion, Lenis, Remotion + @remotion/player, three (plain, no R3F), lucide-react, Vitest. Deploy: Vercel.

## Folders
- `content/` all copy and data, typed in `content/types.ts`. Components never hard-code copy. Every number comes from the resume (Cinefy: its public repo); do not invent any. Tell each project once, in Work.
- `components/{agents,hero,systems,work,experience,algorithms,skills,footer,nav,providers,ui}` one folder per section.
- `remotion/` the crew film. Animate only from `useCurrentFrame`.
- `lib/figure.ts` decodes `public/portrait/engineer.bin`; `scripts/bake-engineer.py` sculpts it as signed distance fields.
- `lib/pathfinding.ts` is the real BFS / A* behind the Algorithms demo.
- `components/nav/Navbar.tsx` is the page's scrollbar: a cursor carries a tag along the section names, and dragging it scrolls. Stops are in `content/nav.ts`, the scroll maths in `lib/track.ts`. The native scrollbar is hidden on purpose.
- `components/agents/AgentLayer.tsx` is the page-wide cursor layer. Mark a target with `data-build="heading|card|row"`; never animate that same element elsewhere.

## Design system
- Tone: each top-level section sets `data-tone="dark|light"`. Colours (`bg surface fg dim line accent`) resolve from it and the navbar reads it.
- Accent rose: `#ff6b86` on dark, `#bf1f45` on light. Bright crew colours come from `content/agents.ts`. Project cards stay white.
- Type: Source Serif 4 for display, Hanken Grotesk for text (free stand-ins for Anthropic's licensed faces), JetBrains Mono only for glyphs. Signature paths live in `components/ui/Signature.tsx`. Classes `display-xl/lg/md`, `lead`.
- `.glass` is for floating controls only, never content cards.
- No purple-blue gradients, ALL-CAPS eyebrows, arrows on buttons, numbered markers on non-sequences, identical card grids, or fade-up on every section.

## Conventions
- Real content is server-rendered in place. Motion decorates it, never gates it. Animate transform, opacity and clip-path only.
- Every animation has a `prefers-reduced-motion` end state.
- Do not set `scroll-padding` on `html`: it offsets native scroll timelines, so scroll-linked values start partway through.
- Lock page scroll with `useLenisLock` from `components/providers/SmoothScroll`.
- Accessibility: visible focus, 44px targets, 4.5:1 text contrast, keyboard paths.
- Ask Govind before adding any paid service or API key. Secrets are server-side only.
- Git: this drive reports "dubious ownership"; use `git -c safe.directory=<path>` per command.

## Commands
`npm run dev` · `npm run build` · `npm run typecheck` · `npm test`
