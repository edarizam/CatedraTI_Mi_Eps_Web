import type { EstadoBack } from "@/lib/estado-back";
import type { OpcionSemestreDto, RespuestaPanorama, Tendencia } from "@/lib/tipos-api";

export const TEXTO_MENOS_DE_5 = "menos de 5 reclamos";
export const TEXTO_SIN_COMPARAR = "Sin dato para comparar";

export function textoPuesto(posicion: number | null, nombre: string): string {
  return posicion === null ? nombre : `${posicion}. ${nombre}`;
}
export const CLASE_BOTON = "inline-flex min-h-11 min-w-11 items-center justify-center rounded-full border border-borde bg-white px-5 text-base font-semibold text-tinta hover:bg-fondo";

export const TEXTOS_ANUNCIO: Readonly<Record<EstadoBack, string>> = {
  conectando: "Conectando con los datos",
  listo: "Conectado con los datos",
  "sin-conexion": "No pudimos conectar",
};

export const TENDENCIAS: Readonly<Record<Tendencia, { readonly flecha: string; readonly lector: string }>> = {
  sube: { flecha: "▲", lector: "sube" },
  baja: { flecha: "▼", lector: "baja" },
  estable: { flecha: "●", lector: "se mantiene" },
};

interface ConFuente { readonly data: { readonly semestre: string } }

export function textoCifra(valor: number | null, texto: string): string {
  return valor === null ? TEXTO_MENOS_DE_5 : texto;
}

export function lineaFuente(panorama: ConFuente): string {
  return `Fuente: Supersalud y ADRES · Semestre ${panorama.data.semestre}`;
}

export function listaSegura<T>(valor: readonly T[] | null | undefined): readonly T[] {
  return Array.isArray(valor) ? valor : [];
}

export const TITULO_COMPARACION = "Comparación de EPS";
export const TEXTO_AYUDA_SIN_SELECCION = "Podrás comparar EPS cuando conectemos con los datos.";
export const TEXTO_AYUDA_CON_SELECCION = "La comparación aparecerá cuando conectemos con los datos.";
export const TEXTO_ERROR_COMPARACION = "No pudimos cargar la comparación.";
export const CLASE_BOTON_DESHABILITABLE = "inline-flex min-h-11 min-w-11 items-center justify-center rounded-full border border-borde bg-white px-5 text-base font-semibold text-tinta hover:bg-fondo disabled:cursor-not-allowed disabled:bg-fondo disabled:text-suave";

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

export const TEXTO_SIN_DATOS = "No hay datos para este semestre.";
export const TEXTO_CHIP_SIN_DATO = "Sin dato";
export const TITULOS_BLOQUE = {
  ranking: "¿Qué EPS recibe más reclamos?",
  tendencia: "Mes a mes",
  motivos: "¿Por qué reclama la gente?",
  riesgo: "¿Qué tan urgentes son?",
} as const;
export const SUBTITULO_MOTIVOS = "Motivos principales del semestre";
export const SUBTITULO_RIESGO = "Reparto por riesgo para la salud";

export type ClaveChip = Tendencia | "sin-dato";
export const CLASES_CHIP: Readonly<Record<ClaveChip, string>> = {
  sube: "inline-flex items-center gap-1 whitespace-nowrap rounded-full bg-[#FDECEA] px-2 py-1 text-sm font-semibold text-[#9F1D12]",
  baja: "inline-flex items-center gap-1 whitespace-nowrap rounded-full bg-[#E6F4EE] px-2 py-1 text-sm font-semibold text-[#11603F]",
  estable: "inline-flex items-center gap-1 whitespace-nowrap rounded-full bg-[#EEF1F5] px-2 py-1 text-sm font-semibold text-[#334155]",
  "sin-dato": "inline-flex items-center gap-1 whitespace-nowrap rounded-full bg-[#EEF1F5] px-2 py-1 text-sm font-semibold text-[#334155]",
};
export const CLASES_VARIACION_HERO: Readonly<Record<ClaveChip, string>> = {
  sube: "whitespace-nowrap text-[#FFB4A8]",
  baja: "whitespace-nowrap text-[#9FE0C0]",
  estable: "whitespace-nowrap text-white",
  "sin-dato": "text-base font-semibold text-hero-suave",
};

export function etiquetaSemestre(opciones: readonly OpcionSemestreDto[] | null | undefined, codigo: string): string {
  for (const opcion of listaSegura(opciones)) {
    if (opcion.codigo === codigo) return opcion.etiqueta;
  }
  return codigo;
}

export function notaRanking(panorama: RespuestaPanorama): string {
  const base = panorama.data.semestreBase;
  return base === null
    ? `Toca una EPS para ver su ficha. ${TEXTO_SIN_COMPARAR}.`
    : `Toca una EPS para ver su ficha. Variación frente al semestre base: ${etiquetaSemestre(panorama.data.semestresDisponibles, base)}.`;
}

export function esComparacion(panorama: RespuestaPanorama): boolean {
  const alcance: unknown = panorama.data.alcance;
  return typeof alcance === "object" && alcance !== null && "tipo" in alcance && alcance.tipo === "comparacion";
}
