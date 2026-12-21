const LANG_LABELS = {
  la: "Latín",
  "es-419": "Español (LatAm)",
  "es-ES": "Español (España)",
  en: "English",
};

const TYPE_LABELS = {
  oracion: "Oración",
  cantico: "Cántico",
  novena: "Novena",
};

const TYPE_ORDER = {
  oracion: 1,
  cantico: 2,
  novena: 3,
};

const LICENSE_LABELS = {
  "dominio-publico": "Dominio Público",
  cc0: "CC0 (Dominio Público)",
  "cc-by": "Creative Commons BY",
  "cc-by-sa": "Creative Commons BY-SA",
  "uso-pastoral-no-comercial": "Uso pastoral no comercial",
};

const VERIFICATION_LABELS = {
  "oficial-liturgico": "✓ Oficial · Litúrgico",
  "aprobado-imprimatur": "✓ Aprobado · Imprimatur",
  "traduccion-tradicional": "Latín oficial · Trad. clásica",
  "borrador-por-revisar": "Borrador · Por revisar",
};

const VERIFICATION_ORDER = {
  "oficial-liturgico": 1,
  "aprobado-imprimatur": 2,
  "traduccion-tradicional": 3,
  "borrador-por-revisar": 4,
};

const CATEGORY_LABELS = {
  basicas: "Básicas",
  mariana: "Mariana",
  eucaristica: "Eucarística",
  rosario: "Rosario",
  liturgica: "Litúrgica",
  trinitaria: "Trinitaria",
  credo: "Credo",
  adoracion: "Adoración",
  "espiritu-santo": "Espíritu Santo",
  pentecostes: "Pentecostés",
  "himno-tradicional": "Himno tradicional",
  "novena-fija": "Novena fija",
  "accion-de-gracias": "Acción de gracias",
  "devocion-diaria": "Devoción diaria",
  encarnacion: "Encarnación",
  clasica: "Clásica",
  angelical: "Angelical",
  difuntos: "Difuntos",
  pascua: "Pascua",
  "san-jose": "San José",
  "sagrada-familia": "Sagrada Familia",
  "medalla-milagrosa": "Medalla Milagrosa",
  "divino-nino": "Divino Niño",
  navidad: "Navidad",
  "sagrado-corazon": "Sagrado Corazón",
  reparacion: "Reparación",
  inmaculada: "Inmaculada",
  guadalupe: "Guadalupe",
  "virgen-del-carmen": "Virgen del Carmen",
  "divina-misericordia": "Divina Misericordia",
  santos: "Santos",
  apostoles: "Apóstoles",
  "doctores-iglesia": "Doctores de la Iglesia",
  proteccion: "Protección",
  reconciliacion: "Reconciliación",
  misiones: "Misiones",
  purgatorio: "Purgatorio",
};

