"use client";

import { create } from "zustand";
import type { SceneState, ThemeId } from "./page-config";

type SiteState = {
  scene: SceneState;
  theme: ThemeId;
  setScene: (s: SceneState) => void;
  setTheme: (t: ThemeId) => void;
};

export const useSite = create<SiteState>((set) => ({
  scene: "network",
  theme: "default",
  setScene: (scene) => set({ scene }),
  setTheme: (theme) => set({ theme }),
}));

// Dev handle for poking state from the console.
if (process.env.NODE_ENV !== "production" && typeof window !== "undefined") {
  (window as unknown as { __site: typeof useSite }).__site = useSite;
}
