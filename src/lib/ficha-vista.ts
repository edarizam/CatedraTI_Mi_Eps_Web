import { esObjeto } from "@/lib/cache-medellin";
import type { IdEps } from "@/lib/catalogo-eps";
import { listaSegura } from "@/lib/panorama-vista";
import type { ClasificacionRiesgoDto, MotivoPrincipalDto, RespuestaFicha, SerieDto, SerieMotivosDto, SerieRiesgoDto } from "@/lib/tipos-api";

export const TEXTO_CARGANDO_FICHA = "Cargando la ficha…";
export const TEXTO_ESPERA_FICHA = "La ficha aparecerá cuando conectemos con los datos.";
export const TEXTO_ERROR_FICHA = "No pudimos cargar la ficha.";
export const TEXTO_COMPARAR = "Comparar con otras";

export function rutaFicha(epsId: IdEps): string {
  return `/eps/${epsId}`;
}

export function rutaComparar(epsId: IdEps): string {
  return `/?eps=${epsId}`;
}

// Forma mínima que el front necesita para dibujar la ficha; no valida cifras.
export function esFichaValida(valor: unknown): valor is RespuestaFicha {
  return (
    esObjeto(valor) &&
    esObjeto(valor.data) &&
    esObjeto(valor.meta) &&
    typeof valor.data.resumen === "string" &&
    typeof valor.data.semestre === "string" &&
    typeof valor.meta.datosHasta === "string"
  );
}

export function seriesTendencia(ficha: RespuestaFicha): readonly SerieDto[] {
  const serie = ficha.data.serie;
  return esObjeto(serie) && listaSegura(serie.puntos).length > 0 ? [serie] : [];
}

export function principalesDe(serie: SerieMotivosDto | null | undefined): readonly MotivoPrincipalDto[] {
  return esObjeto(serie) ? listaSegura(serie.principales) : [];
}

export function clasificacionesDe(serie: SerieRiesgoDto | null | undefined): readonly ClasificacionRiesgoDto[] {
  return esObjeto(serie) ? listaSegura(serie.clasificaciones) : [];
}

export function motivosComoSerie(ficha: RespuestaFicha, principales: readonly MotivoPrincipalDto[]): readonly SerieMotivosDto[] {
  return [{ serieId: ficha.data.epsId, etiqueta: ficha.data.nombre, principales: [...principales], nota: null }];
}

export function riesgoComoSerie(ficha: RespuestaFicha): readonly SerieRiesgoDto[] {
  return [{ serieId: ficha.data.epsId, etiqueta: ficha.data.nombre, clasificaciones: [...clasificacionesDe(ficha.data.riesgo)], nota: null }];
}
