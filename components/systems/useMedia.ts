import { useCallback, useSyncExternalStore } from "react";

/** Live media query. False on the server and during hydration, so markup always matches. */
export function useMedia(query: string) {
  const subscribe = useCallback((cb: () => void) => {
    const q = window.matchMedia(query);
    q.addEventListener("change", cb);
    return () => q.removeEventListener("change", cb);
  }, [query]);
  return useSyncExternalStore(subscribe, () => window.matchMedia(query).matches, () => false);
}

export const REDUCED = "(prefers-reduced-motion: reduce)";
