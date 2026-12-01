export const THEME_STORAGE_KEY = "theme";
export const THEMES = ["system", "light", "dark"] as const;
export type Theme = (typeof THEMES)[number];

export const THEME_COLORS = {
  light: "#f9fafb",
  dark: "#0b0c10",
} as const;

const DARK_QUERY = "(prefers-color-scheme: dark)";

export function isTheme(value: unknown): value is Theme {
  return THEMES.includes(value as Theme);
}

export function applyTheme(theme: Theme) {
  const dark =
    theme === "dark" ||
    (theme === "system" && window.matchMedia(DARK_QUERY).matches);
  document.documentElement.classList.toggle("dark", dark);
}

export const themeScript = `(function(){var k=${JSON.stringify(
  THEME_STORAGE_KEY,
)},d=document.documentElement,m=window.matchMedia(${JSON.stringify(
  DARK_QUERY,
)});function a(){var t=null;try{t=localStorage.getItem(k)}catch(e){}d.classList.toggle("dark",t==="dark"||(t!=="light"&&m.matches))}a();m.addEventListener("change",a)})()`;