function formatCategory(slug) {
  if (CATEGORY_LABELS[slug]) return CATEGORY_LABELS[slug];
  return slug
    .split("-")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

function loadFavorites() {
  try {
    return new Set(JSON.parse(localStorage.getItem("vox-favorites") || "[]"));
  } catch {
    return new Set();
  }
}

function saveFavorites() {
  localStorage.setItem("vox-favorites", JSON.stringify(Array.from(state.favorites)));
}

function loadNovenaProgress() {
  try {
    return JSON.parse(localStorage.getItem("vox-novena-progress") || "{}");
  } catch {
    return {};
  }
}

function saveNovenaProgress() {
  localStorage.setItem("vox-novena-progress", JSON.stringify(state.novenaProgress));
}

const state = {
  catalog: [],
  activeType: "todos",
  activeVerification: "todas",
  activeCategory: "todas",
  activeSeason: "todos",
  sortBy: "az",
  viewMode: localStorage.getItem("vox-view-mode") || "grid",
  search: "",
  currentEntry: null,
  colMode: 3,
  selectedLangs: ["la", "es-419", "en"],
  activeDay: 1,
  fontScale: 1.08,
  favorites: loadFavorites(),
  novenaProgress: loadNovenaProgress(),
};

const el = {
  catalogView: document.getElementById("catalog-view"),
  detailView: document.getElementById("detail-view"),
  searchInput: document.getElementById("search-input"),
  toggleFiltersBtn: document.getElementById("toggle-filters-btn"),
  activeFiltersBadge: document.getElementById("active-filters-badge"),
  filtersDrawer: document.getElementById("filters-drawer"),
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
  detailNotesWrap: document.getElementById("detail-notes-wrap"),
  detailNotes: document.getElementById("detail-notes"),
  detailTranslationsWrap: document.getElementById("detail-translations-wrap"),
  detailTranslations: document.getElementById("detail-translations"),
  copyBtn: document.getElementById("copy-btn"),
  printBtn: document.getElementById("print-btn"),
  partituraLink: document.getElementById("partitura-link"),
  jsonLink: document.getElementById("json-link"),
  fontDec: document.getElementById("font-dec"),
  fontInc: document.getElementById("font-inc"),
};

function normalize(str) {
  return (str || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

function escapeHtml(text) {
  return String(text)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

function applyTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  localStorage.setItem("vox-theme", theme);
  el.themeIcon.textContent = theme === "dark" ? "☀" : "☾";
}

function initTheme() {
  const saved = localStorage.getItem("vox-theme");
  if (saved) {
    applyTheme(saved);
  } else {
    const prefersDark = window.matchMedia?.("(prefers-color-scheme: dark)").matches;
    applyTheme(prefersDark ? "dark" : "light");
  }
}

function applyViewMode(mode) {
  state.viewMode = mode;
  localStorage.setItem("vox-view-mode", mode);
  el.cardsGrid.classList.toggle("list-mode", mode === "list");
  el.viewGridBtn.classList.toggle("active", mode === "grid");
  el.viewListBtn.classList.toggle("active", mode === "list");
}

function updateCounts() {
  document.getElementById("count-todos").textContent = String(state.catalog.length);
  document.getElementById("count-oracion").textContent = String(
    state.catalog.filter((i) => i.tipo === "oracion").length,
  );
  document.getElementById("count-cantico").textContent = String(
    state.catalog.filter((i) => i.tipo === "cantico").length,
  );
  document.getElementById("count-novena").textContent = String(
    state.catalog.filter((i) => i.tipo === "novena").length,
  );
  document.getElementById("count-favoritos").textContent = String(
    state.catalog.filter((i) => state.favorites.has(i.id)).length,
  );
}

function populateCategories() {
  const slugs = Array.from(new Set(state.catalog.flatMap((i) => i.categorias))).sort((a, b) =>
    formatCategory(a).localeCompare(formatCategory(b)),
  );
  el.categoryFilter.innerHTML = '<option value="todas">Todos los temas</option>';
  for (const slug of slugs) {
    const opt = document.createElement("option");
    opt.value = slug;
    opt.textContent = formatCategory(slug);
    el.categoryFilter.appendChild(opt);
  }
}

function countDrawerFilters() {
  let n = 0;
  if (state.activeCategory !== "todas") n++;
  if (state.activeVerification !== "todas") n++;
  if (state.activeSeason !== "todos") n++;
  return n;
}

function toggleFavorite(id) {
  if (state.favorites.has(id)) {
    state.favorites.delete(id);
  } else {
    state.favorites.add(id);
  }
  saveFavorites();
  updateCounts();
  renderCatalog();
  if (state.currentEntry?.id === id) {
    renderDetailFavButton();
  }
}

function renderDetailFavButton() {
  if (!state.currentEntry) return;
  const isFav = state.favorites.has(state.currentEntry.id);
  el.detailFavBtn.classList.toggle("active", isFav);
  el.detailFavBtn.textContent = isFav ? "★ En favoritos" : "☆ Favorito";
}

function sortItems(items) {
  const list = [...items];
  const titleOf = (i) => normalize(i.titulos["es-419"] || i.titulos.la || i.id);

  if (state.sortBy === "tipo") {
    list.sort((a, b) => (TYPE_ORDER[a.tipo] || 9) - (TYPE_ORDER[b.tipo] || 9) || titleOf(a).localeCompare(titleOf(b)));
  } else if (state.sortBy === "verificacion") {
    list.sort(
      (a, b) =>
        (VERIFICATION_ORDER[a.nivel_verificacion] || 9) - (VERIFICATION_ORDER[b.nivel_verificacion] || 9) ||
        titleOf(a).localeCompare(titleOf(b)),
    );
  } else {
    list.sort((a, b) => titleOf(a).localeCompare(titleOf(b)));
  }
  return list;
}

function renderCatalog() {
  const q = normalize(state.search.trim());
  const filtered = state.catalog.filter((item) => {
    if (state.activeType === "favoritos") {
      if (!state.favorites.has(item.id)) return false;
    } else if (state.activeType !== "todos" && item.tipo !== state.activeType) {
      return false;
    }
    if (state.activeVerification !== "todas" && item.nivel_verificacion !== state.activeVerification) {
      return false;
    }
    if (state.activeCategory !== "todas" && !item.categorias.includes(state.activeCategory)) {
      return false;
    }
    if (state.activeSeason !== "todos") {
      const seasons = item.metadatos_liturgicos?.tiempos || [];
      if (!seasons.includes(state.activeSeason)) return false;
    }
    if (!q) return true;
    const haystack = normalize(
      [
        item.id,
        TYPE_LABELS[item.tipo],
        ...Object.values(item.titulos),
        item.extracto || "",
        ...item.categorias.map(formatCategory),
        ...item.categorias,
        item.metadatos_liturgicos?.santo_o_advocacion || "",
      ].join(" "),
    );
    return haystack.includes(q);
  });

  const sorted = sortItems(filtered);
  const drawerCount = countDrawerFilters();
  el.activeFiltersBadge.textContent = String(drawerCount);
  el.activeFiltersBadge.classList.toggle("hidden", drawerCount === 0);
  el.clearFiltersBtn.classList.toggle(
    "hidden",
    drawerCount === 0 && state.activeType === "todos" && !q,
  );

  el.resultsMeta.textContent = `${sorted.length} ${sorted.length === 1 ? "resultado" : "resultados"}`;
  el.cardsGrid.innerHTML = "";
  el.emptyState.classList.toggle("hidden", sorted.length > 0);

  for (const item of sorted) {
    const card = document.createElement("div");
    card.className = "card";
    card.dataset.tipo = item.tipo;
    card.setAttribute("role", "button");
    card.tabIndex = 0;
    card.addEventListener("click", () => openEntry(item));
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openEntry(item);
      }
    });

    const cardTop = document.createElement("div");
    cardTop.className = "card-top";

    const typeLabel = document.createElement("span");
    typeLabel.className = `card-type type-${item.tipo}`;
    typeLabel.textContent = TYPE_LABELS[item.tipo] || item.tipo;

    const favBtn = document.createElement("button");
    favBtn.type = "button";
    const isFav = state.favorites.has(item.id);
    favBtn.className = `card-fav-btn ${isFav ? "active" : ""}`;
    favBtn.textContent = isFav ? "★" : "☆";
    favBtn.title = isFav ? "Quitar de favoritos" : "Guardar en favoritos";
    favBtn.setAttribute("aria-label", favBtn.title);
    favBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      toggleFavorite(item.id);
    });

    cardTop.append(typeLabel, favBtn);

    const title = document.createElement("h3");
    title.className = "card-title";
    title.textContent = item.titulos["es-419"] || item.titulos.la || item.id;

    const langs = document.createElement("div");
    langs.className = "card-langs";
    langs.innerHTML = `
      <span><em>${escapeHtml(item.titulos.la || "")}</em></span>
      <span>·</span>
      <span>${escapeHtml(item.titulos.en || "")}</span>
    `;

    card.append(cardTop, title, langs);

    if (item.extracto) {
      const excerpt = document.createElement("p");
      excerpt.className = "card-excerpt";
      excerpt.textContent = item.extracto;
      card.appendChild(excerpt);
    }

    const footer = document.createElement("div");
    footer.className = "card-footer";
    const verif = document.createElement("span");
    verif.className = `verif-text verif-${item.nivel_verificacion}`;
    verif.textContent = VERIFICATION_LABELS[item.nivel_verificacion] || "";
    footer.appendChild(verif);
    card.appendChild(footer);

    el.cardsGrid.appendChild(card);
  }
}

