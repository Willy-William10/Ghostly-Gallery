const paletteRows = [["ghostlight", "Ghostlight", "#101823", "#192535", "#233348", "#eef5ff", "#a6b8cc", "#83b7ff", "dark"], ["obsidian", "Obsidian", "#0b0d12", "#161a22", "#232a35", "#f1f3f7", "#a1a9b8", "#a6b9d5", "dark"], ["glacier", "Glacier", "#101e26", "#192e38", "#25434e", "#e5f9ff", "#a1c4cf", "#64d7dc", "dark"], ["violet-hour", "Violet Hour", "#191427", "#282039", "#39304e", "#f6efff", "#c0afd5", "#c29bff", "dark"], ["rosewater", "Rosewater", "#251820", "#38232e", "#503442", "#fff0f3", "#d4aebd", "#ff9dbb", "dark"], ["porcelain", "Porcelain", "#f5f6fa", "#ffffff", "#e8ebf3", "#202a3b", "#526078", "#4169c1", "light"], ["sandstone", "Sandstone", "#f6f0e5", "#fffaf1", "#e9decd", "#382d21", "#6c5c4a", "#936121", "light"]];
function rgb(hex) { const value = hex.slice(1); return [0, 2, 4].map((index) => Number.parseInt(value.slice(index, index + 2), 16)); }
function asRgba(hex, alpha) { const [r, g, b] = rgb(hex); return `rgba(${r}, ${g}, ${b}, ${alpha})`; }
function luminance(hex) { return rgb(hex).map((channel) => { const value = channel / 255; return value <= .04045 ? value / 12.92 : ((value + .055) / 1.055) ** 2.4; }).reduce((sum, value, index) => sum + value * [0.2126, 0.7152, 0.0722][index], 0); }
function adjust(hex, amount) { return `#${rgb(hex).map((value) => Math.round(value + (amount > 0 ? 255 - value : -value) * Math.abs(amount)).toString(16).padStart(2, "0")).join("")}`; }
function hueShift(hex, degrees) {
  const [r, g, b] = rgb(hex).map((value) => value / 255); const max = Math.max(r, g, b); const min = Math.min(r, g, b); const delta = max - min;
  let h = 0; if (delta) { if (max === r) h = ((g - b) / delta) % 6; else if (max === g) h = (b - r) / delta + 2; else h = (r - g) / delta + 4; }
  h = ((h * 60 + degrees) % 360 + 360) % 360; const s = max === 0 ? 0 : delta / max; const v = max;
  const c = v * s; const x = c * (1 - Math.abs((h / 60) % 2 - 1)); const m = v - c; const [rr, gg, bb] = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x];
  return `#${[rr, gg, bb].map((value) => Math.round((value + m) * 255).toString(16).padStart(2, "0")).join("")}`;
}

export const THEMES = Object.freeze(paletteRows.map(([id, name, bg, surface, raised, text, muted, accent, colorScheme]) => {
  const accentBright = adjust(accent, colorScheme === "light" ? -.13 : .14);
  const cyan = hueShift(accent, 155); const pink = hueShift(accent, 300);
  const theme = { id, name, bg, surface, raised, glass: asRgba(surface, .95), line: asRgba(accent, .33), lineSoft: asRgba(accent, .18), text, muted, subtle: asRgba(muted, .77), accent, accentBright, cyan, pink, wall: accent, phone: cyan, cursor: hueShift(accent, 45), icons: hueShift(accent, 215), favs: pink, colorScheme };
  const onAccent = luminance(accent) > .38 ? "#171717" : "#ffffff";
  theme.tokens = Object.freeze({
    "--bg": bg, "--surface": surface, "--raised": raised, "--glass": theme.glass,
    "--line": theme.line, "--line-soft": theme.lineSoft, "--text": text, "--muted": muted, "--subtle": theme.subtle,
    "--accent": accent, "--accent-bright": accentBright, "--on-accent": onAccent,
    "--cyan": cyan, "--pink": pink, "--wall": theme.wall, "--phone": theme.phone, "--cursor": theme.cursor, "--icons": theme.icons, "--favs": theme.favs,
    "--rail-bg": colorScheme === "light" ? accent : surface, "--rail-ink": colorScheme === "light" ? "rgba(255,255,255,.88)" : muted,
    "--rail-active": colorScheme === "light" ? "#ffffff" : accent, "--rail-active-ink": colorScheme === "light" ? accent : text
  });
  return Object.freeze(theme);
}));

export const THEME_BY_ID = new Map(THEMES.map((theme) => [theme.id, theme]));
export const THEME_ALIASES = Object.freeze({
  light:"porcelain", dark:"ghostlight", "catppuccin-mocha":"ghostlight",
  "catppuccin-latte":"porcelain", nord:"glacier", "midnight-oled":"obsidian",
  slate:"glacier", "rose-pine":"rosewater", "tokyo-night":"violet-hour"
});
