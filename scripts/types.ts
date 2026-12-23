export type EntryType = "oracion" | "cantico" | "novena";

export type ContentMode = "completo" | "referencia";

export type LiturgicalSeason =
  | "adviento"
  | "navidad"
  | "cuaresma"
  | "semana-santa"
  | "pascua"
  | "ordinario"
  | "todo-el-ano";

export type MassMoment =
  | "entrada"
  | "ofertorio"
  | "comunion"
  | "salida"
  | "adoracion"
  | "general";

export type LicenseType =
  | "dominio-publico"
  | "cc0"
  | "cc-by"
  | "cc-by-sa"
  | "uso-pastoral-no-comercial"
  | "derechos-reservados";

export type VerificationLevel =
  | "oficial-liturgico"
  | "aprobado-imprimatur"
  | "traduccion-tradicional"
  | "borrador-por-revisar";

export interface LiturgicalMetadata {
  tiempos?: LiturgicalSeason[];
  fecha_fiesta?: string;
  santo_o_advocacion?: string;
  momento_misa?: MassMoment[];
}

export interface RightsInfo {
  licencia: LicenseType;
  nivel_verificacion: VerificationLevel;
  imprimatur?: string;
  fuente: string;
  notas?: string;
}

export interface ExternalResources {
  partitura_url?: string;
  audio_url?: string;
}

export interface TextTranslation {
  titulo: string;
  subtitulo?: string;
  texto: string[];
  fuente_traduccion?: string;
}

export interface NovenaDay {
  dia: number;
  titulo: string;
  meditacion?: string[];
  oracion: string[];
}

export interface NovenaTranslation {
  titulo: string;
  subtitulo?: string;
  oracion_inicial: string[];
  dias: NovenaDay[];
  oracion_final: string[];
  fuente_traduccion?: string;
}

export interface ReferenceInfo {
  autor: string;
  ano?: number;
  editorial?: string;
  resumen: string;
  enlace_oficial_url?: string;
}

export interface ReferenceTranslation {
  titulo: string;
  subtitulo?: string;
}

export interface BaseEntry {
  $schema?: string;
  id: string;
  tipo: EntryType;
  modo_contenido?: ContentMode;
  categorias: string[];
  metadatos_liturgicos?: LiturgicalMetadata;
  derechos: RightsInfo;
  recursos?: ExternalResources;
  ficha_referencia?: ReferenceInfo;
}

export interface TextEntry extends BaseEntry {
  tipo: "oracion" | "cantico";
  modo_contenido?: "completo";
  traducciones: Record<string, TextTranslation>;
}

export interface NovenaEntry extends BaseEntry {
  tipo: "novena";
  modo_contenido?: "completo";
  traducciones: Record<string, NovenaTranslation>;
}

export interface ReferenceEntry extends BaseEntry {
  modo_contenido: "referencia";
  ficha_referencia: ReferenceInfo;
  traducciones: Record<string, ReferenceTranslation>;
}

export type VoxEntry = TextEntry | NovenaEntry | ReferenceEntry;

export interface CatalogItem {
  id: string;
  tipo: EntryType;
  modo_contenido: ContentMode;
  categorias: string[];
  idiomas: string[];
  titulos: Record<string, string>;
  extracto: string;
  licencia: LicenseType;
  nivel_verificacion: VerificationLevel;
  fuente: string;
  metadatos_liturgicos?: LiturgicalMetadata;
  ficha_referencia?: ReferenceInfo;
  endpoint: string;
}
