import type { components } from "@/lib/api-types";

type Esquemas = components["schemas"];

export type SaludResponse = Esquemas["SaludResponse"];
export type PanoramaResponse = Esquemas["PanoramaResponse"];
export type FichaEpsResponse = Esquemas["FichaEpsResponse"];
export type MetadatosResponse = Esquemas["MetadatosResponse"];
export type ChatRequest = Esquemas["ChatRequest"];
export type ChatResponse = Esquemas["ChatResponse"];
export type MensajeChat = Esquemas["MensajeChat"];
export type FuenteChat = Esquemas["FuenteChat"];
export type AccionChat = Esquemas["AccionChat"];
export type ProblemaDto = Esquemas["ProblemaDto"];

export type Indicador = Esquemas["Indicador"];
export type Variacion = Esquemas["Variacion"];
export type Tendencia = Esquemas["Tendencia"];
export type PosicionRanking = Esquemas["PosicionRanking"];
export type PuntoSerie = Esquemas["PuntoSerie"];
export type Serie = Esquemas["Serie"];
export type MotivoItem = Esquemas["MotivoItem"];
export type MotivosSerie = Esquemas["MotivosSerie"];
export type NivelRiesgo = Esquemas["NivelRiesgo"];
export type RiesgoSerie = Esquemas["RiesgoSerie"];
