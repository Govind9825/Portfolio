"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useInView, useReducedMotion } from "framer-motion";
import { Button } from "@/components/ui/Button";
import { CURSOR_PATH } from "@/components/ui/AgentCursor";
import { algorithms } from "@/content/algorithms";
import { crewColors } from "@/content/agents";
import { scatterWalls, search, type Method, type Search } from "@/lib/pathfinding";

const copy = algorithms.demo;
type Board = { cols: number; rows: number; start: number; goal: number; walls: Uint8Array };

function deal(cols: number, rows: number, seed: number): Board {
  const start = Math.floor(rows / 2) * cols + 2, goal = Math.floor(rows / 2) * cols + cols - 3;
  return { cols, rows, start, goal, walls: scatterWalls(cols, rows, start, goal, seed) };
}

/** A real search, drawn as it runs. Each opened cell is a cursor pointing the way the search came. */
export function PathDemo() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const board = useRef<Board | null>(null);
  const found = useRef<Search | null>(null);
  const shown = useRef({ cells: 0, path: 0 });
  const frame = useRef(0);
  const seed = useRef(4);
  const [method, setMethod] = useState<Method>("bfs");
  const [stats, setStats] = useState<{ opened: number; steps: number } | null>(null);
  const reduced = useReducedMotion();
  const seen = useInView(canvas, { once: true, amount: 0.4 });

  const paint = useCallback(() => {
    const c = canvas.current, b = board.current;
    if (!c || !b) return;
    const x = c.getContext("2d")!, dpr = c.width / c.clientWidth, s = c.width / b.cols;
    const pointer = new Path2D(CURSOR_PATH);
    const mid = (cell: number) => [((cell % b.cols) + 0.5) * s, (Math.floor(cell / b.cols) + 0.5) * s] as const;
    x.clearRect(0, 0, c.width, c.height);
    x.fillStyle = "rgba(255,255,255,.17)";
    for (let i = 0; i < b.walls.length; i++) { const [px, py] = mid(i); x.beginPath(); x.arc(px, py, dpr, 0, 7); x.fill(); }
    x.fillStyle = "#3a3a40";
    b.walls.forEach((w, i) => { if (w) { const [px, py] = mid(i); x.beginPath(); x.roundRect(px - s * 0.46, py - s * 0.46, s * 0.92, s * 0.92, s * 0.24); x.fill(); } });
    const f = found.current;
    if (f) {
      const { cells, path } = shown.current;
      const done = path > 0;
      for (let i = 0; i < cells; i++) {
        const cell = f.order[i], back = f.from[cell];
        if (cell === b.start || cell === b.goal || back < 0) continue;
        const [px, py] = mid(cell), [bx, by] = mid(back), age = cells - i;
        const k = (s * (age < 14 && !done ? 1 : 0.76)) / 24;
        x.save();
        x.translate(px, py);
        x.rotate(Math.atan2(py - by, px - bx) + Math.PI * 0.75); // the pointer's tip faces up and left
        x.scale(k, k);
        x.translate(-11, -11);
        x.globalAlpha = done ? 0.5 : 1;
        x.fillStyle = crewColors[(Math.floor(i / 9) + 4) % crewColors.length];
        x.fill(pointer);
        x.restore();
      }
      if (path > 1) {
        x.beginPath();
        f.path.slice(0, path).forEach((cell, i) => { const [px, py] = mid(cell); if (i) x.lineTo(px, py); else x.moveTo(px, py); });
        x.strokeStyle = "#fff"; x.lineWidth = s * 0.24; x.lineJoin = x.lineCap = "round"; x.stroke();
      }
    }
    for (const [cell, color] of [[b.start, "#58ddb0"], [b.goal, "#ff4d7a"]] as const) {
      const [px, py] = mid(cell);
      x.beginPath(); x.arc(px, py, s * 0.44, 0, 7); x.fillStyle = color; x.fill();
      x.lineWidth = s * 0.1; x.strokeStyle = "#000"; x.stroke();
    }
  }, []);

  const run = useCallback((how: Method, instant = false) => {
    const b = board.current;
    if (!b) return;
    cancelAnimationFrame(frame.current);
    const f = (found.current = search(b, b.start, b.goal, how));
    const finish = () => { shown.current = { cells: f.order.length, path: f.path.length }; paint(); setStats({ opened: f.order.length, steps: Math.max(0, f.path.length - 1) }); };
    if (instant || reduced) return finish();
    setStats(null);
    shown.current = { cells: 0, path: 0 };
    const began = performance.now();
    const step = (now: number) => {
      const t = (now - began) / 1000, cells = Math.min(f.order.length, Math.floor(t * 170));
      const path = cells < f.order.length ? 0 : Math.floor((t - f.order.length / 170) * 70);
      shown.current = { cells, path: Math.min(path, f.path.length) };
      paint();
      if (cells < f.order.length || path < f.path.length) frame.current = requestAnimationFrame(step);
      else finish();
    };
    frame.current = requestAnimationFrame(step);
  }, [paint, reduced]);

  // Fewer, larger cells on a phone.
  useEffect(() => {
    const c = canvas.current!;
    const observer = new ResizeObserver(() => {
      const wide = c.clientWidth > 520, cols = wide ? 30 : 17, rows = wide ? 21 : 19;
      if (board.current?.cols !== cols) { board.current = deal(cols, rows, seed.current); found.current = null; }
      c.style.aspectRatio = `${cols} / ${rows}`;
      const dpr = Math.min(devicePixelRatio, 2);
      c.width = c.clientWidth * dpr;
      c.height = (c.width * rows) / cols;
      paint();
    });
    observer.observe(c);
    return () => { observer.disconnect(); cancelAnimationFrame(frame.current); };
  }, [paint]);

  useEffect(() => { if (seen) run("bfs"); }, [seen, run]);

  const drawing = useRef<{ value: 0 | 1; last: number } | null>(null);
  const cellAt = (e: React.PointerEvent) => {
    const b = board.current!, r = e.currentTarget.getBoundingClientRect();
    const cx = Math.floor(((e.clientX - r.left) / r.width) * b.cols), cy = Math.floor(((e.clientY - r.top) / r.height) * b.rows);
    return cx < 0 || cy < 0 || cx >= b.cols || cy >= b.rows ? -1 : cy * b.cols + cx;
  };
  const draw = (cell: number) => {
    const b = board.current!, d = drawing.current;
    if (!d || cell < 0 || cell === d.last || cell === b.start || cell === b.goal) return;
    d.last = cell;
    b.walls[cell] = d.value;
    run(method, true);
  };

  return (
    <div>
      <canvas
        ref={canvas} role="img" aria-label={copy.label}
        className="block aspect-[30/21] w-full cursor-crosshair touch-pan-y select-none max-sm:aspect-[17/19]"
        onPointerDown={(e) => { const cell = cellAt(e); if (cell < 0) return; e.currentTarget.setPointerCapture(e.pointerId); drawing.current = { value: board.current!.walls[cell] ? 0 : 1, last: -1 }; draw(cell); }}
        onPointerMove={(e) => { if (drawing.current) draw(cellAt(e)); }}
        onPointerUp={() => { drawing.current = null; }}
        onPointerCancel={() => { drawing.current = null; }}
      />
      <div className="mt-6 flex flex-wrap items-center gap-2.5">
        {(Object.keys(copy.methods) as Method[]).map((m) => (
          <Button key={m} variant={m === method ? "primary" : "glass"} aria-pressed={m === method} onClick={() => { setMethod(m); run(m); }}>{copy.methods[m].name}</Button>
        ))}
        <Button variant="glass" onClick={() => { const b = board.current!; board.current = deal(b.cols, b.rows, ++seed.current); run(method); }}>{copy.shuffle}</Button>
      </div>
      <p aria-live="polite" className="mt-4 min-h-[1.5em] text-dim tabular-nums">
        {stats ? (stats.steps ? `${stats.opened} ${copy.opened}, ${stats.steps} ${copy.steps}. ${copy.hint}` : copy.blocked) : `${copy.methods[method].name}, ${copy.methods[method].order}`}
      </p>
    </div>
  );
}
