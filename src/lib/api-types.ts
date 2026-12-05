// Generado por pnpm gen:api desde contrato/openapi.json. No editar a mano.
export interface paths {
    "/api/v1/salud": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Obtener Salud */
        get: operations["obtener_salud_api_v1_salud_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/panorama/medellin": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Panorama Medellin */
        get: operations["panorama_medellin_api_v1_panorama_medellin_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/panorama/comparacion": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Panorama Comparacion */
        get: operations["panorama_comparacion_api_v1_panorama_comparacion_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/eps/{epsId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Ficha Eps */
        get: operations["ficha_eps_api_v1_eps__epsId__get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/metadatos": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Obtener Metadatos */
        get: operations["obtener_metadatos_api_v1_metadatos_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/chat": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Enviar Chat */
        post: operations["enviar_chat_api_v1_chat_post"];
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
        /** AccionChat */
        AccionChat: {
            /**
             * Tipo
             * @enum {string}
             */
            tipo: "ver-ficha" | "comparar";
            /** Eps */
            eps: string[];
            /** Texto */
            texto: string;
        };
        /** AlcanceDto */
        AlcanceDto: {
            /**
             * Tipo
             * @enum {string}
             */
            tipo: "medellin" | "comparacion";
            /** Eps */
            eps: string[];
        };
        /** ChatDto */
        ChatDto: {
            /** Respuesta */
            respuesta: string;
            /** Fuentes */
            fuentes: components["schemas"]["FuenteChat"][];
            /** Sugerencias */
            sugerencias: string[];
            accion: components["schemas"]["AccionChat"] | null;
            /**
             * Generadopor
             * @enum {string}
             */
            generadoPor: "ia" | "respaldo";
        };
        /** ChatRequest */
        ChatRequest: {
            /** Mensajes */
            mensajes: components["schemas"]["MensajeChat"][];
            /** Epsseleccionadas */
            epsSeleccionadas?: string[];
        };
        /**
         * ChatResponse
         * @description Respuesta de POST /api/v1/chat.
         */
        ChatResponse: {
            data: components["schemas"]["ChatDto"];
            meta: components["schemas"]["Meta"];
        };
        /** ClasificacionRiesgoDto */
        ClasificacionRiesgoDto: {
            /**
             * Clasificacion
             * @enum {string}
             */
            clasificacion: "simple" | "priorizado" | "vital";
            /** Etiqueta */
            etiqueta: string;
            /** Reclamos */
            reclamos: number | null;
            /** Reclamostexto */
            reclamosTexto: string;
            /** Porcentaje */
            porcentaje: number | null;
            /** Porcentajetexto */
            porcentajeTexto: string;
        };
        /** EpsIncluidaDto */
        EpsIncluidaDto: {
            /** Epsid */
            epsId: string;
            /** Nombre */
            nombre: string;
            /** Afiliados */
            afiliados: number;
            /** Afiliadostexto */
            afiliadosTexto: string;
        };
        /** ErrorCampoDto */
        ErrorCampoDto: {
            /** Campo */
            campo: string;
            /** Mensaje */
            mensaje: string;
        };
        /** FichaDto */
        FichaDto: {
            /** Epsid */
            epsId: string;
            /** Nombre */
            nombre: string;
            /** Resumen */
            resumen: string;
            /** Semestre */
            semestre: string;
            /** Semestrebase */
            semestreBase: string | null;
            /** Semestresdisponibles */
            semestresDisponibles: components["schemas"]["OpcionSemestreDto"][];
            indicador: components["schemas"]["IndicadorDto"];
            serie: components["schemas"]["SerieDto"];
            motivos: components["schemas"]["SerieMotivosDto"];
            motivosEspecificos: components["schemas"]["SerieMotivosDto"];
            riesgo: components["schemas"]["SerieRiesgoDto"];
        };
        /** FuenteChat */
        FuenteChat: {
            /** Herramienta */
            herramienta: string;
            /** Semestre */
            semestre: string;
        };
        /** FuenteDto */
        FuenteDto: {
            /** Nombre */
            nombre: string;
            /** Licencia */
            licencia: string;
        };
        /** IndicadorDto */
        IndicadorDto: {
            /** Serieid */
            serieId: string;
            /** Etiqueta */
            etiqueta: string;
            /** Valor */
            valor: number | null;
            /** Texto */
            texto: string;
            /** Reclamos */
            reclamos: number | null;
            /** Reclamostexto */
            reclamosTexto: string;
            /** Afiliados */
            afiliados: number;
            /** Afiliadostexto */
            afiliadosTexto: string;
            variacion: components["schemas"]["VariacionDto"] | null;
        };
        /** MensajeChat */
        MensajeChat: {
            /**
             * Rol
             * @enum {string}
             */
            rol: "usuario" | "asistente";
            /** Texto */
            texto: string;
        };
        /** Meta */
        Meta: {
            /** Datoshasta */
            datosHasta: string;
        };
        /** MetaPanorama */
        MetaPanorama: {
            /** Datoshasta */
            datosHasta: string;
            /** Unidad */
            unidad: string;
        };
        /** MetadatosDto */
        MetadatosDto: {
            /** Territorio */
            territorio: string;
            periodo: components["schemas"]["PeriodoDto"];
            /** Semestres */
            semestres: components["schemas"]["OpcionSemestreDto"][];
            /** Afiliadosdescargados */
            afiliadosDescargados: string;
            /** Afiliadosdescargadostexto */
            afiliadosDescargadosTexto: string;
            /** Filasleidas */
            filasLeidas: number;
            /** Filasleidastexto */
            filasLeidasTexto: string;
            /** Fuentes */
            fuentes: components["schemas"]["FuenteDto"][];
            /** Eps */
            eps: components["schemas"]["EpsIncluidaDto"][];
            /** Limites */
            limites: string[];
        };
        /** MotivoPrincipalDto */
        MotivoPrincipalDto: {
            /** Codigo */
            codigo: string;
            /** Etiqueta */
            etiqueta: string;
            /** Reclamos */
            reclamos: number;
            /** Reclamostexto */
            reclamosTexto: string;
            /** Porcentaje */
            porcentaje: number | null;
            /** Porcentajetexto */
            porcentajeTexto: string;
        };
        /** OpcionSemestreDto */
        OpcionSemestreDto: {
            /** Codigo */
            codigo: string;
            /** Etiqueta */
            etiqueta: string;
        };
        /** PanoramaDto */
        PanoramaDto: {
            alcance: components["schemas"]["AlcanceDto"];
            /** Titulo */
            titulo: string;
            /** Resumen */
            resumen: string;
            /** Semestre */
            semestre: string;
            /** Semestrebase */
            semestreBase: string | null;
            /** Semestresdisponibles */
            semestresDisponibles: components["schemas"]["OpcionSemestreDto"][];
            /** Indicadores */
            indicadores: components["schemas"]["IndicadorDto"][];
            /** Ranking */
            ranking: components["schemas"]["PuestoRankingDto"][];
            /** Series */
            series: components["schemas"]["SerieDto"][];
            /** Motivos */
            motivos: components["schemas"]["SerieMotivosDto"][];
            /** Riesgo */
            riesgo: components["schemas"]["SerieRiesgoDto"][];
        };
        /** PeriodoDto */
        PeriodoDto: {
            /** Desde */
            desde: string;
            /** Hasta */
            hasta: string;
            /** Texto */
            texto: string;
        };
        /** ProblemaDto */
        ProblemaDto: {
            /**
             * Type
             * @default about:blank
             */
            type: string;
            /** Title */
            title: string;
            /** Status */
            status: number;
            /** Detail */
            detail: string;
            /** Instance */
            instance: string;
            /** Errores */
            errores?: components["schemas"]["ErrorCampoDto"][] | null;
        };
        /** PuestoRankingDto */
        PuestoRankingDto: {
            /** Epsid */
            epsId: string;
            /** Nombre */
            nombre: string;
            /** Posicion */
            posicion: number | null;
            /** Valor */
            valor: number | null;
            /** Texto */
            texto: string;
            variacion: components["schemas"]["VariacionDto"] | null;
            /** Elegida */
            elegida: boolean;
        };
        /** PuntoDto */
        PuntoDto: {
            /** Periodo */
            periodo: string;
            /** Etiqueta */
            etiqueta: string;
            /** Semestre */
            semestre: string;
            /** Valor */
            valor: number | null;
            /** Texto */
            texto: string;
        };
        /**
         * RespuestaFicha
         * @description Respuesta de GET /api/v1/eps/{epsId}.
         */
        RespuestaFicha: {
            data: components["schemas"]["FichaDto"];
            meta: components["schemas"]["MetaPanorama"];
        };
        /**
         * RespuestaMetadatos
         * @description Respuesta de GET /api/v1/metadatos.
         */
        RespuestaMetadatos: {
            data: components["schemas"]["MetadatosDto"];
            meta: components["schemas"]["Meta"];
        };
        /**
         * RespuestaPanorama
         * @description Respuesta de GET /api/v1/panorama/medellin y /api/v1/panorama/comparacion.
         */
        RespuestaPanorama: {
            data: components["schemas"]["PanoramaDto"];
            meta: components["schemas"]["MetaPanorama"];
        };
        /**
         * RespuestaSalud
         * @description Respuesta de GET /api/v1/salud.
         */
        RespuestaSalud: {
            data: components["schemas"]["SaludDto"];
            meta: components["schemas"]["Meta"];
        };
        /** SaludDto */
        SaludDto: {
            /**
             * Estado
             * @constant
             */
            estado: "ok";
            /** Version */
            version: string;
        };
        /** SerieDto */
        SerieDto: {
            /** Serieid */
            serieId: string;
            /** Etiqueta */
            etiqueta: string;
            /** Puntos */
            puntos: components["schemas"]["PuntoDto"][];
        };
        /** SerieMotivosDto */
        SerieMotivosDto: {
            /** Serieid */
            serieId: string;
            /** Etiqueta */
            etiqueta: string;
            /** Principales */
            principales: components["schemas"]["MotivoPrincipalDto"][];
            /** Nota */
            nota: string | null;
        };
        /** SerieRiesgoDto */
        SerieRiesgoDto: {
            /** Serieid */
            serieId: string;
            /** Etiqueta */
            etiqueta: string;
            /** Clasificaciones */
            clasificaciones: components["schemas"]["ClasificacionRiesgoDto"][];
            /** Nota */
            nota: string | null;
        };
        /** VariacionDto */
        VariacionDto: {
            /** Porcentaje */
            porcentaje: number;
            /** Texto */
            texto: string;
            /**
             * Tendencia
             * @enum {string}
             */
            tendencia: "sube" | "baja" | "estable";
        };
    };
    responses: never;
    parameters: never;
    requestBodies: never;
    headers: never;
    pathItems: never;
}
export type $defs = Record<string, never>;
export interface operations {
    obtener_salud_api_v1_salud_get: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["RespuestaSalud"];
                };
            };
            /** @description Error interno */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemaDto"];
                };
            };
        };
    };
    panorama_medellin_api_v1_panorama_medellin_get: {
        parameters: {
            query?: {
                /** @description Semestre AAAA-S1 o AAAA-S2; por defecto, el último disponible. */
                semestre?: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["RespuestaPanorama"];
                };
            };
            /** @description Solicitud inválida */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemaDto"];
                };
            };
            /** @description Semestre no disponible */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemaDto"];
                };
            };
            /** @description Error interno */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemaDto"];
                };
            };
        };
    };
    panorama_comparacion_api_v1_panorama_comparacion_get: {
        parameters: {
            query: {
                /** @description De 1 a 6 EPS separadas por coma, por ejemplo savia,sura. */
                eps: string;
                /** @description Semestre AAAA-S1 o AAAA-S2; por defecto, el último disponible. */
                semestre?: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["RespuestaPanorama"];
                };
            };
            /** @description Solicitud inválida */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemaDto"];
                };
            };
            /** @description Semestre no disponible */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemaDto"];
                };
            };
            /** @description Error interno */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemaDto"];
                };
            };
        };
    };
    ficha_eps_api_v1_eps__epsId__get: {
        parameters: {
            query?: {
                /** @description Semestre AAAA-S1 o AAAA-S2; por defecto, el último disponible. */
                semestre?: string;
            };
            header?: never;
            path: {
                /** @description Identificador de la EPS, por ejemplo savia. */
                epsId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["RespuestaFicha"];
                };
            };
            /** @description Solicitud inválida */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemaDto"];
                };
            };
            /** @description EPS o semestre no encontrado */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemaDto"];
                };
            };
            /** @description Error interno */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemaDto"];
                };
            };
        };
    };
    obtener_metadatos_api_v1_metadatos_get: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["RespuestaMetadatos"];
                };
            };
            /** @description Error interno */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemaDto"];
                };
            };
        };
    };
    enviar_chat_api_v1_chat_post: {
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
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ChatResponse"];
                };
            };
            /** @description Solicitud inválida */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemaDto"];
                };
            };
            /** @description Demasiadas solicitudes */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemaDto"];
                };
            };
            /** @description Error interno */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemaDto"];
                };
            };
        };
    };
}