async function openEntry(catalogItem, updateHash = true, day = null) {
  const res = await fetch(`.${catalogItem.endpoint}`);
  const entry = await res.json();
  state.currentEntry = { ...entry, _endpoint: catalogItem.endpoint };

  if (entry.tipo === "novena") {
    const savedDay = state.novenaProgress[entry.id]?.lastDay || 1;
    state.activeDay = Math.min(9, Math.max(1, day ?? savedDay));
    const prog = state.novenaProgress[entry.id] || { completedDays: [], lastDay: state.activeDay };
    prog.lastDay = state.activeDay;
    state.novenaProgress[entry.id] = prog;
    saveNovenaProgress();
  } else {
    state.activeDay = 1;
  }

  if (updateHash) {
    const hash =
      entry.tipo === "novena"
        ? `#${entry.tipo}/${entry.id}/dia-${state.activeDay}`
        : `#${entry.tipo}/${entry.id}`;
    if (window.location.hash !== hash) {
      history.pushState(null, "", hash);
    }
  }

  el.catalogView.classList.add("hidden");
  el.detailView.classList.remove("hidden");
  window.scrollTo({ top: 0, behavior: "smooth" });
  renderDetail();
}

function showCatalog(updateHash = true) {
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

function getActiveLangs() {
  if (!state.currentEntry) return [];
  const available = Object.keys(state.currentEntry.traducciones);
  if (state.colMode === 3) {
    return ["la", "es-419", "en"].filter((l) => available.includes(l));
  }
  const valid = state.selectedLangs.filter((l) => available.includes(l));
  return valid.slice(0, state.colMode);
}

function renderLangPicker() {
  const entry = state.currentEntry;
  if (!entry || state.colMode === 3) {
    el.langPicker.classList.add("hidden");
    return;
  }

  el.langPicker.classList.remove("hidden");
  el.langPicker.innerHTML = "";
  const available = Object.keys(entry.traducciones);
  const active = getActiveLangs();

  for (const lang of available) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `lang-chip ${active.includes(lang) ? "active" : ""}`;
    btn.textContent = LANG_LABELS[lang] || lang;
    btn.addEventListener("click", () => {
      if (state.colMode === 1) {
        state.selectedLangs = [lang];
      } else {
        if (active.includes(lang)) {
          if (active.length > 1) {
            state.selectedLangs = active.filter((l) => l !== lang);
          }
        } else {
          state.selectedLangs = [...active.slice(-(state.colMode - 1)), lang];
        }
      }
      renderDetail();
    });
    el.langPicker.appendChild(btn);
  }
}

