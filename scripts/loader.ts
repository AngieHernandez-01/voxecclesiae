import { readdirSync, readFileSync } from "node:fs";
import { basename, join } from "node:path";
import type { EntryType, VoxEntry } from "./types.ts";
import { validateEntry } from "./validator.ts";

export const FOLDERS: Array<{ dir: string; tipo: EntryType }> = [
  { dir: "oraciones", tipo: "oracion" },
  { dir: "canticos", tipo: "cantico" },
  { dir: "novenas", tipo: "novena" },
];

export interface LoadResult {
  entries: VoxEntry[];
  errors: Array<{ file: string; messages: string[] }>;
}

export function loadAndValidateAll(dataDir: string): LoadResult {
  const entries: VoxEntry[] = [];
  const errors: Array<{ file: string; messages: string[] }> = [];
  const seenIds = new Set<string>();

  for (const { dir, tipo } of FOLDERS) {
    const folderPath = join(dataDir, dir);
    let files: string[] = [];
    try {
      files = readdirSync(folderPath)
        .filter((f) => f.endsWith(".json"))
        .sort();
    } catch (err) {
      if ((err as NodeJS.ErrnoException).code === "ENOENT") {
        continue;
      }
      errors.push({
        file: dir,
        messages: [`Error al leer carpeta '${dir}': ${(err as Error).message}`],
      });
      continue;
    }

    for (const file of files) {
      const fullPath = join(folderPath, file);
      const expectedId = basename(file, ".json");
      try {
        const content = readFileSync(fullPath, "utf-8");
        const parsed = JSON.parse(content) as unknown;
        const result = validateEntry(parsed, expectedId, tipo);

        if (!result.valid || !result.entry) {
          errors.push({ file: `${dir}/${file}`, messages: result.errors });
          continue;
        }

        if (seenIds.has(result.entry.id)) {
          errors.push({
            file: `${dir}/${file}`,
            messages: [`ID duplicado en la base de datos: '${result.entry.id}'.`],
          });
          continue;
        }

        seenIds.add(result.entry.id);
        entries.push(result.entry);
      } catch (err) {
        errors.push({
          file: `${dir}/${file}`,
          messages: [`Error al leer o parsear JSON: ${(err as Error).message}`],
        });
      }
    }
  }

  return { entries, errors };
}
