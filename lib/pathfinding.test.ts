import { describe, expect, it } from "vitest";
import { scatterWalls, search } from "./pathfinding";

const cols = 28, rows = 16, start = 7 * cols + 2, goal = 8 * cols + 25;

describe("search", () => {
  it("finds equally short paths with both methods, and A* never opens more cells", () => {
    for (let seed = 1; seed <= 40; seed++) {
      const grid = { cols, rows, walls: scatterWalls(cols, rows, start, goal, seed) };
      const bfs = search(grid, start, goal, "bfs"), astar = search(grid, start, goal, "astar");
      expect(bfs.path.length).toBeGreaterThan(0);
      expect(astar.path.length).toBe(bfs.path.length);
      expect(astar.order.length).toBeLessThanOrEqual(bfs.order.length);
      bfs.path.forEach((c, i) => {
        expect(grid.walls[c]).toBe(0);
        if (i) expect(Math.abs((c % cols) - (bfs.path[i - 1] % cols)) + Math.abs(Math.floor(c / cols) - Math.floor(bfs.path[i - 1] / cols))).toBe(1);
      });
    }
  });
  it("reports no path when the goal is walled in", () => {
    const walls = new Uint8Array(25);
    [7, 11, 13, 17].forEach((c) => { walls[c] = 1; });
    expect(search({ cols: 5, rows: 5, walls }, 0, 12, "bfs").path).toEqual([]);
  });
});
