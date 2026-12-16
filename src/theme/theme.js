import { useSyncExternalStore } from "react";

// The initial theme is set by the inline script in public/index.html before
// first paint (saved choice, else the system preference), so there is no flash.
// This module keeps React in sync with <html data-theme> and persists changes.

const STORAGE_KEY = "theme";
const THEME_COLOR = { dark: "#0d0b0c", light: "#fbf8f9" };
const root = () => document.documentElement;
const listeners = new Set();

const read = () => (root().getAttribute("data-theme") === "light" ? "light" : "dark");

const savedTheme = () => {
  try {
    const value = localStorage.getItem(STORAGE_KEY);
    return value === "light" || value === "dark" ? value : null;
  } catch {
    return null;
  }
};

const apply = (theme) => {
  root().setAttribute("data-theme", theme);
  document.querySelectorAll('meta[name="theme-color"]').forEach((meta) => meta.setAttribute("content", THEME_COLOR[theme]));
  listeners.forEach((fn) => fn());
};

const prefersReducedMotion = () =>
  typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Switch theme with a short cross-fade of colours (none with reduced motion). */
export const setTheme = (theme) => {
  try {
    localStorage.setItem(STORAGE_KEY, theme);
  } catch {
    /* private mode: the choice simply isn't remembered */
  }
  if (prefersReducedMotion()) {
    apply(theme);
    return;
  }
  const el = root();
  el.classList.add("theme-anim");
  apply(theme);
  window.setTimeout(() => el.classList.remove("theme-anim"), 450);
};

// Follow the system setting live until the visitor makes an explicit choice.
if (typeof window !== "undefined" && typeof window.matchMedia === "function") {
  window.matchMedia("(prefers-color-scheme: light)").addEventListener("change", (e) => {
    if (!savedTheme()) apply(e.matches ? "light" : "dark");
  });
}

const subscribe = (fn) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};

export const useTheme = () => useSyncExternalStore(subscribe, read, () => "dark");
