import {
  LANG_LABELS,
  LICENSE_LABELS,
  MASS_MOMENT_LABELS,
  SEASON_LABELS,
  TYPE_LABELS,
  VERIFICATION_LABELS,
  escapeHtml,
  formatCategory,
} from "./constants.js";
import { saveNovenaProgress } from "./storage.js";

export function getActiveLangs(state) {
  if (!state.currentEntry) return [];
  const available = Object.keys(state.currentEntry.traducciones);
  if (state.colMode === 3) {
    return ["la", "es-419", "en"].filter((l) => available.includes(l));
  }
  const valid = state.selectedLangs.filter((l) => available.includes(l));
  return valid.slice(0, state.colMode);
}

export function renderDetailFavButton(state, el) {
  if (!state.currentEntry) return;
  const isFav = state.favorites.has(state.currentEntry.id);
  el.detailFavBtn.classList.toggle("active", isFav);
  el.detailFavBtn.textContent = isFav ? "★ En favoritos" : "☆ Favorito";
}

function renderLangPicker(state, el, onRerender) {
  const entry = state.currentEntry;
  if (!entry || entry.modo_contenido === "referencia" || state.colMode === 3) {
    el.langPicker.classList.add("hidden");
    return;
  }

  el.langPicker.classList.remove("hidden");
  el.langPicker.innerHTML = "";
  const available = Object.keys(entry.traducciones);
  const active = getActiveLangs(state);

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
      onRerender();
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
      const cell = document.createElement("div");
      cell.className = "verse-cell";
      if (langs.length > 1) {
        const tag = document.createElement("span");
        tag.className = "mobile-lang-tag";
        tag.textContent = LANG_LABELS[lang] || lang;
        cell.appendChild(tag);
      }
      const p = document.createElement("p");
      p.className = `verse ${lang === "la" ? "latin" : ""}`;
      p.textContent = (paragraphsByLang[lang] || [])[i] || "";
      cell.appendChild(p);
      row.appendChild(cell);
    }
    wrap.appendChild(row);
    frag.appendChild(wrap);
  }
  return frag;
}

function renderReferenceBody(entry, container) {
  const ref = entry.ficha_referencia || {};
  const meta = entry.metadatos_liturgicos || {};
  const box = document.createElement("div");
  box.className = "reference-card";

  const rows = [];
  if (ref.autor) rows.push(["Autor / Compositor", ref.autor]);
  if (ref.ano) rows.push(["Año", String(ref.ano)]);
  if (ref.editorial) rows.push(["Editorial / Derechos", ref.editorial]);
  if (meta.tiempos?.length) {
    rows.push(["Tiempo litúrgico", meta.tiempos.map((t) => SEASON_LABELS[t] || t).join(", ")]);
  }
  if (meta.momento_misa?.length) {
    rows.push(["Momento de la Misa", meta.momento_misa.map((m) => MASS_MOMENT_LABELS[m] || m).join(", ")]);
  }

  const dl = document.createElement("dl");
  dl.className = "reference-meta";
  for (const [label, value] of rows) {
    const dt = document.createElement("dt");
    dt.textContent = label;
    const dd = document.createElement("dd");
    dd.textContent = value;
    dl.append(dt, dd);
  }

  const summary = document.createElement("p");
  summary.className = "reference-summary";
  summary.textContent = ref.resumen || "";

  const notice = document.createElement("p");
  notice.className = "reference-notice";
  notice.textContent =
    "Esta entrada es una ficha de índice de repertorio: Vox Ecclesiae no reproduce la letra ni la partitura para respetar los derechos de autor.";

  box.append(dl, summary, notice);

  if (ref.enlace_oficial_url) {
    const link = document.createElement("a");
    link.className = "action-btn";
    link.href = ref.enlace_oficial_url;
    link.target = "_blank";
    link.rel = "noopener";
    link.textContent = "Ver ficha y partitura en editorial oficial ↗";
    box.appendChild(link);
  }

  container.appendChild(box);
}

export function renderDetail(state, el) {
  const entry = state.currentEntry;
  if (!entry) return;

  const isRef = entry.modo_contenido === "referencia";
  el.viewerControls.classList.toggle("hidden", isRef);
  el.copyBtn.classList.toggle("hidden", isRef);

  renderLangPicker(state, el, () => renderDetail(state, el));
  renderDetailFavButton(state, el);

  el.detailBadges.innerHTML = "";
  const typeBadge = document.createElement("span");
  typeBadge.className = `badge type-${entry.tipo}`;
  typeBadge.textContent = TYPE_LABELS[entry.tipo] || entry.tipo;
  el.detailBadges.appendChild(typeBadge);

  if (isRef) {
    const rb = document.createElement("span");
    rb.className = "badge neutral";
    rb.textContent = "Ficha de referencia";
    el.detailBadges.appendChild(rb);
  } else if (entry.derechos.nivel_verificacion) {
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

  const firstTr = entry.traducciones["es-419"] || entry.traducciones.la || Object.values(entry.traducciones)[0];
  el.detailTitle.textContent = firstTr?.titulo || entry.id;
  el.detailSubtitle.textContent = firstTr?.subtitulo || entry.metadatos_liturgicos?.santo_o_advocacion || "";

  el.comparatorBody.innerHTML = "";

  if (isRef) {
    el.novenaProgressBar.classList.add("hidden");
    el.novenaDaysBar.classList.add("hidden");
    el.comparatorBody.classList.add("single-col");
    renderReferenceBody(entry, el.comparatorBody);
  } else {
    const langs = getActiveLangs(state);
    el.comparatorBody.classList.toggle("single-col", langs.length === 1);

    const titlesByLang = {};
    for (const l of langs) {
      titlesByLang[l] = entry.traducciones[l]?.titulo || "";
    }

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
          saveNovenaProgress(state.novenaProgress);
          const hash = `#novena/${entry.id}/dia-${d}`;
          if (window.location.hash !== hash) {
            history.replaceState(null, "", hash);
          }
          renderDetail(state, el);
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

export function copyCurrentText(state, el) {
  const entry = state.currentEntry;
  if (!entry || entry.modo_contenido === "referencia") return;
  const langs = getActiveLangs(state);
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
