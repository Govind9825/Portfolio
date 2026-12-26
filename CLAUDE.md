# Govind Bhatter portfolio

One-page site for an AI and systems engineer. One bold idea: **cursors build everything**. Claude, Gemini, Codex and Govind (named cursors with real icons) plus 13 more, one per letter of GovindBhatter, assemble the hero, then travel the page building each section. 17 cursors, 17 colours (`crewColors`).

The hero is a 3D character (round glasses with code in the lenses, earbuds, hoodie) made of text characters, not a photo.

The earlier "build floor" site is in git history at `a84d3b6`; its plan is `docs/PLAN.md` (historical).

## Stack (exact versions in package.json, never add `^`)
Next.js 16 App Router, TypeScript strict, Tailwind 4 (CSS-first in `app/globals.css`), framer-motion, Lenis, Remotion + @remotion/player, three (plain, no R3F), lucide-react, Vitest. Deploy: Vercel.

## Folders
- `content/` all copy and data, typed in `content/types.ts`. Components never hard-code copy. Every number comes from the resume; do not invent any.
- `components/{agents,hero,systems,work,experience,skills,footer,nav,providers,ui}` one folder per section.
- `remotion/` the three films. Animate only from `useCurrentFrame`.
- `lib/avatar.ts` decodes `public/portrait/avatar.bin`; `scripts/bake-avatar.py` sculpts it as a signed distance field.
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
