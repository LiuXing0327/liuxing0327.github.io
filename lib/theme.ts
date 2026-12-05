export type ThemePreference = "light" | "dark" | "system";
export const themeStorageKey = "meteor-notes-theme";

// Run in the document head so the system theme applies before first paint.
export const themeInitScript = `(() => {
  try {
    localStorage.removeItem("${themeStorageKey}");
  } catch {}
  const dark = matchMedia("(prefers-color-scheme: dark)").matches;
  document.documentElement.dataset.theme = dark ? "dark" : "light";
  document.documentElement.dataset.themePreference = "system";
})();`;
