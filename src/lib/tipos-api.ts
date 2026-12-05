import type { components } from "@/lib/api-types";

type Esquemas = components["schemas"];

export type RespuestaSalud = Esquemas["SaludResponse"];
export type RespuestaPanorama = Esquemas["PanoramaResponse"];
export type RespuestaFicha = Esquemas["FichaEpsResponse"];
export type RespuestaMetadatos = Esquemas["MetadatosResponse"];
export type ChatRequest = Esquemas["ChatRequest"];
export type ChatResponse = Esquemas["ChatResponse"];
export type MensajeChat = Esquemas["MensajeChat"];
export type FuenteChat = Esquemas["FuenteChat"];
export type AccionChat = Esquemas["AccionChat"];
export type ProblemaDto = Esquemas["ProblemaDto"];

export type IndicadorDto = Esquemas["Indicador"];
export type VariacionDto = Esquemas["Variacion"];
export type Tendencia = Esquemas["Tendencia"];
export type PuestoRankingDto = Esquemas["PosicionRanking"];
export type PuntoDto = Esquemas["PuntoSerie"];
export type SerieDto = Esquemas["Serie"];
export type MotivoPrincipalDto = Esquemas["MotivoItem"];
export type SerieMotivosDto = Esquemas["MotivosSerie"];
export type ClasificacionRiesgoDto = Esquemas["NivelRiesgo"];
export type SerieRiesgoDto = Esquemas["RiesgoSerie"];
