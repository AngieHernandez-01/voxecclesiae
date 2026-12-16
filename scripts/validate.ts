import { resolve } from "node:path";
import { loadAndValidateAll } from "./loader.ts";

const dataDir = resolve(process.cwd(), "data");
const { entries, errors } = loadAndValidateAll(dataDir);

if (errors.length > 0) {
  console.error("Se encontraron errores de validación:\n");
  for (const err of errors) {
    console.error(`- ${err.file}`);
    for (const msg of err.messages) {
      console.error(`    * ${msg}`);
    }
  }
  process.exit(1);
}

const counts = {
  oracion: entries.filter((e) => e.tipo === "oracion").length,
  cantico: entries.filter((e) => e.tipo === "cantico").length,
  novena: entries.filter((e) => e.tipo === "novena").length,
};

console.log(
  `Validación exitosa: ${entries.length} registros verificados ` +
    `(${counts.oracion} oraciones, ${counts.cantico} cánticos, ${counts.novena} novenas).`,
);
