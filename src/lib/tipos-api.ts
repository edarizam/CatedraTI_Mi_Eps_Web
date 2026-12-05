import type { components } from "@/lib/api-types";

type Esquemas = components["schemas"];

export type RespuestaSalud = Esquemas["RespuestaSalud"];
export type RespuestaPanorama = Esquemas["RespuestaPanorama"];
export type RespuestaFicha = Esquemas["RespuestaFicha"];
export type RespuestaMetadatos = Esquemas["RespuestaMetadatos"];
export type ChatRequest = Esquemas["ChatRequest"];
export type ChatResponse = Esquemas["ChatResponse"];
export type MensajeChat = Esquemas["MensajeChat"];
export type FuenteChat = Esquemas["FuenteChat"];
export type AccionChat = Esquemas["AccionChat"];
export type ProblemaDto = Esquemas["ProblemaDto"];

export type IndicadorDto = Esquemas["IndicadorDto"];
export type VariacionDto = Esquemas["VariacionDto"];
export type Tendencia = VariacionDto["tendencia"];
export type PuestoRankingDto = Esquemas["PuestoRankingDto"];
export type PuntoDto = Esquemas["PuntoDto"];
export type SerieDto = Esquemas["SerieDto"];
export type MotivoPrincipalDto = Esquemas["MotivoPrincipalDto"];
export type SerieMotivosDto = Esquemas["SerieMotivosDto"];
export type ClasificacionRiesgoDto = Esquemas["ClasificacionRiesgoDto"];
export type SerieRiesgoDto = Esquemas["SerieRiesgoDto"];
export type OpcionSemestreDto = Esquemas["OpcionSemestreDto"];
