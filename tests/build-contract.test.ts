import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { DatabaseSync } from "node:sqlite";
import test from "node:test";
import { loadAndValidateAll } from "../scripts/loader.ts";

const ROOT = resolve(process.cwd());
const DATA_DIR = join(ROOT, "data");
const DIST_DIR = join(ROOT, "dist");

test("build genera API estática y base SQLite coherentes con data/", () => {
  const { entries, errors } = loadAndValidateAll(DATA_DIR);
  assert.deepEqual(errors, [], `Errores inesperados en data/: ${JSON.stringify(errors)}`);
  assert.ok(entries.length > 0, "data/ debe contener al menos una entrada.");

  execFileSync(process.execPath, ["--experimental-strip-types", "scripts/build.ts"], {
    cwd: ROOT,
    stdio: "pipe",
  });

  // 1. Contrato API estática
  const catalogPath = join(DIST_DIR, "api", "v1", "catalogo.json");
  assert.equal(existsSync(catalogPath), true, "Debe existir dist/api/v1/catalogo.json");

  const catalog = JSON.parse(readFileSync(catalogPath, "utf-8")) as {
    api_version: string;
    totales: { total: number; oraciones: number; canticos: number; novenas: number };
    items: Array<{ id: string; endpoint: string }>;
  };

  assert.equal(catalog.api_version, "v1");
  assert.equal(catalog.totales.total, entries.length);
  assert.equal(catalog.items.length, entries.length);

  for (const item of catalog.items) {
    const endpointFile = join(DIST_DIR, item.endpoint.replace(/^\//, ""));
    assert.equal(existsSync(endpointFile), true, `Falta el endpoint generado: ${item.endpoint}`);
  }

  // 1b. Índice de búsqueda de texto completo
  const searchIndexPath = join(DIST_DIR, "api", "v1", "search-index.json");
  assert.equal(existsSync(searchIndexPath), true, "Debe existir dist/api/v1/search-index.json");
  const searchIndex = JSON.parse(readFileSync(searchIndexPath, "utf-8")) as {
    entries: Record<string, string>;
  };
  assert.equal(Object.keys(searchIndex.entries).length, entries.length);
  assert.ok(searchIndex.entries["salve-regina"]?.includes("valle de lagrimas"));
  assert.ok(searchIndex.entries["dios-es-fiel-taule"]?.includes("alberto taule"));

  // 2. Contrato SQLite
  const dbPath = join(DIST_DIR, "vox-ecclesiae.db");
  assert.equal(existsSync(dbPath), true, "Debe existir dist/vox-ecclesiae.db");

  const db = new DatabaseSync(dbPath);
  try {
    const entryCount = (db.prepare("SELECT COUNT(*) as n FROM entries").get() as { n: number }).n;
    const expectedTranslations = entries.reduce(
      (sum, e) => sum + Object.keys(e.traducciones).length,
      0,
    );
    const transCount = (db.prepare("SELECT COUNT(*) as n FROM translations").get() as { n: number }).n;

    assert.equal(entryCount, entries.length);
    assert.equal(transCount, expectedTranslations);

    const indexes = (
      db.prepare("SELECT name FROM sqlite_master WHERE type = 'index'").all() as Array<{ name: string }>
    ).map((r) => r.name);
    assert.ok(indexes.includes("idx_entries_tipo"));
    assert.ok(indexes.includes("idx_entries_modo"));
    assert.ok(indexes.includes("idx_entries_verificacion"));
    assert.ok(indexes.includes("idx_translations_idioma"));
  } finally {
    db.close();
  }
});
