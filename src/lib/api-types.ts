// Generado por pnpm gen:api desde contrato/openapi.provisional.json. No editar a mano.
export interface paths {
    "/salud": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["obtenerSalud"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/panorama/medellin": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["obtenerPanoramaMedellin"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/panorama/comparacion": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["compararEps"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/eps/{epsId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["obtenerFicha"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/metadatos": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["obtenerMetadatos"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/chat": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["enviarChat"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
}
export type webhooks = Record<string, never>;
export interface components {
    schemas: {
        Meta: {
            datosHasta: string;
            unidad?: string;
        };
        ErrorCampo: {
            campo: string;
            mensaje: string;
        };
        ProblemaDto: {
            type: string;
            title: string;
            status: number;
            detail?: string;
            instance?: string;
            errores?: components["schemas"]["ErrorCampo"][];
        };
        SaludDto: {
            estado: string;
            datosHasta: string;
        };
        SaludResponse: {
            data: components["schemas"]["SaludDto"];
            meta: components["schemas"]["Meta"];
        };
        /** @enum {string} */
        Tendencia: "sube" | "baja" | "estable";
        Variacion: {
            porcentaje: number | null;
            texto: string;
            tendencia: components["schemas"]["Tendencia"];
        };
        Indicador: {
            serieId: string;
            etiqueta: string;
            valor: number | null;
            texto: string;
            variacion: components["schemas"]["Variacion"] | null;
        };
        Alcance: {
            /** @enum {string} */
            tipo: "medellin" | "comparacion";
            eps: string[];
        };
        PosicionRanking: {
            epsId: string;
            nombre: string;
            posicion: number;
            tasa: number | null;
            texto: string;
            variacion: components["schemas"]["Variacion"] | null;
            elegida: boolean;
        };
        PuntoSerie: {
            mes: string;
            valor: number | null;
            texto: string;
        };
        Serie: {
            serieId: string;
            etiqueta: string;
            puntos: components["schemas"]["PuntoSerie"][];
        };
        MotivoItem: {
            codigo: string;
            etiqueta: string;
            porcentaje: number | null;
            texto: string;
        };
        MotivosSerie: {
            serieId: string;
            etiqueta: string;
            motivos: components["schemas"]["MotivoItem"][];
        };
        NivelRiesgo: {
            /** @enum {string} */
            nivel: "simple" | "priorizado" | "vital";
            porcentaje: number | null;
            texto: string;
        };
        RiesgoSerie: {
            serieId: string;
            etiqueta: string;
            niveles: components["schemas"]["NivelRiesgo"][];
        };
        PanoramaDto: {
            alcance: components["schemas"]["Alcance"];
            titulo: string;
            resumen: string;
            semestre: string;
            semestreBase: string;
            semestresDisponibles: string[];
            indicadores: components["schemas"]["Indicador"][];
            ranking: components["schemas"]["PosicionRanking"][];
            series: components["schemas"]["Serie"][];
            motivos: components["schemas"]["MotivosSerie"][];
            riesgo: components["schemas"]["RiesgoSerie"][];
        };
        PanoramaResponse: {
            data: components["schemas"]["PanoramaDto"];
            meta: components["schemas"]["Meta"];
        };
        FichaEpsDto: {
            epsId: string;
            nombre: string;
            resumen: string;
            semestre: string;
            semestreBase: string;
            semestresDisponibles: string[];
            indicadores: components["schemas"]["Indicador"][];
            serie: components["schemas"]["Serie"];
            motivos: components["schemas"]["MotivoItem"][];
            motivosEspecificos: components["schemas"]["MotivoItem"][];
            riesgo: components["schemas"]["NivelRiesgo"][];
        };
        FichaEpsResponse: {
            data: components["schemas"]["FichaEpsDto"];
            meta: components["schemas"]["Meta"];
        };
        Fuente: {
            nombre: string;
            url: string;
            licencia: string;
        };
        MetadatosDto: {
            territorio: string;
            mesDesde: string;
            mesHasta: string;
            fuentes: components["schemas"]["Fuente"][];
        };
        MetadatosResponse: {
            data: components["schemas"]["MetadatosDto"];
            meta: components["schemas"]["Meta"];
        };
        MensajeChat: {
            /** @enum {string} */
            rol: "usuario" | "asistente";
            texto: string;
        };
        ChatRequest: {
            mensajes: components["schemas"]["MensajeChat"][];
            epsSeleccionadas?: string[];
        };
        FuenteChat: {
            herramienta: string;
            semestre: string;
        };
        AccionChat: {
            /** @enum {string} */
            tipo: "ver-ficha" | "comparar";
            eps: string[];
            texto: string;
        };
        ChatDto: {
            respuesta: string;
            fuentes: components["schemas"]["FuenteChat"][];
            sugerencias: string[];
            accion: components["schemas"]["AccionChat"] | null;
            /** @enum {string} */
            generadoPor: "ia" | "respaldo";
        };
        ChatResponse: {
            data: components["schemas"]["ChatDto"];
            meta: components["schemas"]["Meta"];
        };
    };
    responses: {
        /** @description Error RFC 9457 */
        Problema: {
            headers: {
                [name: string]: unknown;
            };
            content: {
                "application/problem+json": components["schemas"]["ProblemaDto"];
            };
        };
    };
    parameters: {
        /** @description Por ejemplo 2026-S1. Por defecto, el ultimo. */
        Semestre: string;
        /** @description De 1 a 6 epsId separados por comas. */
        Eps: string;
        EpsId: string;
    };
    requestBodies: never;
    headers: never;
    pathItems: never;
}
export type $defs = Record<string, never>;
export interface operations {
    obtenerSalud: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Estado del back y version de los datos */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SaludResponse"];
                };
            };
            500: components["responses"]["Problema"];
        };
    };
    obtenerPanoramaMedellin: {
        parameters: {
            query?: {
                /** @description Por ejemplo 2026-S1. Por defecto, el ultimo. */
                semestre?: components["parameters"]["Semestre"];
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Panorama de Medellin */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["PanoramaResponse"];
                };
            };
            400: components["responses"]["Problema"];
            404: components["responses"]["Problema"];
        };
    };
    compararEps: {
        parameters: {
            query: {
                /** @description De 1 a 6 epsId separados por comas. */
                eps: components["parameters"]["Eps"];
                /** @description Por ejemplo 2026-S1. Por defecto, el ultimo. */
                semestre?: components["parameters"]["Semestre"];
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Comparacion de EPS */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["PanoramaResponse"];
                };
            };
            400: components["responses"]["Problema"];
            404: components["responses"]["Problema"];
        };
    };
    obtenerFicha: {
        parameters: {
            query?: {
                /** @description Por ejemplo 2026-S1. Por defecto, el ultimo. */
                semestre?: components["parameters"]["Semestre"];
            };
            header?: never;
            path: {
                epsId: components["parameters"]["EpsId"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Ficha de una EPS */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["FichaEpsResponse"];
                };
            };
            400: components["responses"]["Problema"];
            404: components["responses"]["Problema"];
        };
    };
    obtenerMetadatos: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Fuentes, licencias y rango de datos */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MetadatosResponse"];
                };
            };
        };
    };
    enviarChat: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ChatRequest"];
            };
        };
        responses: {
            /** @description Respuesta del chat */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ChatResponse"];
                };
            };
            400: components["responses"]["Problema"];
            429: components["responses"]["Problema"];
            500: components["responses"]["Problema"];
        };
    };
}
