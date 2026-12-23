import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import test from "node:test";

const ROOT = resolve(process.cwd());

function listJsFilesRecursive(dir: string): string[] {
  const results: string[] = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...listJsFilesRecursive(full));
    } else if (entry.name.endsWith(".js")) {
      results.push(full);
    }
  }
  return results;
}

test("dominio puro: validator.ts y types.ts no importan módulos de E/S, red ni SQLite", () => {
  const forbidden = /\bnode:(fs|sqlite|http|https|net|child_process)\b/;
  for (const file of ["scripts/validator.ts", "scripts/types.ts"]) {
    const src = readFileSync(join(ROOT, file), "utf-8");
    assert.equal(forbidden.test(src), false, `${file} no debe depender de módulos de infraestructura.`);
  }
});

test("límite de capa UI: web/ no importa módulos de Node ni de scripts/", () => {
  const jsFiles = listJsFilesRecursive(join(ROOT, "web"));
  assert.ok(jsFiles.length >= 5, "Debe haber archivos JS modulares en web/");

  const forbidden = /\b(node:|from\s+["']\.\.\/scripts\/|require\(["']node:)/;
  for (const fullPath of jsFiles) {
    const src = readFileSync(fullPath, "utf-8");
    assert.equal(forbidden.test(src), false, `${fullPath} no debe importar código de Node ni scripts/.`);
  }
});

test("guardia anti-secretos: no hay archivos .env ni claves privadas en archivos rastreados por Git", () => {
  const tracked = execFileSync("git", ["ls-files"], { cwd: ROOT, encoding: "utf-8" })
    .split("\n")
    .filter(Boolean);

  const envFiles = tracked.filter((f) => /(^|\/)\.env($|\.)/.test(f));
  assert.deepEqual(envFiles, [], `No se deben versionar archivos .env: ${envFiles.join(", ")}`);

  const secretPatterns = [
    /-----BEGIN (RSA |EC |OPENSSH |DSA )?PRIVATE KEY-----/,
    /\bghp_[A-Za-z0-9]{36}\b/,
    /\bAIza[0-9A-Za-z\-_]{35}\b/,
    /\bsk-[A-Za-z0-9]{32,}\b/,
  ];

  for (const file of tracked) {
    if (file === "tests/architecture.test.ts") continue;
    const full = join(ROOT, file);
    if (!existsSync(full)) continue;
    const content = readFileSync(full, "utf-8");
    for (const pattern of secretPatterns) {
      assert.equal(pattern.test(content), false, `Posible secreto detectado en ${file}`);
    }
  }
});
