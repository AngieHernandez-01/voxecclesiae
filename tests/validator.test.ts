import assert from "node:assert/strict";
import test from "node:test";
import { validateEntry } from "../scripts/validator.ts";

function makeValidPrayer() {
  return {
    id: "oratio-test",
    tipo: "oracion",
    categorias: ["basicas"],
    derechos: {
      licencia: "dominio-publico",
      nivel_verificacion: "oficial-liturgico",
      fuente: "Fuente oficial de prueba",
    },
    traducciones: {
      la: { titulo: "Oratio Test", texto: ["Linea 1.", "Linea 2."] },
      "es-419": {
        titulo: "Oración Prueba",
        texto: ["Línea 1.", "Línea 2."],
        fuente_traduccion: "Traducción tradicional (dominio público)",
      },
      en: {
        titulo: "Test Prayer",
        texto: ["Line 1.", "Line 2."],
        fuente_traduccion: "Traditional English translation (public domain)",
      },
    },
  };
}

function makeValidNovena() {
  const makeDays = (prefix: string) =>
    Array.from({ length: 9 }, (_, i) => ({
      dia: i + 1,
      titulo: `${prefix} ${i + 1}`,
      oracion: [`${prefix} oracion ${i + 1}`],
    }));

  return {
    id: "novena-test",
    tipo: "novena",
    categorias: ["novena-fija"],
    derechos: {
      licencia: "cc0",
      nivel_verificacion: "borrador-por-revisar",
      fuente: "Borrador de prueba",
    },
    traducciones: {
      la: {
        titulo: "Novena Test",
        oracion_inicial: ["Initium."],
        dias: makeDays("Dies"),
        oracion_final: ["Finis."],
      },
      "es-419": {
        titulo: "Novena de Prueba",
        oracion_inicial: ["Inicio."],
        dias: makeDays("Día"),
        oracion_final: ["Fin."],
        fuente_traduccion: "Texto hecho para prueba (CC0)",
      },
      en: {
        titulo: "Test Novena",
        oracion_inicial: ["Opening."],
        dias: makeDays("Day"),
        oracion_final: ["Closing."],
        fuente_traduccion: "Test text (CC0)",
      },
    },
  };
}

test("acepta una oración válida", () => {
  const res = validateEntry(makeValidPrayer(), "oratio-test", "oracion");
  assert.equal(res.valid, true, res.errors.join("; "));
});

test("rechaza oración con párrafos desalineados entre idiomas", () => {
  const prayer = makeValidPrayer();
  prayer.traducciones["es-419"].texto = ["Solo un párrafo."];
  const res = validateEntry(prayer, "oratio-test", "oracion");
  assert.equal(res.valid, false);
  assert.ok(res.errors.some((e) => e.includes("alineados")));
});

test("rechaza traducción no latina sin fuente_traduccion", () => {
  const prayer = makeValidPrayer();
  delete (prayer.traducciones.en as Record<string, unknown>).fuente_traduccion;
  const res = validateEntry(prayer, "oratio-test", "oracion");
  assert.equal(res.valid, false);
  assert.ok(res.errors.some((e) => e.includes("fuente_traduccion")));
});

test("rechaza nivel aprobado-imprimatur sin derechos.imprimatur", () => {
  const prayer = makeValidPrayer();
  prayer.derechos.nivel_verificacion = "aprobado-imprimatur";
  const res = validateEntry(prayer, "oratio-test", "oracion");
  assert.equal(res.valid, false);
  assert.ok(res.errors.some((e) => e.includes("derechos.imprimatur")));
});

test("acepta nivel aprobado-imprimatur cuando incluye derechos.imprimatur", () => {
  const prayer = makeValidPrayer();
  prayer.derechos.nivel_verificacion = "aprobado-imprimatur";
  (prayer.derechos as Record<string, unknown>).imprimatur = "Arzobispado de Prueba, 1954";
  const res = validateEntry(prayer, "oratio-test", "oracion");
  assert.equal(res.valid, true, res.errors.join("; "));
});

test("acepta una novena válida y rechaza desalineación en oracion_inicial o días", () => {
  const validRes = validateEntry(makeValidNovena(), "novena-test", "novena");
  assert.equal(validRes.valid, true, validRes.errors.join("; "));

  const badNovena = makeValidNovena();
  badNovena.traducciones.en.oracion_inicial.push("Extra paragraph.");
  badNovena.traducciones["es-419"].dias[2].oracion.push("Extra día 3.");
  const badRes = validateEntry(badNovena, "novena-test", "novena");
  assert.equal(badRes.valid, false);
  assert.ok(badRes.errors.some((e) => e.includes("oracion_inicial")));
  assert.ok(badRes.errors.some((e) => e.includes("dias[2].oracion")));
});

test("rechaza id que no coincide con el nombre del archivo", () => {
  const res = validateEntry(makeValidPrayer(), "otro-id", "oracion");
  assert.equal(res.valid, false);
  assert.ok(res.errors.some((e) => e.includes("debe coincidir")));
});

test("acepta ficha de referencia sin texto protegido y rechaza texto en referencia", () => {
  const ref = {
    id: "canto-ref-test",
    tipo: "cantico",
    modo_contenido: "referencia",
    categorias: ["cuaresma"],
    derechos: {
      licencia: "derechos-reservados",
      nivel_verificacion: "traduccion-tradicional",
      fuente: "Editorial de prueba",
    },
    ficha_referencia: {
      autor: "Autor de Prueba",
      ano: 1982,
      resumen: "Resumen litúrgico propio sin reproducir la letra.",
    },
    traducciones: {
      "es-419": { titulo: "Canto de Prueba" },
    },
  };
  const ok = validateEntry(ref, "canto-ref-test", "cantico");
  assert.equal(ok.valid, true, ok.errors.join("; "));

  const badRef = structuredClone(ref);
  (badRef.traducciones["es-419"] as Record<string, unknown>).texto = ["Letra protegida"];
  const fail = validateEntry(badRef, "canto-ref-test", "cantico");
  assert.equal(fail.valid, false);
  assert.ok(fail.errors.some((e) => e.includes("no debe incluir texto completo")));
});

test("rechaza licencia derechos-reservados en entradas de texto completo", () => {
  const prayer = makeValidPrayer();
  prayer.derechos.licencia = "derechos-reservados";
  const res = validateEntry(prayer, "oratio-test", "oracion");
  assert.equal(res.valid, false);
  assert.ok(res.errors.some((e) => e.includes("derechos-reservados")));
});
