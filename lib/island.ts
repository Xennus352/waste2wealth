export type IslandTone = "success" | "info" | "warning" | "error";

export type IslandPayload = {
  id?: string;
  title: string;
  message?: string;
  tone?: IslandTone;
  /** Milliseconds the expanded card stays open. */
  duration?: number;
  /** Optional short label shown in the collapsed pill, e.g. a page name. */
  label?: string;
};

export const ISLAND_EVENT = "w2w:island";

/**
 * Show a message in the floating Dynamic Island.
 * Safe to call from any client component, even before the island mounts.
 */
export function notifyIsland(payload: IslandPayload) {
  if (typeof window === "undefined") return;
  const detail: IslandPayload = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    tone: "info",
    duration: 4600,
    ...payload,
  };
  window.dispatchEvent(new CustomEvent<IslandPayload>(ISLAND_EVENT, { detail }));
}

export function subscribeIsland(handler: (payload: IslandPayload) => void) {
  if (typeof window === "undefined") return () => undefined;
  const listener = (event: Event) => handler((event as CustomEvent<IslandPayload>).detail);
  window.addEventListener(ISLAND_EVENT, listener);
  return () => window.removeEventListener(ISLAND_EVENT, listener);
}
