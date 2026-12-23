import { populateCategories, renderCatalog, updateCounts } from "./catalog.js";
import { copyCurrentText, renderDetail, renderDetailFavButton } from "./reader.js";
import {
  loadFavorites,
  loadNovenaProgress,
  loadTheme,
  loadViewMode,
  saveFavorites,
  saveNovenaProgress,
  saveTheme,
  saveViewMode,
} from "./storage.js";

const isCompactViewport = window.innerWidth < 700;

const state = {
  catalog: [],
  searchIndex: {},
  activeType: "todos",
  activeMode: "todos",
  activeVerification: "todas",
  activeCategory: "todas",
  activeSeason: "todos",
  sortBy: "az",
  viewMode: loadViewMode(),
  search: "",
  currentEntry: null,
  colMode: isCompactViewport ? 1 : 3,
  selectedLangs: isCompactViewport ? ["es-419"] : ["la", "es-419", "en"],
  activeDay: 1,
  fontScale: 1.08,
  favorites: loadFavorites(),
  novenaProgress: loadNovenaProgress(),
  retryFn: null,
};

const el = {
  errorBanner: document.getElementById("error-banner"),
  errorMessage: document.getElementById("error-message"),
  errorRetryBtn: document.getElementById("error-retry-btn"),
  catalogView: document.getElementById("catalog-view"),
  detailView: document.getElementById("detail-view"),
  searchInput: document.getElementById("search-input"),
  toggleFiltersBtn: document.getElementById("toggle-filters-btn"),
  activeFiltersBadge: document.getElementById("active-filters-badge"),
  filtersDrawer: document.getElementById("filters-drawer"),
  modeFilter: document.getElementById("mode-filter"),
  categoryFilter: document.getElementById("category-filter"),
  verificationFilter: document.getElementById("verification-filter"),
  seasonFilter: document.getElementById("season-filter"),
  sortSelect: document.getElementById("sort-select"),
  clearFiltersBtn: document.getElementById("clear-filters-btn"),
  viewGridBtn: document.getElementById("view-grid-btn"),
  viewListBtn: document.getElementById("view-list-btn"),
  cardsGrid: document.getElementById("cards-grid"),
  resultsMeta: document.getElementById("results-meta"),
  emptyState: document.getElementById("empty-state"),
  brandHome: document.getElementById("brand-home"),
  backBtn: document.getElementById("back-btn"),
  viewerControls: document.getElementById("viewer-controls"),
  themeToggle: document.getElementById("theme-toggle"),
  themeIcon: document.getElementById("theme-icon"),
  langPicker: document.getElementById("lang-picker"),
  detailBadges: document.getElementById("detail-badges"),
  detailFavBtn: document.getElementById("detail-fav-btn"),
  detailTitle: document.getElementById("detail-title"),
  detailSubtitle: document.getElementById("detail-subtitle"),
  novenaProgressBar: document.getElementById("novena-progress-bar"),
  novenaProgressText: document.getElementById("novena-progress-text"),
  toggleDayDoneBtn: document.getElementById("toggle-day-done-btn"),
  resetNovenaBtn: document.getElementById("reset-novena-btn"),
  novenaDaysBar: document.getElementById("novena-days-bar"),
  comparatorBody: document.getElementById("comparator-body"),
  detailVerification: document.getElementById("detail-verification"),
  detailImprimaturWrap: document.getElementById("detail-imprimatur-wrap"),
  detailImprimatur: document.getElementById("detail-imprimatur"),
  detailSource: document.getElementById("detail-source"),
  detailLicense: document.getElementById("detail-license"),
  detailTranslationsWrap: document.getElementById("detail-translations-wrap"),
  detailTranslations: document.getElementById("detail-translations"),
  detailNotesWrap: document.getElementById("detail-notes-wrap"),
  detailNotes: document.getElementById("detail-notes"),
  copyBtn: document.getElementById("copy-btn"),
  printBtn: document.getElementById("print-btn"),
  partituraLink: document.getElementById("partitura-link"),
  jsonLink: document.getElementById("json-link"),
  fontDec: document.getElementById("font-dec"),
  fontInc: document.getElementById("font-inc"),
  aboutBtn: document.getElementById("about-btn"),
  footerAboutBtn: document.getElementById("footer-about-btn"),
  aboutDialog: document.getElementById("about-dialog"),
  aboutCloseBtn: document.getElementById("about-close-btn"),
};

function showError(message, retryFn = null) {
  state.retryFn = retryFn;
  el.errorMessage.textContent = message;
  el.errorRetryBtn.classList.toggle("hidden", !retryFn);
  el.errorBanner.classList.remove("hidden");
}

function hideError() {
  state.retryFn = null;
  el.errorBanner.classList.add("hidden");
}

function applyTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  saveTheme(theme);
  el.themeIcon.textContent = theme === "dark" ? "☀" : "☾";
}

function applyViewMode(mode) {
  state.viewMode = mode;
  saveViewMode(mode);
  el.cardsGrid.classList.toggle("list-mode", mode === "list");
  el.viewGridBtn.classList.toggle("active", mode === "grid");
  el.viewListBtn.classList.toggle("active", mode === "list");
}

function rerenderCatalog() {
  renderCatalog(state, el, {
    onOpen: (item) => openEntry(item),
    onToggleFavorite: toggleFavorite,
  });
}

function toggleFavorite(id) {
  if (state.favorites.has(id)) {
    state.favorites.delete(id);
  } else {
    state.favorites.add(id);
  }
  saveFavorites(state.favorites);
  updateCounts(state);
  rerenderCatalog();
  if (state.currentEntry?.id === id) {
    renderDetailFavButton(state, el);
  }
}

async function openEntry(catalogItem, updateHash = true, day = null) {
  hideError();
  try {
    const res = await fetch(`.${catalogItem.endpoint}`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const entry = await res.json();
    state.currentEntry = { ...entry, _endpoint: catalogItem.endpoint };

    if (entry.tipo === "novena" && entry.modo_contenido !== "referencia") {
      const savedDay = state.novenaProgress[entry.id]?.lastDay || 1;
      state.activeDay = Math.min(9, Math.max(1, day ?? savedDay));
      const prog = state.novenaProgress[entry.id] || { completedDays: [], lastDay: state.activeDay };
      prog.lastDay = state.activeDay;
      state.novenaProgress[entry.id] = prog;
      saveNovenaProgress(state.novenaProgress);
    } else {
      state.activeDay = 1;
    }

    if (updateHash) {
      const hash =
        entry.tipo === "novena" && entry.modo_contenido !== "referencia"
          ? `#${entry.tipo}/${entry.id}/dia-${state.activeDay}`
          : `#${entry.tipo}/${entry.id}`;
      if (window.location.hash !== hash) {
        history.pushState(null, "", hash);
      }
    }

    el.catalogView.classList.add("hidden");
    el.detailView.classList.remove("hidden");
    window.scrollTo({ top: 0, behavior: "smooth" });
    renderDetail(state, el);
  } catch {
    showError("No se pudo cargar este texto. Verifica tu conexión o intenta de nuevo.", () =>
      openEntry(catalogItem, updateHash, day),
    );
  }
}

function showCatalog(updateHash = true) {
  hideError();
  el.detailView.classList.add("hidden");
  el.catalogView.classList.remove("hidden");
  state.currentEntry = null;
  if (updateHash && window.location.hash) {
    history.pushState(null, "", window.location.pathname);
  }
}

function syncFromHash() {
  const raw = window.location.hash.replace(/^#/, "");
  if (!raw) {
    showCatalog(false);
    return;
  }
  const [tipo, id, daySeg] = raw.split("/");
  const match = state.catalog.find((i) => i.id === id && (!tipo || i.tipo === tipo));
  if (!match) {
    showCatalog(false);
    return;
  }
  const day = daySeg?.startsWith("dia-") ? Number(daySeg.slice(4)) || 1 : null;
  openEntry(match, false, day);
}

// Event listeners
el.errorRetryBtn.addEventListener("click", () => {
  if (state.retryFn) state.retryFn();
});

el.toggleFiltersBtn.addEventListener("click", () => {
  const isOpen = !el.filtersDrawer.classList.contains("hidden");
  el.filtersDrawer.classList.toggle("hidden", isOpen);
  el.toggleFiltersBtn.setAttribute("aria-expanded", String(!isOpen));
});

el.searchInput.addEventListener("input", (e) => {
  state.search = e.target.value;
  rerenderCatalog();
});

el.modeFilter.addEventListener("change", (e) => {
  state.activeMode = e.target.value;
  rerenderCatalog();
});

el.categoryFilter.addEventListener("change", (e) => {
  state.activeCategory = e.target.value;
  rerenderCatalog();
});

el.verificationFilter.addEventListener("change", (e) => {
  state.activeVerification = e.target.value;
  rerenderCatalog();
});

el.seasonFilter.addEventListener("change", (e) => {
  state.activeSeason = e.target.value;
  rerenderCatalog();
});

el.sortSelect.addEventListener("change", (e) => {
  state.sortBy = e.target.value;
  rerenderCatalog();
});

el.clearFiltersBtn.addEventListener("click", () => {
  state.activeType = "todos";
  state.activeMode = "todos";
  state.activeVerification = "todas";
  state.activeCategory = "todas";
  state.activeSeason = "todos";
  state.search = "";
  el.searchInput.value = "";
  el.modeFilter.value = "todos";
  el.categoryFilter.value = "todas";
  el.verificationFilter.value = "todas";
  el.seasonFilter.value = "todos";
  document.querySelectorAll(".filter-pill").forEach((b) => {
    b.classList.toggle("active", b.dataset.type === "todos");
  });
  rerenderCatalog();
});

el.viewGridBtn.addEventListener("click", () => applyViewMode("grid"));
el.viewListBtn.addEventListener("click", () => applyViewMode("list"));

window.addEventListener("hashchange", syncFromHash);

document.querySelectorAll(".filter-pill").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".filter-pill").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    state.activeType = btn.dataset.type;
    rerenderCatalog();
  });
});

