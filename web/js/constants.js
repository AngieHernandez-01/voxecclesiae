export const LANG_LABELS = {
  la: "Latín",
  "es-419": "Español (LatAm)",
  "es-ES": "Español (España)",
  en: "English",
};

export const TYPE_LABELS = {
  oracion: "Oración",
  cantico: "Cántico",
  novena: "Novena",
};

export const TYPE_ORDER = {
  oracion: 1,
  cantico: 2,
  novena: 3,
};

export const LICENSE_LABELS = {
  "dominio-publico": "Dominio Público",
  cc0: "CC0 (Dominio Público)",
  "cc-by": "Creative Commons BY",
  "cc-by-sa": "Creative Commons BY-SA",
  "uso-pastoral-no-comercial": "Uso pastoral no comercial",
  "derechos-reservados": "Derechos reservados (solo ficha de referencia)",
};

export const VERIFICATION_LABELS = {
  "oficial-liturgico": "✓ Oficial · Litúrgico",
  "aprobado-imprimatur": "✓ Aprobado · Imprimatur",
  "traduccion-tradicional": "Latín oficial · Trad. clásica",
  "borrador-por-revisar": "Borrador · Por revisar",
};

export const VERIFICATION_ORDER = {
  "oficial-liturgico": 1,
  "aprobado-imprimatur": 2,
  "traduccion-tradicional": 3,
  "borrador-por-revisar": 4,
};

export const SEASON_LABELS = {
  adviento: "Adviento",
  navidad: "Navidad",
  cuaresma: "Cuaresma",
  "semana-santa": "Semana Santa",
  pascua: "Pascua",
  ordinario: "Tiempo Ordinario",
  "todo-el-ano": "Todo el año",
};

export const MASS_MOMENT_LABELS = {
  entrada: "Entrada",
  ofertorio: "Ofertorio",
  comunion: "Comunión",
  salida: "Salida",
  adoracion: "Adoración",
  general: "General",
};

export const CATEGORY_LABELS = {
  basicas: "Básicas",
  mariana: "Mariana",
  eucaristica: "Eucarística",
  rosario: "Rosario",
  liturgica: "Litúrgica",
  trinitaria: "Trinitaria",
  credo: "Credo",
  adoracion: "Adoración",
  "espiritu-santo": "Espíritu Santo",
  pentecostes: "Pentecostés",
  "himno-tradicional": "Himno tradicional",
  "novena-fija": "Novena fija",
  "accion-de-gracias": "Acción de gracias",
  "devocion-diaria": "Devoción diaria",
  encarnacion: "Encarnación",
  clasica: "Clásica",
  angelical: "Angelical",
  difuntos: "Difuntos",
  pascua: "Pascua",
  adviento: "Adviento",
  cuaresma: "Cuaresma",
  "repertorio-parroquial": "Repertorio parroquial",
  virtudes: "Virtudes teologales",
  estudio: "Estudio",
  vocacional: "Vocacional",
  ofrenda: "Ofrenda",
  confianza: "Confianza",
  "hora-santa": "Hora Santa",
  paz: "Paz",
  "san-jose": "San José",
  "sagrada-familia": "Sagrada Familia",
  "medalla-milagrosa": "Medalla Milagrosa",
  "divino-nino": "Divino Niño",
  navidad: "Navidad",
  "sagrado-corazon": "Sagrado Corazón",
  reparacion: "Reparación",
  inmaculada: "Inmaculada",
  guadalupe: "Guadalupe",
  "virgen-del-carmen": "Virgen del Carmen",
  "divina-misericordia": "Divina Misericordia",
  santos: "Santos",
  apostoles: "Apóstoles",
  "doctores-iglesia": "Doctores de la Iglesia",
  proteccion: "Protección",
  reconciliacion: "Reconciliación",
  misiones: "Misiones",
  purgatorio: "Purgatorio",
};

export function formatCategory(slug) {
  if (CATEGORY_LABELS[slug]) return CATEGORY_LABELS[slug];
  return slug
    .split("-")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

export function normalize(str) {
  return (str || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

export function escapeHtml(text) {
  return String(text)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}