function renderParallelBlock(langs, paragraphsByLang, showHeader = false, titlesByLang = {}) {
  const frag = document.createDocumentFragment();
  const colsClass = `cols-${langs.length}`;

  if (showHeader) {
    const hdr = document.createElement("div");
    hdr.className = `parallel-header ${colsClass}`;
    for (const lang of langs) {
      const col = document.createElement("div");
      col.className = "col-title";
      col.innerHTML = `${escapeHtml(LANG_LABELS[lang] || lang)}<span class="col-sub">${escapeHtml(titlesByLang[lang] || "")}</span>`;
      hdr.appendChild(col);
    }
    frag.appendChild(hdr);
  }

  const maxRows = Math.max(...langs.map((l) => (paragraphsByLang[l] || []).length));
  for (let i = 0; i < maxRows; i++) {
    const wrap = document.createElement("div");
    wrap.className = "parallel-row-wrap";

    if (langs.length > 1 && maxRows > 1) {
      const num = document.createElement("span");
      num.className = "stanza-num";
      num.textContent = String(i + 1);
      wrap.appendChild(num);
    }

    const row = document.createElement("div");
    row.className = `parallel-row ${colsClass}`;
    for (const lang of langs) {
      const p = document.createElement("p");
      p.className = `verse ${lang === "la" ? "latin" : ""}`;
      p.textContent = (paragraphsByLang[lang] || [])[i] || "";
      row.appendChild(p);
    }
    wrap.appendChild(row);
    frag.appendChild(wrap);
  }
  return frag;
}

