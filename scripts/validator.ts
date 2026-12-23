import type {
  EntryType,
  LicenseType,
  LiturgicalSeason,
  MassMoment,
  VerificationLevel,
  VoxEntry,
} from "./types.ts";

const REQUIRED_LANGS = ["la", "es-419", "en"] as const;
const VALID_TYPES = new Set<EntryType>(["oracion", "cantico", "novena"]);
const VALID_LICENSES = new Set<LicenseType>([
  "dominio-publico",
  "cc0",
  "cc-by",
  "cc-by-sa",
  "uso-pastoral-no-comercial",
  "derechos-reservados",
]);
const VALID_VERIFICATIONS = new Set<VerificationLevel>([
  "oficial-liturgico",
  "aprobado-imprimatur",
  "traduccion-tradicional",
  "borrador-por-revisar",
]);
const VALID_SEASONS = new Set<LiturgicalSeason>([
  "adviento",
  "navidad",
  "cuaresma",
  "semana-santa",
  "pascua",
  "ordinario",
  "todo-el-ano",
]);
const VALID_MOMENTS = new Set<MassMoment>([
  "entrada",
  "ofertorio",
  "comunion",
  "salida",
  "adoracion",
  "general",
]);

const ID_RE = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const LANG_RE = /^[a-z]{2}(-[A-Z0-9]{2,4})?$/;
const FEAST_RE = /^((0[1-9]|1[0-2])-(0[1-9]|[12][0-9]|3[01])|movil)$/;

function isNonEmptyString(val: unknown): val is string {
  return typeof val === "string" && val.trim().length > 0;
}

function isStringArray(val: unknown, minLen = 1): val is string[] {
  return Array.isArray(val) && val.length >= minLen && val.every(isNonEmptyString);
}

