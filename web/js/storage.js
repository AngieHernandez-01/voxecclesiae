export function loadFavorites() {
  try {
    return new Set(JSON.parse(localStorage.getItem("vox-favorites") || "[]"));
  } catch {
    return new Set();
  }
}

export function saveFavorites(favoritesSet) {
  localStorage.setItem("vox-favorites", JSON.stringify(Array.from(favoritesSet)));
}

export function loadNovenaProgress() {
  try {
    return JSON.parse(localStorage.getItem("vox-novena-progress") || "{}");
  } catch {
    return {};
  }
}

export function saveNovenaProgress(progress) {
  localStorage.setItem("vox-novena-progress", JSON.stringify(progress));
}

export function loadTheme() {
  const saved = localStorage.getItem("vox-theme");
  if (saved) return saved;
  return window.matchMedia?.("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

export function saveTheme(theme) {
  localStorage.setItem("vox-theme", theme);
}

export function loadViewMode() {
  return localStorage.getItem("vox-view-mode") || "grid";
}

export function saveViewMode(mode) {
  localStorage.setItem("vox-view-mode", mode);
}