function renderDetail() {
  const entry = state.currentEntry;
  if (!entry) return;

  renderLangPicker();
  renderDetailFavButton();

  el.detailBadges.innerHTML = "";
  const typeBadge = document.createElement("span");
  typeBadge.className = `badge type-${entry.tipo}`;
  typeBadge.textContent = TYPE_LABELS[entry.tipo] || entry.tipo;
  el.detailBadges.appendChild(typeBadge);

  if (entry.derechos.nivel_verificacion) {
    const vb = document.createElement("span");
    vb.className = `badge verif-${entry.derechos.nivel_verificacion}`;
    vb.textContent =
      VERIFICATION_LABELS[entry.derechos.nivel_verificacion] || entry.derechos.nivel_verificacion;
    el.detailBadges.appendChild(vb);
  }

  for (const cat of entry.categorias) {
    const b = document.createElement("span");
    b.className = "badge neutral";
    b.textContent = formatCategory(cat);
    el.detailBadges.appendChild(b);
  }

  const es = entry.traducciones["es-419"];
  el.detailTitle.textContent = es?.titulo || entry.traducciones.la?.titulo || entry.id;
  el.detailSubtitle.textContent = es?.subtitulo || entry.metadatos_liturgicos?.santo_o_advocacion || "";

  const langs = getActiveLangs();
  el.comparatorBody.classList.toggle("single-col", langs.length === 1);

  const titlesByLang = {};
  for (const l of langs) {
    titlesByLang[l] = entry.traducciones[l]?.titulo || "";
  }

  el.comparatorBody.innerHTML = "";

  if (entry.tipo === "novena") {
    const prog = state.novenaProgress[entry.id] || { completedDays: [], lastDay: state.activeDay };
    const completedSet = new Set(prog.completedDays || []);
    const isDayDone = completedSet.has(state.activeDay);

    el.novenaProgressBar.classList.remove("hidden");
    el.novenaProgressText.textContent = `Progreso: ${completedSet.size} / 9 días rezados`;
    el.toggleDayDoneBtn.textContent = isDayDone
      ? `✓ Día ${state.activeDay} rezado`
      : `Marcar Día ${state.activeDay} rezado`;
    el.resetNovenaBtn.classList.toggle("hidden", completedSet.size === 0);

    el.novenaDaysBar.classList.remove("hidden");
    el.novenaDaysBar.innerHTML = "";
    for (let d = 1; d <= 9; d++) {
      const done = completedSet.has(d);
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `day-btn ${state.activeDay === d ? "active" : ""} ${done ? "done" : ""}`;
      btn.textContent = done ? `✓ Día ${d}` : `Día ${d}`;
      btn.addEventListener("click", () => {
        state.activeDay = d;
        const p = state.novenaProgress[entry.id] || { completedDays: [], lastDay: d };
        p.lastDay = d;
        state.novenaProgress[entry.id] = p;
        saveNovenaProgress();
        const hash = `#novena/${entry.id}/dia-${d}`;
        if (window.location.hash !== hash) {
          history.replaceState(null, "", hash);
        }
        renderDetail();
      });
      el.novenaDaysBar.appendChild(btn);
    }

    const addSection = (label, mapFn, withHeader = false) => {
      const lbl = document.createElement("div");
      lbl.className = "section-label";
      lbl.textContent = label;
      el.comparatorBody.appendChild(lbl);
      const byLang = {};
      for (const l of langs) {
        byLang[l] = mapFn(entry.traducciones[l]);
      }
      el.comparatorBody.appendChild(renderParallelBlock(langs, byLang, withHeader, titlesByLang));
    };

    addSection("Oración inicial", (t) => t.oracion_inicial, true);
    const dayIdx = state.activeDay - 1;
    const dayTitle = entry.traducciones["es-419"]?.dias?.[dayIdx]?.titulo || `Día ${state.activeDay}`;
    addSection(dayTitle, (t) => t.dias[dayIdx]?.oracion || []);
    addSection("Oración final", (t) => t.oracion_final);
  } else {
    el.novenaProgressBar.classList.add("hidden");
    el.novenaDaysBar.classList.add("hidden");
    const byLang = {};
    for (const l of langs) {
      byLang[l] = entry.traducciones[l]?.texto || [];
    }
    el.comparatorBody.appendChild(renderParallelBlock(langs, byLang, true, titlesByLang));
  }

  el.detailVerification.textContent =
    VERIFICATION_LABELS[entry.derechos.nivel_verificacion] || entry.derechos.nivel_verificacion;
  if (entry.derechos.imprimatur) {
    el.detailImprimaturWrap.classList.remove("hidden");
    el.detailImprimatur.textContent = entry.derechos.imprimatur;
  } else {
    el.detailImprimaturWrap.classList.add("hidden");
  }
  el.detailSource.textContent = entry.derechos.fuente;
  el.detailLicense.textContent = LICENSE_LABELS[entry.derechos.licencia] || entry.derechos.licencia;
  const trSources = Object.entries(entry.traducciones)
    .filter(([, t]) => t.fuente_traduccion)
    .map(([l, t]) => `${LANG_LABELS[l] || l}: ${t.fuente_traduccion}`);
  el.detailTranslations.textContent = trSources.join(" · ");
  el.detailTranslationsWrap.classList.toggle("hidden", trSources.length === 0);
  if (entry.derechos.notas) {
    el.detailNotesWrap.classList.remove("hidden");
    el.detailNotes.textContent = entry.derechos.notas;
  } else {
    el.detailNotesWrap.classList.add("hidden");
  }

  if (entry.recursos?.partitura_url) {
    el.partituraLink.href = entry.recursos.partitura_url;
    el.partituraLink.classList.remove("hidden");
  } else {
    el.partituraLink.classList.add("hidden");
  }

  el.jsonLink.href = `.${entry._endpoint}`;
}

