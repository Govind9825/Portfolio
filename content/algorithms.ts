/** Ratings come from the resume. */
export const algorithms = {
  heading: "Raised on algorithms.",
  intro: "Competitive programming in C++ is where I learned to look for the better complexity before the bigger machine.",
  results: [
    { place: "ICPC 2025", title: "Asia West Regionalist", detail: "All India rank 314, top 0.5%" },
    { place: "LeetCode", title: "Knight", detail: "Top 5% of the platform" },
    { place: "CodeChef", title: "3-star", detail: "Rated in contests" },
  ],
  demo: {
    label: "Shortest path on a grid. Drag across the grid to draw or clear walls.",
    hint: "Drag to draw walls.",
    methods: { bfs: { name: "Breadth-first", order: "O(V + E)" }, astar: { name: "A*", order: "guided by distance" } },
    shuffle: "New walls",
    opened: "cells opened",
    steps: "steps to the goal",
    blocked: "No way through. Clear a wall.",
  },
};
