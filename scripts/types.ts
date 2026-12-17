export type EntryType = "oracion" | "cantico" | "novena";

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
  | "uso-pastoral-no-comercial";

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

export interface BaseEntry {
  $schema?: string;
  id: string;
  tipo: EntryType;
  categorias: string[];
  metadatos_liturgicos?: LiturgicalMetadata;
  derechos: RightsInfo;
  recursos?: ExternalResources;
}

export interface TextEntry extends BaseEntry {
  tipo: "oracion" | "cantico";
  traducciones: Record<string, TextTranslation>;
}

export interface NovenaEntry extends BaseEntry {
  tipo: "novena";
  traducciones: Record<string, NovenaTranslation>;
}

export type VoxEntry = TextEntry | NovenaEntry;

export interface CatalogItem {
  id: string;
  tipo: EntryType;
  categorias: string[];
  idiomas: string[];
  titulos: Record<string, string>;
  extracto: string;
  licencia: LicenseType;
  nivel_verificacion: VerificationLevel;
  fuente: string;
  metadatos_liturgicos?: LiturgicalMetadata;
  endpoint: string;
}
