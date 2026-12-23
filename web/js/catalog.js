import {
  TYPE_LABELS,
  TYPE_ORDER,
  VERIFICATION_LABELS,
  VERIFICATION_ORDER,
  escapeHtml,
  formatCategory,
  normalize,
} from "./constants.js";

export function updateCounts(state) {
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

export function populateCategories(state, el) {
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

export function countDrawerFilters(state) {
  let n = 0;
  if (state.activeCategory !== "todas") n++;
  if (state.activeVerification !== "todas") n++;
  if (state.activeSeason !== "todos") n++;
  if (state.activeMode !== "todos") n++;
  return n;
}

function sortItems(state, items) {
  const list = [...items];
  const titleOf = (i) => normalize(i.titulos["es-419"] || i.titulos.la || Object.values(i.titulos)[0] || i.id);

  if (state.sortBy === "tipo") {
    list.sort(
      (a, b) => (TYPE_ORDER[a.tipo] || 9) - (TYPE_ORDER[b.tipo] || 9) || titleOf(a).localeCompare(titleOf(b)),
    );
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

export function renderCatalog(state, el, callbacks) {
  const q = normalize(state.search.trim());
  const filtered = state.catalog.filter((item) => {
    const itemMode = item.modo_contenido || "completo";
    if (state.activeType === "favoritos") {
      if (!state.favorites.has(item.id)) return false;
    } else if (state.activeType !== "todos" && item.tipo !== state.activeType) {
      return false;
    }
    if (state.activeMode !== "todos" && itemMode !== state.activeMode) {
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

    const indexed = state.searchIndex[item.id];
    if (indexed) {
      return indexed.includes(q);
    }

    const haystack = normalize(
      [
        item.id,
        TYPE_LABELS[item.tipo],
        ...Object.values(item.titulos),
        item.extracto || "",
        ...item.categorias.map(formatCategory),
        ...item.categorias,
        item.metadatos_liturgicos?.santo_o_advocacion || "",
        item.ficha_referencia?.autor || "",
      ].join(" "),
    );
    return haystack.includes(q);
  });

  const sorted = sortItems(state, filtered);
  const drawerCount = countDrawerFilters(state);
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
    card.addEventListener("click", () => callbacks.onOpen(item));
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        callbacks.onOpen(item);
      }
    });

    const cardTop = document.createElement("div");
    cardTop.className = "card-top";

    const typeLabel = document.createElement("span");
    typeLabel.className = `card-type type-${item.tipo}`;
    const isRef = (item.modo_contenido || "completo") === "referencia";
    typeLabel.textContent = isRef
      ? `${TYPE_LABELS[item.tipo] || item.tipo} · Referencia`
      : TYPE_LABELS[item.tipo] || item.tipo;

    const favBtn = document.createElement("button");
    favBtn.type = "button";
    const isFav = state.favorites.has(item.id);
    favBtn.className = `card-fav-btn ${isFav ? "active" : ""}`;
    favBtn.textContent = isFav ? "★" : "☆";
    favBtn.title = isFav ? "Quitar de favoritos" : "Guardar en favoritos";
    favBtn.setAttribute("aria-label", favBtn.title);
    favBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      callbacks.onToggleFavorite(item.id);
    });

    cardTop.append(typeLabel, favBtn);

    const title = document.createElement("h3");
    title.className = "card-title";
    title.textContent = item.titulos["es-419"] || item.titulos.la || Object.values(item.titulos)[0] || item.id;

    const langs = document.createElement("div");
    langs.className = "card-langs";
    if (isRef && item.ficha_referencia) {
      const yearPart = item.ficha_referencia.ano ? ` (${item.ficha_referencia.ano})` : "";
      langs.innerHTML = `<span>${escapeHtml(item.ficha_referencia.autor)}${escapeHtml(yearPart)}</span>`;
    } else {
      langs.innerHTML = `
        <span><em>${escapeHtml(item.titulos.la || "")}</em></span>
        <span>·</span>
        <span>${escapeHtml(item.titulos.en || "")}</span>
      `;
    }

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
    if (isRef) {
      verif.className = "verif-text verif-referencia";
      verif.textContent = "Índice de repertorio";
    } else {
      verif.className = `verif-text verif-${item.nivel_verificacion}`;
      verif.textContent = VERIFICATION_LABELS[item.nivel_verificacion] || "";
    }
    footer.appendChild(verif);
    card.appendChild(footer);

    el.cardsGrid.appendChild(card);
  }
}
