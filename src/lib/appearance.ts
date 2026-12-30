// In the order the appearance menu shows them: the default first. Colors are in the order
// of the scenes they belong to, and textures go from realistic to abstract.
export const themes = ["system", "light", "dark"] as const
export const colors = ["mono", "spice", "sea"] as const
export const textures = ["grain", "film", "dither", "ascii"] as const
export const styles = ["galaxy", "dune", "ocean"] as const

export type Theme = (typeof themes)[number]
export type Color = (typeof colors)[number]
export type Texture = (typeof textures)[number]
export type Style = (typeof styles)[number]

// Mode and color cover the whole site. Texture and style only draw the Home hero.
export type Appearance = {
  theme: Theme
  color: Color
  texture: Texture
  style: Style
}

export const STORAGE_KEYS = {
  theme: "website-theme",
  color: "website-color",
  texture: "website-texture",
  style: "website-style",
} as const

// What a first-time visitor sees.
export const defaults: Appearance = {
  theme: "system",
  color: "mono",
  texture: "grain",
  style: "galaxy",
}

// The color a scene brings along. The visitor can still pick another one after that.
export const sceneColors: Record<Style, Color> = {
  dune: "spice",
  galaxy: "mono",
  ocean: "sea",
}

const DARK_SYSTEM = "(prefers-color-scheme: dark)"

// Only call this in the browser.
export const isDark = (theme: Theme) =>
  theme === "dark" || (theme === "system" && window.matchMedia(DARK_SYSTEM).matches)

// Runs in <head>, so the page shows at once and in the visitor's colors. It cannot import
// anything. The theme provider does the same again when React has loaded.
export const appearanceScript = `(() => {
  let theme, color;
  try {
    theme = localStorage.getItem("${STORAGE_KEYS.theme}");
    color = localStorage.getItem("${STORAGE_KEYS.color}");
  } catch {}
  const dark = theme === "dark" || (theme !== "light" && matchMedia("${DARK_SYSTEM}").matches);
  const root = document.documentElement;
  root.classList.add(dark ? "dark" : "light");
  root.dataset.color = ${JSON.stringify(colors)}.includes(color) ? color : "${defaults.color}";
})()`
