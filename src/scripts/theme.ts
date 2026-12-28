export type Theme = "light" | "dark";

// Base.astro reads the same key before first paint.
const KEY = "house-lights";

export function systemTheme(): Theme {
  return matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

export function storedTheme(): Theme | null {
  // Storage can throw when a browser blocks site data.
  try {
    const theme = localStorage.getItem(KEY);
    return theme === "light" || theme === "dark" ? theme : null;
  } catch {
    return null;
  }
}

/** Setting color-scheme also switches the dark variants built into the SVG logos. */
export function setTheme(theme: Theme): void {
  const followsSystem = theme === systemTheme();
  document.documentElement.style.colorScheme = followsSystem ? "" : theme;
  try {
    // Matching the system again hands control back to it.
    if (followsSystem) localStorage.removeItem(KEY);
    else localStorage.setItem(KEY, theme);
  } catch {
    // The switch still works for this page view.
  }
}
