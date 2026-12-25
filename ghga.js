import { THEMES, THEME_ALIASES, THEME_BY_ID } from "./themes.js";

const CATEGORIES = ["Abstract", "Animals", "Anime", "Architecture", "Art", "Gaming", "Holidays", "Landscapes", "Minimal", "Music", "Nature", "Retro", "Space", "Sports", "Technology"];
const STYLES = ["Minimal", "Cinematic", "3D", "Illustration", "Pixel Art", "Photography", "Vector", "Anime", "Painterly", "Geometric", "Retro", "Vaporwave", "Cyberpunk", "Fantasy", "Hand Drawn"];
const $ = (selector) => document.querySelector(selector);
const source = $("#ghga-source");
const sourceLabel = $("#ghga-source-label");
const title = $("#ghga-title");
const type = $("#ghga-type");
const category = $("#ghga-category");
const style = $("#ghga-style");
const state = $("#ghga-state");
const colors = $("#ghga-colors");
const tags = $("#ghga-tags");
const status = $("#ghga-status");

function splitList(value) { return value.split(/[\n,]/).map((item) => item.trim()).filter(Boolean).slice(0, 20); }
function bytesLabel(value) { return value >= 1048576 ? `${(value / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(value / 1024))} KB`; }
function applyTheme(id, save = false) {
  const theme = THEME_BY_ID.get(THEME_ALIASES[id] || id) || THEME_BY_ID.get("ghostlight");
  document.documentElement.dataset.theme = theme.id;
  document.documentElement.dataset.themeScheme = theme.colorScheme;
  document.documentElement.style.colorScheme = theme.colorScheme;
  for (const [token, value] of Object.entries(theme.tokens)) document.documentElement.style.setProperty(token, value);
  $("meta[name=theme-color]").content = theme.bg;
  $("#ghga-theme").value = theme.id;
  if (save) localStorage.setItem("ghostly.theme.registry.v1", theme.id);
}
function populate() {
  $("#ghga-theme").replaceChildren(...THEMES.map((theme) => new Option(theme.name, theme.id)));
  category.replaceChildren(...CATEGORIES.map((value) => new Option(value, value)));
  style.replaceChildren(...STYLES.map((value) => new Option(value, value)));
  applyTheme(localStorage.getItem("ghostly.theme.registry.v1") || "ghostlight");
  $("#ghga-theme").addEventListener("change", () => applyTheme($("#ghga-theme").value, true));
}
async function createGhga(file, metadata) {
  const sourceBytes = new Uint8Array(await file.arrayBuffer());
  const encoder = new TextEncoder();
  const json = encoder.encode(JSON.stringify(metadata));
  const name = encoder.encode(file.name);
  const buffer = new ArrayBuffer(22 + json.length + name.length + sourceBytes.length);
  const view = new DataView(buffer);
  const output = new Uint8Array(buffer);
  output.set(encoder.encode("GHGA"), 0);
  view.setUint8(4, 1); view.setUint8(5, 0);
  view.setUint32(6, json.length, true); view.setUint32(10, name.length, true); view.setBigUint64(14, BigInt(sourceBytes.length), true);
  output.set(json, 22); output.set(name, 22 + json.length); output.set(sourceBytes, 22 + json.length + name.length);
  return new Blob([buffer], { type: "application/x-ghostly-ghga" });
}
source.addEventListener("change", () => {
  const file = source.files?.[0];
  sourceLabel.textContent = file ? `${file.name} · ${bytesLabel(file.size)}` : "Choose any source file";
  if (file && !title.value) title.value = file.name.replace(/\.[^.]+$/, "");
  status.textContent = "";
});
$("#ghga-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  try {
    const file = source.files?.[0];
    if (!file) throw new Error("Choose a source file first.");
    const assetTitle = title.value.trim();
    if (!assetTitle) throw new Error("Enter a name.");
    const isPackage = type.value === "packages";
    const metadata = {
      format: "ghga", version: 1, title: assetTitle, assetType: type.value,
      category: category.value, style: style.value, state: state.value,
      colors: splitList(colors.value), tags: splitList(tags.value),
      collectionName: isPackage ? assetTitle : "", isPackage,
      sourceFileName: file.name, createdAt: new Date().toISOString()
    };
    const blob = await createGhga(file, metadata);
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob); link.download = `${assetTitle}.ghga`; document.body.append(link); link.click(); link.remove();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
    status.textContent = "Created the .ghga file.";
  } catch (error) { status.textContent = error instanceof Error ? error.message : "The .ghga file could not be created."; }
});
populate();
