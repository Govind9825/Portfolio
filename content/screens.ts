/** What is on the hero's holographic screens. Decorative, so it is hidden from screen readers, but still true. */
export const screens = {
  graph: {
    title: "Agent graph",
    nodes: [
      { id: "ask", label: "Question", x: 0.1, y: 0.55 },
      { id: "plan", label: "Plan", x: 0.3, y: 0.55 },
      { id: "crawl", label: "Retrieve", x: 0.52, y: 0.27 },
      { id: "extract", label: "Extract", x: 0.52, y: 0.55 },
      { id: "reason", label: "Reason", x: 0.52, y: 0.83 },
      { id: "check", label: "Validate", x: 0.74, y: 0.55 },
      { id: "answer", label: "Answer", x: 0.91, y: 0.55 },
    ],
    edges: [["ask", "plan"], ["plan", "crawl"], ["plan", "extract"], ["plan", "reason"], ["crawl", "check"], ["extract", "check"], ["reason", "check"], ["check", "answer"]],
  },
  code: {
    title: "trace.py",
    lines: [
      "def trace(graph, question):",
      "    queue = deque(entry(question))",
      "    seen, path = set(queue), {}",
      "    while queue:",
      "        node = queue.popleft()",
      "        if node.type == \"Paper\":",
      "            return evidence(path, node)",
      "        for edge in graph.out(node):",
      "            if edge.to not in seen:",
      "                seen.add(edge.to)",
      "                path[edge.to] = edge",
      "                queue.append(edge.to)",
    ],
  },
  latency: { title: "End-to-end latency", value: "1.2 s", note: "was 8 to 14 s", from: 14, to: 1.2 },
  icpc: { title: "ICPC Asia West", value: "Regionalist" },
  leetcode: { title: "LeetCode", value: "Knight" },
};