document.querySelectorAll(".seg-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".seg-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    state.colMode = Number(btn.dataset.mode);
    if (state.colMode === 1) state.selectedLangs = ["es-419"];
    if (state.colMode === 2) state.selectedLangs = ["la", "es-419"];
    if (state.colMode === 3) state.selectedLangs = ["la", "es-419", "en"];
    renderDetail(state, el);
  });
});

el.backBtn.addEventListener("click", () => showCatalog(true));
el.brandHome.addEventListener("click", () => showCatalog(true));
el.copyBtn.addEventListener("click", () => copyCurrentText(state, el));
el.printBtn.addEventListener("click", () => window.print());

el.detailFavBtn.addEventListener("click", () => {
  if (state.currentEntry) toggleFavorite(state.currentEntry.id);
});

el.toggleDayDoneBtn.addEventListener("click", () => {
  const entry = state.currentEntry;
  if (!entry || entry.tipo !== "novena") return;
  const prog = state.novenaProgress[entry.id] || { completedDays: [], lastDay: state.activeDay };
  const set = new Set(prog.completedDays || []);
  if (set.has(state.activeDay)) {
    set.delete(state.activeDay);
  } else {
    set.add(state.activeDay);
  }
  prog.completedDays = Array.from(set).sort((a, b) => a - b);
  prog.lastDay = state.activeDay;
  state.novenaProgress[entry.id] = prog;
  saveNovenaProgress(state.novenaProgress);
  renderDetail(state, el);
});

el.resetNovenaBtn.addEventListener("click", () => {
  const entry = state.currentEntry;
  if (!entry || entry.tipo !== "novena") return;
  state.novenaProgress[entry.id] = { completedDays: [], lastDay: 1 };
  state.activeDay = 1;
  saveNovenaProgress(state.novenaProgress);
  renderDetail(state, el);
});

el.themeToggle.addEventListener("click", () => {
  const current = document.documentElement.getAttribute("data-theme");
  applyTheme(current === "dark" ? "light" : "dark");
});

el.fontDec.addEventListener("click", () => {
  state.fontScale = Math.max(0.85, Number((state.fontScale - 0.1).toFixed(2)));
  document.documentElement.style.setProperty("--reader-size", `${state.fontScale}rem`);
});

el.fontInc.addEventListener("click", () => {
  state.fontScale = Math.min(1.55, Number((state.fontScale + 0.1).toFixed(2)));
  document.documentElement.style.setProperty("--reader-size", `${state.fontScale}rem`);
});

function openAboutDialog() {
  el.aboutDialog?.showModal?.();
}

el.aboutBtn?.addEventListener("click", openAboutDialog);
el.footerAboutBtn?.addEventListener("click", openAboutDialog);
el.aboutCloseBtn?.addEventListener("click", () => el.aboutDialog?.close?.());
el.aboutDialog?.addEventListener("click", (e) => {
  if (e.target === el.aboutDialog) el.aboutDialog.close();
});

async function loadData() {
  hideError();
  try {
    const [catalogRes, searchRes] = await Promise.all([
      fetch("./api/v1/catalogo.json"),
      fetch("./api/v1/search-index.json").catch(() => null),
    ]);
    if (!catalogRes.ok) throw new Error(`HTTP ${catalogRes.status}`);
    const data = await catalogRes.json();
    state.catalog = data.items || [];

    if (searchRes && searchRes.ok) {
      const idx = await searchRes.json();
      state.searchIndex = idx.entries || {};
    }

    updateCounts(state);
    populateCategories(state, el);
    rerenderCatalog();
    syncFromHash();
  } catch {
    showError("No se pudo cargar el catálogo de Vox Ecclesiae. Revisa tu conexión.", loadData);
  }
}

function init() {
  applyTheme(loadTheme());
  applyViewMode(state.viewMode);
  document.querySelectorAll(".seg-btn").forEach((b) => {
    b.classList.toggle("active", Number(b.dataset.mode) === state.colMode);
  });
  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("./sw.js").catch(() => {});
  }
  loadData();
}

init();
