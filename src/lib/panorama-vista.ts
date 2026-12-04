import type { EstadoBack } from "@/lib/estado-back";
import type { PanoramaResponse, Tendencia } from "@/lib/tipos-api";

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

export function esCopiaEjemplo(panorama: PanoramaResponse): boolean {
  return panorama.meta.datosHasta === DATOS_HASTA_EJEMPLO;
}

export function textoCifra(valor: number | null, texto: string): string {
  return valor === null ? TEXTO_MENOS_DE_5 : texto;
}

export function lineaFuente(panorama: PanoramaResponse): string {
  return esCopiaEjemplo(panorama) ? TEXTO_FUENTE_EJEMPLO : `Fuente: Supersalud y ADRES · Semestre ${panorama.data.semestre}`;
}

export function listaSegura<T>(valor: readonly T[] | null | undefined): readonly T[] {
  return Array.isArray(valor) ? valor : [];
}

export function nombreNivel(nivel: string): string {
  return NOMBRES_NIVEL[nivel] ?? nivel;
}
