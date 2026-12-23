import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { FOLDERS, loadAndValidateAll } from "./loader.ts";
import type { CatalogItem, ContentMode, EntryType, VoxEntry } from "./types.ts";

const rootDir = process.cwd();
const dataDir = resolve(rootDir, "data");
const distDir = resolve(rootDir, "dist");
const apiDir = join(distDir, "api", "v1");

const { entries, errors } = loadAndValidateAll(dataDir);

if (errors.length > 0) {
  console.error("Build cancelado por errores de validación:");
  for (const err of errors) {
    console.error(`- ${err.file}: ${err.messages.join("; ")}`);
  }
  process.exit(1);
}

// Limpiar y crear carpetas de salida
rmSync(distDir, { recursive: true, force: true });
mkdirSync(apiDir, { recursive: true });

const folderByType: Record<EntryType, string> = {
  oracion: "oraciones",
  cantico: "canticos",
  novena: "novenas",
};

for (const { dir } of FOLDERS) {
  mkdirSync(join(apiDir, dir), { recursive: true });
}

function stripSchema(entry: VoxEntry): Omit<VoxEntry, "$schema"> {
  const { $schema: _ignored, ...rest } = entry;
  return rest;
}

function normalizeForSearch(str: string): string {
  return str
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

function buildSearchText(entry: VoxEntry): string {
  const parts: string[] = [
    entry.id,
    entry.tipo,
    entry.modo_contenido ?? "completo",
    ...entry.categorias,
    entry.derechos.fuente,
    entry.metadatos_liturgicos?.santo_o_advocacion ?? "",
    ...(entry.metadatos_liturgicos?.tiempos ?? []),
    ...(entry.metadatos_liturgicos?.momento_misa ?? []),
  ];

  if (entry.ficha_referencia) {
    parts.push(
      entry.ficha_referencia.autor,
      entry.ficha_referencia.editorial ?? "",
      entry.ficha_referencia.resumen,
      entry.ficha_referencia.ano ? String(entry.ficha_referencia.ano) : "",
    );
  }

  for (const tr of Object.values(entry.traducciones)) {
    parts.push(tr.titulo, tr.subtitulo ?? "");
    if ("texto" in tr && Array.isArray(tr.texto)) {
      parts.push(...tr.texto);
    }
    if ("oracion_inicial" in tr && Array.isArray(tr.oracion_inicial)) {
      parts.push(...tr.oracion_inicial);
    }
    if ("dias" in tr && Array.isArray(tr.dias)) {
      for (const day of tr.dias) {
        parts.push(day.titulo, ...(day.meditacion ?? []), ...day.oracion);
      }
    }
    if ("oracion_final" in tr && Array.isArray(tr.oracion_final)) {
      parts.push(...tr.oracion_final);
    }
  }

  return normalizeForSearch(parts.filter(Boolean).join(" "));
}

const catalogItems: CatalogItem[] = [];
const searchIndex: Record<string, string> = {};

for (const entry of entries) {
  const folder = folderByType[entry.tipo];
  const cleanEntry = stripSchema(entry);
  const endpoint = `/api/v1/${folder}/${entry.id}.json`;
  const modo: ContentMode = entry.modo_contenido ?? "completo";

  // Endpoint individual
  writeFileSync(
    join(apiDir, folder, `${entry.id}.json`),
    JSON.stringify(cleanEntry, null, 2) + "\n",
    "utf-8",
  );

  const titulos: Record<string, string> = {};
  for (const [lang, tr] of Object.entries(entry.traducciones)) {
    titulos[lang] = tr.titulo;
  }

  let rawFirst = "";
  if (modo === "referencia") {
    rawFirst = entry.ficha_referencia?.resumen ?? "";
  } else {
    const esTr = entry.traducciones["es-419"] || entry.traducciones.la;
    rawFirst =
      entry.tipo === "novena"
        ? (esTr as { oracion_inicial: string[] }).oracion_inicial?.[0] || ""
        : (esTr as { texto: string[] }).texto?.[0] || "";
  }
  const singleLine = rawFirst.replace(/\s+/g, " ").trim();
  const extracto = singleLine.length > 125 ? `${singleLine.slice(0, 122).trim()}…` : singleLine;

  catalogItems.push({
    id: entry.id,
    tipo: entry.tipo,
    modo_contenido: modo,
    categorias: entry.categorias,
    idiomas: Object.keys(entry.traducciones),
    titulos,
    extracto,
    licencia: entry.derechos.licencia,
    nivel_verificacion: entry.derechos.nivel_verificacion,
    fuente: entry.derechos.fuente,
    metadatos_liturgicos: entry.metadatos_liturgicos,
    ficha_referencia: entry.ficha_referencia,
    endpoint,
  });

  searchIndex[entry.id] = buildSearchText(entry);
}

// Colecciones por tipo
for (const { dir, tipo } of FOLDERS) {
  const subset = entries.filter((e) => e.tipo === tipo).map(stripSchema);
  writeFileSync(
    join(apiDir, `${dir}.json`),
    JSON.stringify({ total: subset.length, items: subset }, null, 2) + "\n",
    "utf-8",
  );
}

// Catálogo maestro e índice
const catalogPayload = {
  proyecto: "Vox Ecclesiae",
  api_version: "v1",
  generado_en: new Date().toISOString(),
  totales: {
    total: entries.length,
    oraciones: entries.filter((e) => e.tipo === "oracion").length,
    canticos: entries.filter((e) => e.tipo === "cantico").length,
    novenas: entries.filter((e) => e.tipo === "novena").length,
    referencias: entries.filter((e) => (e.modo_contenido ?? "completo") === "referencia").length,
  },
  items: catalogItems,
};

writeFileSync(
  join(apiDir, "catalogo.json"),
  JSON.stringify(catalogPayload, null, 2) + "\n",
  "utf-8",
);

// Índice ligero de búsqueda de texto completo
writeFileSync(
  join(apiDir, "search-index.json"),
  JSON.stringify(
    {
      api_version: "v1",
      generado_en: catalogPayload.generado_en,
      entries: searchIndex,
    },
    null,
    2,
  ) + "\n",
  "utf-8",
);

// Paquete completo para uso offline
writeFileSync(
  join(apiDir, "all.json"),
  JSON.stringify(
    {
      proyecto: "Vox Ecclesiae",
      api_version: "v1",
      generado_en: catalogPayload.generado_en,
      items: entries.map(stripSchema),
    },
    null,
    2,
  ) + "\n",
  "utf-8",
);

// Generar base de datos SQLite portable
const dbPath = join(distDir, "vox-ecclesiae.db");
const db = new DatabaseSync(dbPath);

db.exec(`
  CREATE TABLE entries (
    id TEXT PRIMARY KEY,
    tipo TEXT NOT NULL,
    modo_contenido TEXT NOT NULL,
    licencia TEXT NOT NULL,
    nivel_verificacion TEXT NOT NULL,
    imprimatur TEXT,
    fuente TEXT NOT NULL,
    notas_derechos TEXT,
    categorias_json TEXT NOT NULL,
    metadatos_json TEXT,
    recursos_json TEXT,
    ficha_referencia_json TEXT
  );

  CREATE TABLE translations (
    entry_id TEXT NOT NULL,
    idioma TEXT NOT NULL,
    titulo TEXT NOT NULL,
    subtitulo TEXT,
    contenido_json TEXT NOT NULL,
    fuente_traduccion TEXT,
    PRIMARY KEY (entry_id, idioma),
    FOREIGN KEY (entry_id) REFERENCES entries(id)
  );

  CREATE INDEX idx_entries_tipo ON entries(tipo);
  CREATE INDEX idx_entries_modo ON entries(modo_contenido);
  CREATE INDEX idx_entries_verificacion ON entries(nivel_verificacion);
  CREATE INDEX idx_translations_idioma ON translations(idioma);
`);

const insertEntry = db.prepare(`
  INSERT INTO entries (id, tipo, modo_contenido, licencia, nivel_verificacion, imprimatur, fuente, notas_derechos, categorias_json, metadatos_json, recursos_json, ficha_referencia_json)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
`);

const insertTranslation = db.prepare(`
  INSERT INTO translations (entry_id, idioma, titulo, subtitulo, contenido_json, fuente_traduccion)
  VALUES (?, ?, ?, ?, ?, ?)
`);

for (const entry of entries) {
  const modo: ContentMode = entry.modo_contenido ?? "completo";
  insertEntry.run(
    entry.id,
    entry.tipo,
    modo,
    entry.derechos.licencia,
    entry.derechos.nivel_verificacion,
    entry.derechos.imprimatur ?? null,
    entry.derechos.fuente,
    entry.derechos.notas ?? null,
    JSON.stringify(entry.categorias),
    entry.metadatos_liturgicos ? JSON.stringify(entry.metadatos_liturgicos) : null,
    entry.recursos ? JSON.stringify(entry.recursos) : null,
    entry.ficha_referencia ? JSON.stringify(entry.ficha_referencia) : null,
  );

  for (const [lang, tr] of Object.entries(entry.traducciones)) {
    let content: Record<string, unknown> = {};
    if (modo === "referencia") {
      content = { referencia: true };
    } else if (entry.tipo === "novena") {
      content = {
        oracion_inicial: (tr as { oracion_inicial: string[] }).oracion_inicial,
        dias: (tr as { dias: unknown[] }).dias,
        oracion_final: (tr as { oracion_final: string[] }).oracion_final,
      };
    } else {
      content = {
        texto: (tr as { texto: string[] }).texto,
      };
    }

    insertTranslation.run(
      entry.id,
      lang,
      tr.titulo,
      tr.subtitulo ?? null,
      JSON.stringify(content),
      "fuente_traduccion" in tr ? (tr.fuente_traduccion ?? null) : null,
    );
  }
}

db.close();

// Copiar interfaz web (PWA) si existe
const webDir = resolve(rootDir, "web");
if (existsSync(webDir)) {
  cpSync(webDir, distDir, { recursive: true });
}

console.log(`Build completado en dist/:`);
console.log(
  `- API estática: dist/api/v1/ (${entries.length} endpoints + catalogo.json + search-index.json + all.json)`,
);
console.log(`- Base SQLite:  dist/vox-ecclesiae.db`);
if (existsSync(webDir)) {
  console.log(`- Web / PWA:    dist/index.html`);
}
