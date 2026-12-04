import type { EstadoBack } from "@/lib/estado-back";
import type { Tendencia } from "@/lib/tipos-api";

export const TEXTO_MENOS_DE_5 = "menos de 5 reclamos";
export const DATOS_HASTA_EJEMPLO = "ejemplo";
export const TEXTO_FUENTE_EJEMPLO = "Cifras de ejemplo, no son datos reales";
export const CLASE_BOTON = "inline-flex min-h-11 min-w-11 items-center justify-center rounded-md border border-gray-400 bg-white px-4 text-base font-medium text-gray-900 hover:bg-gray-100";

export const TEXTOS_ANUNCIO: Readonly<Record<EstadoBack, string>> = {
  conectando: "Conectando con los datos",
  listo: "Conectado con los datos",
  "sin-conexion": "No pudimos conectar",
};

export const TENDENCIAS: Readonly<Record<Tendencia, { readonly flecha: string; readonly lector: string }>> = {
  sube: { flecha: "↑", lector: "sube" },
  baja: { flecha: "↓", lector: "baja" },
  estable: { flecha: "→", lector: "se mantiene" },
};

const NOMBRES_NIVEL: Readonly<Record<string, string>> = {
  simple: "Simple",
  priorizado: "Priorizado",
  vital: "Vital",
};

interface ConFuente {
  readonly data: { readonly semestre: string };
  readonly meta: { readonly datosHasta: string };
}

export function esCopiaEjemplo(panorama: ConFuente): boolean {
  return panorama.meta.datosHasta === DATOS_HASTA_EJEMPLO;
}

export function textoCifra(valor: number | null, texto: string): string {
  return valor === null ? TEXTO_MENOS_DE_5 : texto;
}

export function lineaFuente(panorama: ConFuente): string {
  return esCopiaEjemplo(panorama) ? TEXTO_FUENTE_EJEMPLO : `Fuente: Supersalud y ADRES · Semestre ${panorama.data.semestre}`;
}

export function listaSegura<T>(valor: readonly T[] | null | undefined): readonly T[] {
  return Array.isArray(valor) ? valor : [];
}

export function nombreNivel(nivel: string): string {
  return NOMBRES_NIVEL[nivel] ?? nivel;
}

export const TITULO_COMPARACION = "Comparación de EPS";
export const TEXTO_AYUDA_SIN_SELECCION = "Podrás comparar EPS cuando conectemos con los datos.";
export const TEXTO_AYUDA_CON_SELECCION = "La comparación aparecerá cuando conectemos con los datos.";
export const TEXTO_ERROR_COMPARACION = "No pudimos cargar la comparación.";
export const CLASE_BOTON_DESHABILITABLE = "inline-flex min-h-11 min-w-11 items-center justify-center rounded-md border border-gray-400 bg-white px-4 text-base font-medium text-gray-900 hover:bg-gray-100 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-700";

export type FaseAnuncioComparacion = "cargando" | "lista" | "error";
export interface AnuncioComparacion {
  readonly clave: string;
  readonly fase: FaseAnuncioComparacion;
}
export const TEXTOS_ANUNCIO_COMPARACION: Readonly<Record<FaseAnuncioComparacion, string>> = {
  cargando: "Cargando comparación",
  lista: "Comparación lista",
  error: "No pudimos cargar la comparación",
};
