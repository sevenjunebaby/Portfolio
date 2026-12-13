import { useSyncExternalStore } from "react";

const FINE_POINTER = "(hover: hover) and (pointer: fine)";

const hasMatchMedia = () =>
  typeof window !== "undefined" && typeof window.matchMedia === "function";

const subscribe = (callback) => {
  if (!hasMatchMedia()) return () => {};
  const mq = window.matchMedia(FINE_POINTER);
  mq.addEventListener("change", callback);
  return () => mq.removeEventListener("change", callback);
};

const getSnapshot = () => hasMatchMedia() && window.matchMedia(FINE_POINTER).matches;

/** True on mouse/trackpad devices: pointer-driven effects are skipped on touch. */
export const useFinePointer = () => useSyncExternalStore(subscribe, getSnapshot, () => false);
