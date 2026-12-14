// Keep this self-contained: the root layout also runs it as an inline script
// before the browser paints, without waiting for React to hydrate.
export function initializeTheme() {
  let theme: string | null = null;
  try {
    theme = window.localStorage.getItem("theme");
  } catch {}

  if (theme !== "light" && theme !== "dark") {
    try {
      theme = window.matchMedia("(prefers-color-scheme: light)").matches
        ? "light"
        : "dark";
    } catch {
      theme = "dark";
    }
  }

  const root = document.documentElement;
  if (root.dataset.theme !== theme) root.dataset.theme = theme;
}
