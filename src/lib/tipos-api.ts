import type { components } from "@/lib/api-types";

type Esquemas = components["schemas"];

export type SaludResponse = Esquemas["SaludResponse"];
export type PanoramaResponse = Esquemas["PanoramaResponse"];
export type FichaEpsResponse = Esquemas["FichaEpsResponse"];
export type MetadatosResponse = Esquemas["MetadatosResponse"];
export type ChatRequest = Esquemas["ChatRequest"];
export type ChatResponse = Esquemas["ChatResponse"];
export type ProblemaDto = Esquemas["ProblemaDto"];
