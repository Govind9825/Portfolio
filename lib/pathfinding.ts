export type Grid = { cols: number; rows: number; walls: Uint8Array };
export type Method = "bfs" | "astar";
/** `order` is every cell in the order it was opened, `from` the cell it was opened from (-1 for the start). */
export type Search = { order: number[]; from: Int32Array; path: number[] };

const STEPS = [[1, 0], [0, 1], [-1, 0], [0, -1]];

/** Shortest path on a grid of equal steps. Both methods are optimal; A* just opens fewer cells. */
export function search({ cols, rows, walls }: Grid, start: number, goal: number, method: Method): Search {
  const total = cols * rows, from = new Int32Array(total).fill(-2), cost = new Int32Array(total), order: number[] = [];
  const reach = (c: number) => Math.abs((c % cols) - (goal % cols)) + Math.abs(Math.floor(c / cols) - Math.floor(goal / cols));
  // Buckets by f = g + h. Steps cost 1, so f only grows and this is a priority queue in O(1). BFS uses h = 0.
  const buckets: number[][] = [];
  const push = (c: number) => { const f = cost[c] + (method === "astar" ? reach(c) : 0); (buckets[f] ??= []).push(c); };
  const closed = new Uint8Array(total);
  from[start] = -1;
  push(start);
  for (let f = 0; f < buckets.length; f++) {
    const bucket = buckets[f];
    if (!bucket) continue;
    for (let i = 0; i < bucket.length; ) {
      // A* takes the newest cell among equals, which heads straight for the goal.
      const cell = method === "astar" ? bucket.pop()! : bucket[i++];
      if (closed[cell]) continue;
      closed[cell] = 1;
      order.push(cell);
      if (cell === goal) {
        const path: number[] = [];
        for (let c = goal; c !== -1; c = from[c]) path.push(c);
        return { order, from, path: path.reverse() };
      }
      const x = cell % cols, y = Math.floor(cell / cols);
      for (const [dx, dy] of STEPS) {
        const nx = x + dx, ny = y + dy, next = ny * cols + nx;
        if (nx < 0 || ny < 0 || nx >= cols || ny >= rows || walls[next] || closed[next]) continue;
        if (from[next] !== -2 && cost[next] <= cost[cell] + 1) continue;
        from[next] = cell;
        cost[next] = cost[cell] + 1;
        push(next);
      }
    }
  }
  return { order, from, path: [] };
}

/** Scattered walls that always leave a way through. */
export function scatterWalls(cols: number, rows: number, start: number, goal: number, seed: number): Uint8Array {
  let r = seed * 7919 + 13;
  const rand = () => ((r = (r * 16807) % 2147483647) - 1) / 2147483646;
  const walls = new Uint8Array(cols * rows);
  for (let n = 0; n < (cols * rows) / 13; n++) {
    const x = Math.floor(rand() * cols), y = Math.floor(rand() * rows), across = rand() > 0.5, length = 2 + Math.floor(rand() * 5);
    const added: number[] = [];
    for (let k = 0; k < length; k++) {
      const cx = x + (across ? k : 0), cy = y + (across ? 0 : k), c = cy * cols + cx;
      if (cx < cols && cy < rows && c !== start && c !== goal && !walls[c]) { walls[c] = 1; added.push(c); }
    }
    if (!search({ cols, rows, walls }, start, goal, "astar").path.length) added.forEach((c) => { walls[c] = 0; });
  }
  return walls;
}