function copyCurrentText() {
  const entry = state.currentEntry;
  if (!entry) return;
  const langs = getActiveLangs();
  const blocks = langs.map((l) => {
    const tr = entry.traducciones[l];
    if (entry.tipo === "novena") {
      const day = tr.dias[state.activeDay - 1];
      return [
        `[${LANG_LABELS[l] || l}] ${tr.titulo} — ${day.titulo}`,
        ...tr.oracion_inicial,
        ...day.oracion,
        ...tr.oracion_final,
      ].join("\n\n");
    }
    return [`[${LANG_LABELS[l] || l}] ${tr.titulo}`, ...tr.texto].join("\n\n");
  });

  navigator.clipboard?.writeText(blocks.join("\n\n---\n\n")).then(() => {
    const prev = el.copyBtn.textContent;
    el.copyBtn.textContent = "¡Copiado!";
    setTimeout(() => {
      el.copyBtn.textContent = prev;
    }, 1500);
  });
}

// Event listeners
el.toggleFiltersBtn.addEventListener("click", () => {
  const isOpen = !el.filtersDrawer.classList.contains("hidden");
  el.filtersDrawer.classList.toggle("hidden", isOpen);
  el.toggleFiltersBtn.setAttribute("aria-expanded", String(!isOpen));
});

el.searchInput.addEventListener("input", (e) => {
  state.search = e.target.value;
  renderCatalog();
});

el.categoryFilter.addEventListener("change", (e) => {
  state.activeCategory = e.target.value;
  renderCatalog();
});

el.verificationFilter.addEventListener("change", (e) => {
  state.activeVerification = e.target.value;
  renderCatalog();
});

el.seasonFilter.addEventListener("change", (e) => {
  state.activeSeason = e.target.value;
  renderCatalog();
});

el.sortSelect.addEventListener("change", (e) => {
  state.sortBy = e.target.value;
  renderCatalog();
});

el.clearFiltersBtn.addEventListener("click", () => {
  state.activeType = "todos";
  state.activeVerification = "todas";
  state.activeCategory = "todas";
  state.activeSeason = "todos";
  state.search = "";
  el.searchInput.value = "";
  el.categoryFilter.value = "todas";
  el.verificationFilter.value = "todas";
  el.seasonFilter.value = "todos";
  document.querySelectorAll(".filter-pill").forEach((b) => {
    b.classList.toggle("active", b.dataset.type === "todos");
  });
  renderCatalog();
});

el.viewGridBtn.addEventListener("click", () => applyViewMode("grid"));
el.viewListBtn.addEventListener("click", () => applyViewMode("list"));

window.addEventListener("hashchange", syncFromHash);

document.querySelectorAll(".filter-pill").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".filter-pill").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    state.activeType = btn.dataset.type;
    renderCatalog();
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
    renderDetail();
  });
});

el.backBtn.addEventListener("click", () => showCatalog(true));
el.brandHome.addEventListener("click", () => showCatalog(true));
el.copyBtn.addEventListener("click", copyCurrentText);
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
  saveNovenaProgress();
  renderDetail();
});

el.resetNovenaBtn.addEventListener("click", () => {
  const entry = state.currentEntry;
  if (!entry || entry.tipo !== "novena") return;
  state.novenaProgress[entry.id] = { completedDays: [], lastDay: 1 };
  state.activeDay = 1;
  saveNovenaProgress();
  renderDetail();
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

async function init() {
  initTheme();
  applyViewMode(state.viewMode);
  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("./sw.js").catch(() => {});
  }
  const res = await fetch("./api/v1/catalogo.json");
  const data = await res.json();
  state.catalog = data.items || [];
  updateCounts();
  populateCategories();
  renderCatalog();
  syncFromHash();
}

init();