export function validateEntry(
  raw: unknown,
  expectedId: string,
  expectedType: EntryType,
): { valid: boolean; errors: string[]; entry?: VoxEntry } {
  const errors: string[] = [];

  if (typeof raw !== "object" || raw === null || Array.isArray(raw)) {
    return { valid: false, errors: ["El archivo JSON debe contener un objeto raíz."] };
  }

  const obj = raw as Record<string, unknown>;

  if (!isNonEmptyString(obj.id) || !ID_RE.test(obj.id)) {
    errors.push("El campo 'id' debe estar en formato kebab-case (ej. 'ave-maria').");
  } else if (obj.id !== expectedId) {
    errors.push(`El campo 'id' ('${obj.id}') debe coincidir con el nombre del archivo ('${expectedId}').`);
  }

  if (typeof obj.tipo !== "string" || !VALID_TYPES.has(obj.tipo as EntryType)) {
    errors.push("El campo 'tipo' debe ser 'oracion', 'cantico' o 'novena'.");
  } else if (obj.tipo !== expectedType) {
    errors.push(`El campo 'tipo' ('${obj.tipo}') no coincide con la carpeta ('${expectedType}').`);
  }

  const contentMode = obj.modo_contenido === undefined ? "completo" : obj.modo_contenido;
  if (contentMode !== "completo" && contentMode !== "referencia") {
    errors.push("El campo 'modo_contenido' debe ser 'completo' o 'referencia'.");
  }

  if (!isStringArray(obj.categorias, 1)) {
    errors.push("El campo 'categorias' debe ser un arreglo con al menos una categoría.");
  }

  // Derechos
  if (typeof obj.derechos !== "object" || obj.derechos === null) {
    errors.push("El objeto 'derechos' es obligatorio.");
  } else {
    const d = obj.derechos as Record<string, unknown>;
    if (typeof d.licencia !== "string" || !VALID_LICENSES.has(d.licencia as LicenseType)) {
      errors.push("El campo 'derechos.licencia' no es válido.");
    } else if (d.licencia === "derechos-reservados" && contentMode !== "referencia") {
      errors.push(
        "La licencia 'derechos-reservados' solo se permite en fichas de repertorio ('modo_contenido': 'referencia') sin texto protegido.",
      );
    }
    if (
      typeof d.nivel_verificacion !== "string" ||
      !VALID_VERIFICATIONS.has(d.nivel_verificacion as VerificationLevel)
    ) {
      errors.push(
        "El campo 'derechos.nivel_verificacion' es obligatorio ('oficial-liturgico', 'aprobado-imprimatur', 'traduccion-tradicional' o 'borrador-por-revisar').",
      );
    } else if (
      d.nivel_verificacion === "aprobado-imprimatur" &&
      (!isNonEmptyString(d.imprimatur) || d.imprimatur.trim().length < 3)
    ) {
      errors.push(
        "Cuando 'derechos.nivel_verificacion' es 'aprobado-imprimatur', el campo 'derechos.imprimatur' es obligatorio.",
      );
    }
    if (!isNonEmptyString(d.fuente) || d.fuente.trim().length < 3) {
      errors.push("El campo 'derechos.fuente' es obligatorio (mínimo 3 caracteres).");
    }
  }

  // Metadatos litúrgicos (opcionales)
  if (obj.metadatos_liturgicos !== undefined) {
    if (typeof obj.metadatos_liturgicos !== "object" || obj.metadatos_liturgicos === null) {
      errors.push("'metadatos_liturgicos' debe ser un objeto.");
    } else {
      const m = obj.metadatos_liturgicos as Record<string, unknown>;
      if (m.tiempos !== undefined) {
        if (!Array.isArray(m.tiempos) || !m.tiempos.every((s) => VALID_SEASONS.has(s as LiturgicalSeason))) {
          errors.push("'metadatos_liturgicos.tiempos' contiene valores no válidos.");
        }
      }
      if (m.fecha_fiesta !== undefined && (typeof m.fecha_fiesta !== "string" || !FEAST_RE.test(m.fecha_fiesta))) {
        errors.push("'metadatos_liturgicos.fecha_fiesta' debe ser 'MM-DD' o 'movil'.");
      }
      if (m.momento_misa !== undefined) {
        if (!Array.isArray(m.momento_misa) || !m.momento_misa.every((x) => VALID_MOMENTS.has(x as MassMoment))) {
          errors.push("'metadatos_liturgicos.momento_misa' contiene valores no válidos.");
        }
      }
    }
  }

  // Ficha de referencia (obligatoria en modo referencia)
  if (contentMode === "referencia") {
    if (typeof obj.ficha_referencia !== "object" || obj.ficha_referencia === null) {
      errors.push("El objeto 'ficha_referencia' es obligatorio cuando 'modo_contenido' es 'referencia'.");
    } else {
      const ref = obj.ficha_referencia as Record<string, unknown>;
      if (!isNonEmptyString(ref.autor)) {
        errors.push("Falta 'ficha_referencia.autor'.");
      }
      if (!isNonEmptyString(ref.resumen)) {
        errors.push("Falta 'ficha_referencia.resumen'.");
      }
      if (ref.ano !== undefined && (typeof ref.ano !== "number" || !Number.isInteger(ref.ano))) {
        errors.push("'ficha_referencia.ano' debe ser un año entero.");
      }
    }
  }

  // Traducciones
  if (typeof obj.traducciones !== "object" || obj.traducciones === null || Array.isArray(obj.traducciones)) {
    errors.push("El objeto 'traducciones' es obligatorio.");
  } else if (contentMode === "referencia") {
    const trads = obj.traducciones as Record<string, unknown>;
    const langKeys = Object.keys(trads);
    if (langKeys.length === 0) {
      errors.push("Una ficha de referencia debe incluir al menos un título en 'traducciones'.");
    }
    for (const lang of langKeys) {
      if (!LANG_RE.test(lang)) {
        errors.push(`Código de idioma BCP 47 inválido: '${lang}'.`);
      }
      const t = trads[lang] as Record<string, unknown> | null;
      if (typeof t !== "object" || t === null) {
        errors.push(`La entrada 'traducciones.${lang}' debe ser un objeto.`);
        continue;
      }
      if (!isNonEmptyString(t.titulo)) {
        errors.push(`Falta 'traducciones.${lang}.titulo'.`);
      }
      if ("texto" in t || "dias" in t || "oracion_inicial" in t || "oracion_final" in t) {
        errors.push(
          `Una ficha de referencia ('traducciones.${lang}') no debe incluir texto completo ni días para respetar los derechos de autor.`,
        );
      }
    }
  } else {
    const trads = obj.traducciones as Record<string, unknown>;
    const langKeys = Object.keys(trads);

    for (const reqLang of REQUIRED_LANGS) {
      if (!(reqLang in trads)) {
        errors.push(`Falta la traducción obligatoria '${reqLang}'.`);
      }
    }

    for (const lang of langKeys) {
      if (!LANG_RE.test(lang)) {
        errors.push(`Código de idioma BCP 47 inválido: '${lang}'.`);
      }
    }

    // Toda traducción (no el latín original) debe declarar su origen, para garantizar que es libre de derechos
    for (const lang of langKeys) {
      const t = trads[lang] as Record<string, unknown> | null;
      if (lang === "la" || typeof t !== "object" || t === null) continue;
      if (!isNonEmptyString(t.fuente_traduccion)) {
        errors.push(
          `Falta 'traducciones.${lang}.fuente_traduccion': indica el origen de la traducción y su situación de derechos (p. ej. "Traducción inglesa tradicional (dominio público)").`,
        );
      }
    }

    if (expectedType === "oracion" || expectedType === "cantico") {
      const lengths: Record<string, number> = {};
      for (const lang of langKeys) {
        const t = trads[lang] as Record<string, unknown>;
        if (typeof t !== "object" || t === null) {
          errors.push(`La traducción '${lang}' debe ser un objeto.`);
          continue;
        }
        if (!isNonEmptyString(t.titulo)) {
          errors.push(`Falta 'traducciones.${lang}.titulo'.`);
        }
        if (!isStringArray(t.texto, 1)) {
          errors.push(`'traducciones.${lang}.texto' debe ser un arreglo con al menos un párrafo/estrofa.`);
        } else {
          lengths[lang] = t.texto.length;
        }
      }

      // Verificar alineación paralela entre idiomas
      const uniqueLengths = new Set(Object.values(lengths));
      if (uniqueLengths.size > 1) {
        const detail = Object.entries(lengths)
          .map(([k, v]) => `${k}=${v}`)
          .join(", ");
        errors.push(`Los párrafos/estrofas deben estar alineados entre todos los idiomas (${detail}).`);
      }
    } else if (expectedType === "novena") {
      const initLengths: Record<string, number> = {};
      const finalLengths: Record<string, number> = {};
      const dayLengths: Array<Record<string, number>> = Array.from({ length: 9 }, () => ({}));

      for (const lang of langKeys) {
        const t = trads[lang] as Record<string, unknown>;
        if (typeof t !== "object" || t === null) {
          errors.push(`La traducción '${lang}' debe ser un objeto.`);
          continue;
        }
        if (!isNonEmptyString(t.titulo)) {
          errors.push(`Falta 'traducciones.${lang}.titulo'.`);
        }
        if (!isStringArray(t.oracion_inicial, 1)) {
          errors.push(`Falta 'traducciones.${lang}.oracion_inicial'.`);
        } else {
          initLengths[lang] = t.oracion_inicial.length;
        }
        if (!isStringArray(t.oracion_final, 1)) {
          errors.push(`Falta 'traducciones.${lang}.oracion_final'.`);
        } else {
          finalLengths[lang] = t.oracion_final.length;
        }
        if (!Array.isArray(t.dias) || t.dias.length !== 9) {
          errors.push(`'traducciones.${lang}.dias' debe contener exactamente 9 días.`);
        } else {
          t.dias.forEach((d: unknown, idx: number) => {
            const day = d as Record<string, unknown>;
            if (typeof day !== "object" || day === null) {
              errors.push(`'traducciones.${lang}.dias[${idx}]' debe ser un objeto.`);
              return;
            }
            if (day.dia !== idx + 1) {
              errors.push(`'traducciones.${lang}.dias[${idx}].dia' debe ser ${idx + 1}.`);
            }
            if (!isNonEmptyString(day.titulo)) {
              errors.push(`Falta el título del día ${idx + 1} en '${lang}'.`);
            }
            if (!isStringArray(day.oracion, 1)) {
              errors.push(`Falta la oración del día ${idx + 1} en '${lang}'.`);
            } else {
              dayLengths[idx][lang] = day.oracion.length;
            }
          });
        }
      }

      const checkAligned = (label: string, counts: Record<string, number>) => {
        if (new Set(Object.values(counts)).size > 1) {
          const detail = Object.entries(counts)
            .map(([k, v]) => `${k}=${v}`)
            .join(", ");
          errors.push(`Los párrafos de '${label}' deben estar alineados entre todos los idiomas (${detail}).`);
        }
      };

      checkAligned("oracion_inicial", initLengths);
      checkAligned("oracion_final", finalLengths);
      dayLengths.forEach((counts, idx) => checkAligned(`dias[${idx}].oracion`, counts));
    }
  }

  return {
    valid: errors.length === 0,
    errors,
    entry: errors.length === 0 ? (obj as unknown as VoxEntry) : undefined,
  };
}
