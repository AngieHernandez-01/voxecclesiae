const FOLDER_BY_TYPE = {
  oracion: "oraciones",
  cantico: "canticos",
  novena: "novenas",
};

const themeToggle = document.getElementById("theme-toggle");
const themeIcon = document.getElementById("theme-icon");

function applyTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  localStorage.setItem("vox-theme", theme);
  themeIcon.textContent = theme === "dark" ? "☀" : "☾";
}

applyTheme(
  localStorage.getItem("vox-theme") ||
    (window.matchMedia?.("(prefers-color-scheme: dark)").matches ? "dark" : "light"),
);

themeToggle.addEventListener("click", () => {
  applyTheme(document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark");
});

const fTipo = document.getElementById("f-tipo");
const fId = document.getElementById("f-id");
const fCategorias = document.getElementById("f-categorias");
const fVerificacion = document.getElementById("f-verificacion");
const fLicencia = document.getElementById("f-licencia");
const fSanto = document.getElementById("f-santo");
const fFuente = document.getElementById("f-fuente");
const fImprimatur = document.getElementById("f-imprimatur");
const fPartitura = document.getElementById("f-partitura");
const fNotas = document.getElementById("f-notas");

const textSection = document.getElementById("text-editor-section");
const novenaSection = document.getElementById("novena-editor-section");
const novenaDaysContainer = document.getElementById("novena-days-editor");
const alignmentPill = document.getElementById("alignment-pill");
const targetPathHint = document.getElementById("target-path-hint");
const validationBox = document.getElementById("validation-box");
const jsonPreview = document.getElementById("json-preview");

// Crear los 9 días desplegables para novenas
for (let d = 1; d <= 9; d++) {
  const details = document.createElement("details");
  details.className = "day-accordion";
  if (d === 1) details.open = true;
  details.innerHTML = `
    <summary>Día ${d}</summary>
    <div class="lang-cols">
      <div class="lang-box">
        <input id="nd-la-t-${d}" type="text" placeholder="Dies ${d} — Título (la)" />
        <textarea id="nd-la-o-${d}" rows="3" placeholder="Oración del día ${d} (la)..."></textarea>
      </div>
      <div class="lang-box">
        <input id="nd-es-t-${d}" type="text" placeholder="Día ${d} — Título (es-419)" />
        <textarea id="nd-es-o-${d}" rows="3" placeholder="Oración del día ${d} (es-419)..."></textarea>
      </div>
      <div class="lang-box">
        <input id="nd-en-t-${d}" type="text" placeholder="Day ${d} — Title (en)" />
        <textarea id="nd-en-o-${d}" rows="3" placeholder="Day ${d} prayer (en)..."></textarea>
      </div>
    </div>
  `;
  novenaDaysContainer.appendChild(details);
}

function slugify(str) {
  return (str || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function splitParagraphs(raw) {
  return (raw || "")
    .trim()
    .split(/\n\s*\n+/)
    .map((p) => p.trim())
    .filter(Boolean);
}

function buildPayload() {
  const tipo = fTipo.value;
  const id = fId.value.trim();
  const categorias = fCategorias.value
    .split(",")
    .map((c) => slugify(c))
    .filter(Boolean);

  const derechos = {
    licencia: fLicencia.value,
    nivel_verificacion: fVerificacion.value,
    fuente: fFuente.value.trim(),
  };
  if (fImprimatur.value.trim()) derechos.imprimatur = fImprimatur.value.trim();
  if (fNotas.value.trim()) derechos.notas = fNotas.value.trim();

  const payload = {
    $schema: "../../schema/entry.schema.json",
    id,
    tipo,
    categorias,
    metadatos_liturgicos: {
      tiempos: ["todo-el-ano"],
    },
    derechos,
  };

  if (fSanto.value.trim()) {
    payload.metadatos_liturgicos.santo_o_advocacion = fSanto.value.trim();
  }

  if (fPartitura.value.trim()) {
    payload.recursos = { partitura_url: fPartitura.value.trim() };
  }

  if (tipo === "novena") {
    const buildLangNovena = (prefix) => ({
      titulo: document.getElementById(`n-${prefix}-titulo`).value.trim(),
      oracion_inicial: splitParagraphs(document.getElementById(`n-${prefix}-ini`).value),
      dias: Array.from({ length: 9 }, (_, idx) => {
        const d = idx + 1;
        return {
          dia: d,
          titulo: document.getElementById(`nd-${prefix}-t-${d}`).value.trim(),
          oracion: splitParagraphs(document.getElementById(`nd-${prefix}-o-${d}`).value),
        };
      }),
      oracion_final: splitParagraphs(document.getElementById(`n-${prefix}-fin`).value),
    });

    payload.traducciones = {
      la: buildLangNovena("la"),
      "es-419": buildLangNovena("es"),
      en: buildLangNovena("en"),
    };
  } else {
    payload.traducciones = {
      la: {
        titulo: document.getElementById("t-la-titulo").value.trim(),
        texto: splitParagraphs(document.getElementById("t-la-texto").value),
      },
      "es-419": {
        titulo: document.getElementById("t-es-titulo").value.trim(),
        texto: splitParagraphs(document.getElementById("t-es-texto").value),
      },
      en: {
        titulo: document.getElementById("t-en-titulo").value.trim(),
        texto: splitParagraphs(document.getElementById("t-en-texto").value),
      },
    };
  }

  return payload;
}

function validatePayload(p) {
  const errs = [];
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(p.id)) {
    errs.push("El ID es obligatorio y debe estar en kebab-case (ej. regina-caeli).");
  }
  if (!p.categorias.length) errs.push("Agrega al menos una categoría.");
  if (!p.derechos.fuente || p.derechos.fuente.length < 3) {
    errs.push("Indica la fuente oficial en el campo 'Fuente oficial'.");
  }

  if (p.tipo === "novena") {
    for (const lang of ["la", "es-419", "en"]) {
      const tr = p.traducciones[lang];
      if (!tr.titulo) errs.push(`Falta el título de la novena en '${lang}'.`);
      if (!tr.oracion_inicial.length) errs.push(`Falta la oración inicial en '${lang}'.`);
      if (!tr.oracion_final.length) errs.push(`Falta la oración final en '${lang}'.`);
      const missingDays = tr.dias.filter((d) => !d.titulo || !d.oracion.length).map((d) => d.dia);
      if (missingDays.length) {
        errs.push(`Faltan título u oración en '${lang}' para los días: ${missingDays.join(", ")}.`);
      }
    }
  } else {
    const counts = {};
    for (const lang of ["la", "es-419", "en"]) {
      const tr = p.traducciones[lang];
      if (!tr.titulo) errs.push(`Falta el título en '${lang}'.`);
      if (!tr.texto.length) errs.push(`Falta el texto en '${lang}'.`);
      counts[lang] = tr.texto.length;
    }
    const vals = Object.values(counts);
    const allSame = new Set(vals).size === 1;
    if (vals.every((v) => v > 0) && allSame) {
      alignmentPill.className = "badge verif-oficial-liturgico";
      alignmentPill.textContent = `✓ Alineado (${counts.la} párrafos en los 3 idiomas)`;
    } else if (vals.some((v) => v > 0)) {
      alignmentPill.className = "badge verif-borrador-por-revisar";
      alignmentPill.textContent = `⚠ Párrafos: la=${counts.la}, es-419=${counts["es-419"]}, en=${counts.en}`;
      if (!allSame) {
        errs.push(
          `Los párrafos deben estar alineados en los 3 idiomas (la=${counts.la}, es-419=${counts["es-419"]}, en=${counts.en}).`,
        );
      }
    } else {
      alignmentPill.className = "badge neutral";
      alignmentPill.textContent = "Sin texto aún";
    }
  }

  return errs;
}

function update() {
  const tipo = fTipo.value;
  textSection.classList.toggle("hidden", tipo === "novena");
  novenaSection.classList.toggle("hidden", tipo !== "novena");

  const payload = buildPayload();
  const errs = validatePayload(payload);
  const folder = FOLDER_BY_TYPE[tipo];
  const fileName = `${payload.id || "nueva-entrada"}.json`;
  targetPathHint.innerHTML = `Ruta destino: <code>data/${folder}/${fileName}</code> (luego ejecuta <code>npm run check</code>)`;

  if (errs.length === 0) {
    validationBox.className = "validation-box ok";
    validationBox.textContent = "✓ Estructura válida y lista para descargar y guardar en data/.";
  } else {
    validationBox.className = "validation-box warn";
    validationBox.innerHTML = `<strong>Pendiente antes de guardar:</strong><ul>${errs
      .map((e) => `<li>${e}</li>`)
      .join("")}</ul>`;
  }

  jsonPreview.textContent = JSON.stringify(payload, null, 2);
}

document.getElementById("gen-id-btn").addEventListener("click", () => {
  const source =
    fTipo.value === "novena"
      ? document.getElementById("n-es-titulo").value || document.getElementById("n-la-titulo").value
      : document.getElementById("t-la-titulo").value || document.getElementById("t-es-titulo").value;
  if (source) {
    fId.value = slugify(source);
    update();
  }
});

document.getElementById("copy-json-btn").addEventListener("click", () => {
  navigator.clipboard?.writeText(jsonPreview.textContent + "\n").then(() => {
    const btn = document.getElementById("copy-json-btn");
    const prev = btn.textContent;
    btn.textContent = "¡Copiado!";
    setTimeout(() => (btn.textContent = prev), 1500);
  });
});

document.getElementById("download-json-btn").addEventListener("click", () => {
  const payload = buildPayload();
  const fileName = `${payload.id || "nueva-entrada"}.json`;
  const blob = new Blob([JSON.stringify(payload, null, 2) + "\n"], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = fileName;
  a.click();
  URL.revokeObjectURL(a.href);
});

document.getElementById("editor-form").addEventListener("input", update);
fTipo.addEventListener("change", update);

update();
