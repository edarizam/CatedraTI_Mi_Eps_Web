# Plan 002 — Cliente de API y caché de Medellín

Spec: `specs/002-cliente-api-y-cache/spec.md` (aprobada, con P-1 y P-2). Raíz del repositorio: `/Users/softwaresolenium/CoursesExercises/CatedraTI_Mi_Eps_Web` (abajo, `<raiz>`).

## 1. Resumen

Se escribe el contrato provisional `contrato/openapi.provisional.json` y se generan y versionan los tipos con `gen:api`; `src/lib/tipos-api.ts` solo da nombres cortos a esos tipos.
`src/lib/api-client.ts` hace todos los `fetch`, sin lanzar nunca: devuelve `ResultadoApi<T>` con 7 categorías de error, con tiempo límite propio y `signal` opcional. `src/lib/cache-medellin.ts` lee y escribe `mieps:medellin` en `try/catch`, y el respaldo es un módulo TypeScript tipado.
El estado del back vive en un almacén de módulo (`src/lib/estado-back.ts`) leído con `useSyncExternalStore` desde `src/hooks/useEstadoBack.ts`. Las pruebas usan Vitest 3.2.4 con jsdom 26.1.0, sin JSX y sin plugins. No hay cambios visibles.

## 2. Archivos

| Archivo | Acción | Única responsabilidad | RF / RNF |
| --- | --- | --- | --- |
| `contrato/openapi.provisional.json` | crea (T1) | Contrato provisional del front (sección 3.1) | RF-1 |
| `scripts/gen-api.mjs` | modifica (T1) | Escribe en la cabecera el origen local relativo a la raíz, para que sea igual en cualquier máquina | RF-4 |
| `src/lib/api-types.ts` | genera (T1) y se versiona | Tipos del contrato; no se edita a mano | RF-2, RF-4 |
| `eslint.config.mjs` | modifica (T1) | Ignorar el archivo generado `src/lib/api-types.ts` | RF-4 |
| `src/lib/tipos-api.ts` | crea (T1) | Alias de los 7 esquemas que usa el front | RF-5 |
| `package.json`, `pnpm-lock.yaml` | modifica (T2) | 4 dependencias de desarrollo exactas y el script `test` | RNF-6, RNF-7 |
| `vitest.config.mts` | crea (T2) y modifica (T4) | Entorno jsdom, alias `@/`, inclusión de pruebas y archivo de preparación | RNF-6 |
| `vitest.preparar-jsdom.ts` | crea (T4) | En el entorno jsdom, devolver a `globalThis` el `localStorage`, el `sessionStorage` y el `Storage` de jsdom (sección 3.10). En el entorno node no hace nada. | RNF-6 (permite probar RF-18, RF-23 a RF-27 y RF-41 a RF-43) |
| `src/lib/respaldo/medellin.ts` | crea (T2) | Copia de Medellín de ejemplo incluida en el build | RF-19 (build), RF-21, RF-22 |
| `src/lib/respaldo/medellin.test.ts` | crea (T2) | Pruebas del respaldo | RF-21, RF-22 |
| `src/lib/api-client.ts` | crea (T3) y modifica (T4) | Único `fetch`: URLs, límites, cancelación y errores tipados | RF-6 a RF-18, RF-20, RNF-2, RNF-4 |
| `src/lib/api-client.test.ts` | crea (T3) | URL, categorías sin tiempo y caché HTTP | RF-6 a RF-11, RF-14 a RF-17, RF-20 |
| `src/lib/api-client.tiempo.test.ts` | crea (T4) | Límite, cancelación, precedencia y chat sin rastros | RF-12, RF-13, RF-17, RF-18 |
| `src/lib/cache-medellin.ts` | crea (T5) | Forma válida, lectura y escritura de `mieps:medellin` | RF-23 a RF-28, RNF-3 |
| `src/lib/cache-medellin.test.ts` | crea (T5) | Pruebas en el navegador (jsdom) | RF-21, RF-23 a RF-27 |
| `src/lib/cache-medellin.servidor.test.ts` | crea (T5) | Pruebas en el servidor (node) | RF-28 |
| `src/lib/estado-back.ts` | crea (T6) y modifica (T7, T8) | Almacén único: secuencia, ventana, contador y actualización | RF-29 a RF-43 |
| `src/hooks/useEstadoBack.ts` | crea (T6) | Hook delgado sobre el almacén | RF-29, RF-30, RF-31 |
| `src/hooks/useEstadoBack.arranque.test.ts` | crea (T6) | Arranque, contador y `listo` | RF-30 a RF-36 |
| `src/hooks/useEstadoBack.servidor.test.ts` | crea (T6) | Render en el servidor (node) | RF-28, RF-30 |
| `src/hooks/useEstadoBack.ventana.test.ts` | crea (T7) | Reintentos, vencimiento, `sin-conexion` y `reintentar` | RF-35, RF-37 a RF-40 |
| `src/hooks/useEstadoBack.actualizacion.test.ts` | crea (T8) | Actualización de la copia | RF-20, RF-25 a RF-27, RF-41 a RF-43 |

RF-3 no tiene archivo: es un paso futuro fuera de esta spec. RF-19 (build sin back) y RNF-1, RNF-2, RNF-3, RNF-4, RNF-8 y RNF-9 se comprueban en T9. Ninguna página ni componente cambia (RNF-9).

## 3. Interfaces

### 3.1 `contrato/openapi.provisional.json` (contenido exacto)

Los campos que no fija `docs/proyecto/arquitectura.md` son una propuesta de este plan para que Andrés la revise (RF-1). El prefijo `/api/v1` va en `servers`, así que las rutas son relativas (supuesto S-1 de la spec).

```json
{
  "openapi": "3.1.0",
  "info": {
    "title": "Mi EPS en cifras - contrato provisional del front",
    "version": "0.1.0-provisional",
    "description": "Escrito por el front (spec 002, decision D-1) con los campos de docs/proyecto/arquitectura.md. Pendiente de revision de Andres. Se borra cuando el back publique openapi.json en main."
  },
  "servers": [{ "url": "/api/v1" }],
  "paths": {
    "/salud": {
      "get": {
        "operationId": "obtenerSalud",
        "responses": {
          "200": { "description": "Estado del back y version de los datos", "content": { "application/json": { "schema": { "$ref": "#/components/schemas/SaludResponse" } } } },
          "500": { "$ref": "#/components/responses/Problema" }
        }
      }
    },
    "/panorama/medellin": {
      "get": {
        "operationId": "obtenerPanoramaMedellin",
        "parameters": [{ "$ref": "#/components/parameters/Semestre" }],
        "responses": {
          "200": { "description": "Panorama de Medellin", "content": { "application/json": { "schema": { "$ref": "#/components/schemas/PanoramaResponse" } } } },
          "400": { "$ref": "#/components/responses/Problema" },
          "404": { "$ref": "#/components/responses/Problema" }
        }
      }
    },
    "/panorama/comparacion": {
      "get": {
        "operationId": "compararEps",
        "parameters": [{ "$ref": "#/components/parameters/Eps" }, { "$ref": "#/components/parameters/Semestre" }],
        "responses": {
          "200": { "description": "Comparacion de EPS", "content": { "application/json": { "schema": { "$ref": "#/components/schemas/PanoramaResponse" } } } },
          "400": { "$ref": "#/components/responses/Problema" },
          "404": { "$ref": "#/components/responses/Problema" }
        }
      }
    },
    "/eps/{epsId}": {
      "get": {
        "operationId": "obtenerFicha",
        "parameters": [{ "$ref": "#/components/parameters/EpsId" }, { "$ref": "#/components/parameters/Semestre" }],
        "responses": {
          "200": { "description": "Ficha de una EPS", "content": { "application/json": { "schema": { "$ref": "#/components/schemas/FichaEpsResponse" } } } },
          "400": { "$ref": "#/components/responses/Problema" },
          "404": { "$ref": "#/components/responses/Problema" }
        }
      }
    },
    "/metadatos": {
      "get": {
        "operationId": "obtenerMetadatos",
        "responses": {
          "200": { "description": "Fuentes, licencias y rango de datos", "content": { "application/json": { "schema": { "$ref": "#/components/schemas/MetadatosResponse" } } } }
        }
      }
    },
    "/chat": {
      "post": {
        "operationId": "enviarChat",
        "requestBody": { "required": true, "content": { "application/json": { "schema": { "$ref": "#/components/schemas/ChatRequest" } } } },
        "responses": {
          "200": { "description": "Respuesta del chat", "content": { "application/json": { "schema": { "$ref": "#/components/schemas/ChatResponse" } } } },
          "400": { "$ref": "#/components/responses/Problema" },
          "429": { "$ref": "#/components/responses/Problema" },
          "500": { "$ref": "#/components/responses/Problema" }
        }
      }
    }
  },
  "components": {
    "parameters": {
      "Semestre": { "name": "semestre", "in": "query", "required": false, "description": "Por ejemplo 2026-S1. Por defecto, el ultimo.", "schema": { "type": "string" } },
      "Eps": { "name": "eps", "in": "query", "required": true, "description": "De 1 a 6 epsId separados por comas.", "schema": { "type": "string" } },
      "EpsId": { "name": "epsId", "in": "path", "required": true, "schema": { "type": "string" } }
    },
    "responses": {
      "Problema": { "description": "Error RFC 9457", "content": { "application/problem+json": { "schema": { "$ref": "#/components/schemas/ProblemaDto" } } } }
    },
    "schemas": {
      "Meta": { "type": "object", "required": ["datosHasta"], "properties": { "datosHasta": { "type": "string" }, "unidad": { "type": "string" } } },
      "ErrorCampo": { "type": "object", "required": ["campo", "mensaje"], "properties": { "campo": { "type": "string" }, "mensaje": { "type": "string" } } },
      "ProblemaDto": { "type": "object", "required": ["type", "title", "status"], "properties": { "type": { "type": "string" }, "title": { "type": "string" }, "status": { "type": "integer" }, "detail": { "type": "string" }, "instance": { "type": "string" }, "errores": { "type": "array", "items": { "$ref": "#/components/schemas/ErrorCampo" } } } },
      "SaludDto": { "type": "object", "required": ["estado", "datosHasta"], "properties": { "estado": { "type": "string" }, "datosHasta": { "type": "string" } } },
      "SaludResponse": { "type": "object", "required": ["data", "meta"], "properties": { "data": { "$ref": "#/components/schemas/SaludDto" }, "meta": { "$ref": "#/components/schemas/Meta" } } },
      "Tendencia": { "type": "string", "enum": ["sube", "baja", "estable"] },
      "Variacion": { "type": "object", "required": ["porcentaje", "texto", "tendencia"], "properties": { "porcentaje": { "type": ["number", "null"] }, "texto": { "type": "string" }, "tendencia": { "$ref": "#/components/schemas/Tendencia" } } },
      "Indicador": { "type": "object", "required": ["serieId", "etiqueta", "valor", "texto", "variacion"], "properties": { "serieId": { "type": "string" }, "etiqueta": { "type": "string" }, "valor": { "type": ["number", "null"] }, "texto": { "type": "string" }, "variacion": { "oneOf": [{ "$ref": "#/components/schemas/Variacion" }, { "type": "null" }] } } },
      "Alcance": { "type": "object", "required": ["tipo", "eps"], "properties": { "tipo": { "type": "string", "enum": ["medellin", "comparacion"] }, "eps": { "type": "array", "items": { "type": "string" } } } },
      "PosicionRanking": { "type": "object", "required": ["epsId", "nombre", "posicion", "tasa", "texto", "variacion", "elegida"], "properties": { "epsId": { "type": "string" }, "nombre": { "type": "string" }, "posicion": { "type": "integer" }, "tasa": { "type": ["number", "null"] }, "texto": { "type": "string" }, "variacion": { "oneOf": [{ "$ref": "#/components/schemas/Variacion" }, { "type": "null" }] }, "elegida": { "type": "boolean" } } },
      "PuntoSerie": { "type": "object", "required": ["mes", "valor", "texto"], "properties": { "mes": { "type": "string" }, "valor": { "type": ["number", "null"] }, "texto": { "type": "string" } } },
      "Serie": { "type": "object", "required": ["serieId", "etiqueta", "puntos"], "properties": { "serieId": { "type": "string" }, "etiqueta": { "type": "string" }, "puntos": { "type": "array", "items": { "$ref": "#/components/schemas/PuntoSerie" } } } },
      "MotivoItem": { "type": "object", "required": ["codigo", "etiqueta", "porcentaje", "texto"], "properties": { "codigo": { "type": "string" }, "etiqueta": { "type": "string" }, "porcentaje": { "type": ["number", "null"] }, "texto": { "type": "string" } } },
      "MotivosSerie": { "type": "object", "required": ["serieId", "etiqueta", "motivos"], "properties": { "serieId": { "type": "string" }, "etiqueta": { "type": "string" }, "motivos": { "type": "array", "items": { "$ref": "#/components/schemas/MotivoItem" } } } },
      "NivelRiesgo": { "type": "object", "required": ["nivel", "porcentaje", "texto"], "properties": { "nivel": { "type": "string", "enum": ["simple", "priorizado", "vital"] }, "porcentaje": { "type": ["number", "null"] }, "texto": { "type": "string" } } },
      "RiesgoSerie": { "type": "object", "required": ["serieId", "etiqueta", "niveles"], "properties": { "serieId": { "type": "string" }, "etiqueta": { "type": "string" }, "niveles": { "type": "array", "items": { "$ref": "#/components/schemas/NivelRiesgo" } } } },
      "PanoramaDto": { "type": "object", "required": ["alcance", "titulo", "resumen", "semestre", "semestreBase", "semestresDisponibles", "indicadores", "ranking", "series", "motivos", "riesgo"], "properties": { "alcance": { "$ref": "#/components/schemas/Alcance" }, "titulo": { "type": "string" }, "resumen": { "type": "string" }, "semestre": { "type": "string" }, "semestreBase": { "type": "string" }, "semestresDisponibles": { "type": "array", "items": { "type": "string" } }, "indicadores": { "type": "array", "items": { "$ref": "#/components/schemas/Indicador" } }, "ranking": { "type": "array", "items": { "$ref": "#/components/schemas/PosicionRanking" } }, "series": { "type": "array", "items": { "$ref": "#/components/schemas/Serie" } }, "motivos": { "type": "array", "items": { "$ref": "#/components/schemas/MotivosSerie" } }, "riesgo": { "type": "array", "items": { "$ref": "#/components/schemas/RiesgoSerie" } } } },
      "PanoramaResponse": { "type": "object", "required": ["data", "meta"], "properties": { "data": { "$ref": "#/components/schemas/PanoramaDto" }, "meta": { "$ref": "#/components/schemas/Meta" } } },
      "FichaEpsDto": { "type": "object", "required": ["epsId", "nombre", "resumen", "semestre", "semestreBase", "semestresDisponibles", "indicadores", "serie", "motivos", "motivosEspecificos", "riesgo"], "properties": { "epsId": { "type": "string" }, "nombre": { "type": "string" }, "resumen": { "type": "string" }, "semestre": { "type": "string" }, "semestreBase": { "type": "string" }, "semestresDisponibles": { "type": "array", "items": { "type": "string" } }, "indicadores": { "type": "array", "items": { "$ref": "#/components/schemas/Indicador" } }, "serie": { "$ref": "#/components/schemas/Serie" }, "motivos": { "type": "array", "items": { "$ref": "#/components/schemas/MotivoItem" } }, "motivosEspecificos": { "type": "array", "items": { "$ref": "#/components/schemas/MotivoItem" } }, "riesgo": { "type": "array", "items": { "$ref": "#/components/schemas/NivelRiesgo" } } } },
      "FichaEpsResponse": { "type": "object", "required": ["data", "meta"], "properties": { "data": { "$ref": "#/components/schemas/FichaEpsDto" }, "meta": { "$ref": "#/components/schemas/Meta" } } },
      "Fuente": { "type": "object", "required": ["nombre", "url", "licencia"], "properties": { "nombre": { "type": "string" }, "url": { "type": "string" }, "licencia": { "type": "string" } } },
      "MetadatosDto": { "type": "object", "required": ["territorio", "mesDesde", "mesHasta", "fuentes"], "properties": { "territorio": { "type": "string" }, "mesDesde": { "type": "string" }, "mesHasta": { "type": "string" }, "fuentes": { "type": "array", "items": { "$ref": "#/components/schemas/Fuente" } } } },
      "MetadatosResponse": { "type": "object", "required": ["data", "meta"], "properties": { "data": { "$ref": "#/components/schemas/MetadatosDto" }, "meta": { "$ref": "#/components/schemas/Meta" } } },
      "MensajeChat": { "type": "object", "required": ["rol", "texto"], "properties": { "rol": { "type": "string", "enum": ["usuario", "asistente"] }, "texto": { "type": "string", "maxLength": 1000 } } },
      "ChatRequest": { "type": "object", "required": ["mensajes"], "properties": { "mensajes": { "type": "array", "minItems": 1, "maxItems": 12, "items": { "$ref": "#/components/schemas/MensajeChat" } }, "epsSeleccionadas": { "type": "array", "items": { "type": "string" } } } },
      "FuenteChat": { "type": "object", "required": ["herramienta", "semestre"], "properties": { "herramienta": { "type": "string" }, "semestre": { "type": "string" } } },
      "AccionChat": { "type": "object", "required": ["tipo", "eps", "texto"], "properties": { "tipo": { "type": "string", "enum": ["ver-ficha", "comparar"] }, "eps": { "type": "array", "items": { "type": "string" } }, "texto": { "type": "string" } } },
      "ChatDto": { "type": "object", "required": ["respuesta", "fuentes", "sugerencias", "accion", "generadoPor"], "properties": { "respuesta": { "type": "string" }, "fuentes": { "type": "array", "items": { "$ref": "#/components/schemas/FuenteChat" } }, "sugerencias": { "type": "array", "maxItems": 3, "items": { "type": "string" } }, "accion": { "oneOf": [{ "$ref": "#/components/schemas/AccionChat" }, { "type": "null" }] }, "generadoPor": { "type": "string", "enum": ["ia", "respaldo"] } } },
      "ChatResponse": { "type": "object", "required": ["data", "meta"], "properties": { "data": { "$ref": "#/components/schemas/ChatDto" }, "meta": { "$ref": "#/components/schemas/Meta" } } }
    }
  }
}
```

### 3.2 `scripts/gen-api.mjs` (cambio de T1)

- En `leerOpenapi()`, la rama de `OPENAPI_PATH` devuelve `{ origen, etiqueta: path.relative(process.cwd(), origen), texto }`.
- La rama de la URL devuelve `{ origen, etiqueta: origen, texto }`.
- La cabecera pasa a ser `` `// Generado por pnpm gen:api desde ${etiqueta}. No editar a mano.\n` ``.
- Los mensajes de error y el `console.log` final no cambian (siguen con `origen`).
- Resultado: la primera línea es `// Generado por pnpm gen:api desde contrato/openapi.provisional.json. No editar a mano.`

### 3.3 `eslint.config.mjs` (cambio de T1)

Dentro de `globalIgnores([...])`, después de `"next-env.d.ts",`, se agrega la línea `"src/lib/api-types.ts",`. No cambia nada más.

### 3.4 `src/lib/tipos-api.ts`

```ts
import type { components } from "@/lib/api-types";

type Esquemas = components["schemas"];

export type SaludResponse = Esquemas["SaludResponse"];
export type PanoramaResponse = Esquemas["PanoramaResponse"];
export type FichaEpsResponse = Esquemas["FichaEpsResponse"];
export type MetadatosResponse = Esquemas["MetadatosResponse"];
export type ChatRequest = Esquemas["ChatRequest"];
export type ChatResponse = Esquemas["ChatResponse"];
export type ProblemaDto = Esquemas["ProblemaDto"];
```

### 3.5 `package.json` y `vitest.config.mts` (T2)

- Comando de instalación: `pnpm add -D --save-exact vitest@3.2.4 jsdom@26.1.0 @testing-library/react@16.3.0 @testing-library/dom@10.4.0`. Se guardan sin `^`.
- No se agregan `@vitejs/plugin-react` ni `vite-tsconfig-paths`: las pruebas son `.ts` sin JSX y el alias se declara a mano.
- No se cambian `@types/node` ni `engines`.
- Script: `"test": "vitest run"`, después de `"gen:api"`.
- `vitest.config.mts`, contenido exacto:

```ts
import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
  },
  test: {
    environment: "jsdom",
    include: ["src/**/*.test.ts"],
  },
});
```

T4 agrega una línea a ese archivo (sección 3.10). Dentro de `test`, después de `include`, va `setupFiles: ["./vitest.preparar-jsdom.ts"],`. No cambia nada más.

### 3.6 `src/lib/respaldo/medellin.ts` (contenido exacto)

Va con anotación de tipo y no como `.json`. Así TypeScript da a cada literal (`"sube"`, `"medellin"`) el tipo del contrato y `pnpm typecheck` falla si algo no cumple `PanoramaResponse`, sin `as` (RF-21). Para cambiarlo por datos reales se pega la respuesta real después de `=` y se conserva la anotación.

```ts
import type { PanoramaResponse } from "@/lib/tipos-api";

// Copia de EJEMPLO armada con docs/proyecto/arquitectura.md (spec 002, S-2).
// No son datos reales. Al reemplazarla por una respuesta real de
// GET /panorama/medellin, meta.datosHasta pasa a ser el valor real (RF-22).
export const respaldoMedellin: PanoramaResponse = {
  data: {
    alcance: { tipo: "medellin", eps: [] },
    titulo: "Todo Medellín",
    resumen: "Datos de ejemplo: el panorama real aparece cuando el servidor de datos responda.",
    semestre: "2026-S1",
    semestreBase: "2025-S1",
    semestresDisponibles: ["2026-S1", "2025-S1"],
    indicadores: [
      {
        serieId: "medellin",
        etiqueta: "Medellín",
        valor: 319.4,
        texto: "319,4",
        variacion: { porcentaje: 8.4, texto: "+8,4 %", tendencia: "sube" },
      },
    ],
    ranking: [
      {
        epsId: "savia",
        nombre: "Savia Salud",
        posicion: 1,
        tasa: 440.9,
        texto: "440,9",
        variacion: { porcentaje: 48.1, texto: "+48,1 %", tendencia: "sube" },
        elegida: false,
      },
    ],
    series: [],
    motivos: [],
    riesgo: [],
  },
  meta: { datosHasta: "ejemplo", unidad: "reclamos por cada 10.000 afiliados" },
};
```

### 3.7 `src/lib/api-client.ts`

```ts
import type { ChatRequest, ChatResponse, FichaEpsResponse, MetadatosResponse, PanoramaResponse, ProblemaDto, SaludResponse } from "@/lib/tipos-api";

export const LIMITE_GET_MS = 10_000;
export const LIMITE_CHAT_MS = 25_000;

export type ErrorApi =
  | { readonly tipo: "sin-configuracion" | "peticion-invalida" | "cancelada" | "tiempo-agotado" | "sin-red" | "respuesta-invalida" }
  | { readonly tipo: "problema"; readonly estadoHttp: number; readonly problema: ProblemaDto | null };

export type ResultadoApi<T> =
  | { readonly ok: true; readonly datos: T }
  | { readonly ok: false; readonly error: ErrorApi };

export function tieneUrlBase(): boolean;
export function obtenerSalud(signal?: AbortSignal): Promise<ResultadoApi<SaludResponse>>;
export function obtenerPanoramaMedellin(semestre?: string, signal?: AbortSignal): Promise<ResultadoApi<PanoramaResponse>>;
export function obtenerPanoramaMedellinSinCache(signal?: AbortSignal): Promise<ResultadoApi<PanoramaResponse>>; // GET /panorama/medellin sin semestre, cache "no-store" (RF-20, RF-41)
export function compararEps(eps: readonly string[], semestre?: string, signal?: AbortSignal): Promise<ResultadoApi<PanoramaResponse>>;
export function obtenerFicha(epsId: string, semestre?: string, signal?: AbortSignal): Promise<ResultadoApi<FichaEpsResponse>>;
export function obtenerMetadatos(signal?: AbortSignal): Promise<ResultadoApi<MetadatosResponse>>;
export function enviarChat(cuerpo: ChatRequest, signal?: AbortSignal): Promise<ResultadoApi<ChatResponse>>;
```

Funciones internas (no se exportan):

```ts
function leerUrlBase(): string | null; // lee process.env.NEXT_PUBLIC_API_URL escrito así, literal, en cada llamada
function construirUrl(base: string, ruta: string, consulta: ReadonlyArray<readonly [string, string]>): string;
interface OpcionesPeticion {
  readonly metodo: "GET" | "POST";
  readonly ruta: string;                                         // "/salud", "/eps/nueva-eps"…
  readonly consulta: ReadonlyArray<readonly [string, string]>;   // valores YA codificados
  readonly limiteMs: number;
  readonly cuerpo?: string;                                      // JSON ya serializado (solo POST)
  readonly sinCache?: boolean;                                   // true solo en obtenerPanoramaMedellinSinCache
  readonly signal?: AbortSignal;
}
async function pedir<T>(opciones: OpcionesPeticion): Promise<ResultadoApi<T>>;
```

- Ninguna función exportada lanza.
- `tieneUrlBase()` devuelve `leerUrlBase() !== null`.
- El `init` de `fetch` es `{ method, signal }`, más `headers: { "Content-Type": "application/json" }` y `body` solo en POST, más `cache: "no-store"` solo si `sinCache`. En los demás casos la clave `cache` no se escribe.
- No hay `console.*` en el archivo.

### 3.8 `src/lib/cache-medellin.ts`

```ts
import type { PanoramaResponse } from "@/lib/tipos-api";
export const CLAVE_CACHE_MEDELLIN = "mieps:medellin";
export function esObjeto(valor: unknown): valor is Record<string, unknown>; // typeof "object", no null, no arreglo
export function esCopiaValida(valor: unknown): valor is PanoramaResponse;    // forma válida de copia (spec)
export function leerCopiaMedellin(): PanoramaResponse;                       // nunca lanza
export function guardarCopiaMedellin(copia: PanoramaResponse): void;          // nunca lanza
```

### 3.9 `src/lib/estado-back.ts` y `src/hooks/useEstadoBack.ts`

```ts
// src/lib/estado-back.ts
import type { PanoramaResponse } from "@/lib/tipos-api";
export type EstadoBack = "conectando" | "listo" | "sin-conexion";
export interface InstantaneaBack {
  readonly estado: EstadoBack;
  readonly contador: number;
  readonly copiaMedellin: PanoramaResponse;
}
export const VENTANA_MS = 90_000;
export const PAUSA_MS = 2_000;
export const TICK_MS = 1_000;
export const CONTADOR_MAXIMO = 90;
export function suscribir(oyente: () => void): () => void;
export function obtenerInstantanea(): InstantaneaBack;
export function obtenerInstantaneaServidor(): InstantaneaBack;
export function iniciarSecuencia(): void;   // idempotente
export function reintentar(): void;
export function reiniciarParaPruebas(): void;

// src/hooks/useEstadoBack.ts (sin "use client": no es un componente)
import type { EstadoBack } from "@/lib/estado-back";
export interface ValorEstadoBack {
  readonly estado: EstadoBack;
  readonly contador: number;
  readonly reintentar: () => void;
  readonly copiaMedellin: PanoramaResponse;
}
export function useEstadoBack(): ValorEstadoBack;
// cuerpo exacto:
//   const instantanea = useSyncExternalStore(suscribir, obtenerInstantanea, obtenerInstantaneaServidor);
//   useEffect(() => { iniciarSecuencia(); }, []);
//   return { estado: instantanea.estado, contador: instantanea.contador, reintentar, copiaMedellin: instantanea.copiaMedellin };
```

### 3.10 `vitest.preparar-jsdom.ts` (enmienda de T4)

**Problema medido en T4:** con Node 25.2.1, el `localStorage` global experimental de Node (Web Storage, activo por defecto desde Node 22+/25) tapa al de jsdom en Vitest. `localStorage.length` da `undefined`, lo que rompe toda prueba que use almacenamiento: RF-18 en T4 y, después, T5, T6 y T8. La bandera `--no-experimental-webstorage` lo arregla, pero no existe en Node 20 (`engines` es `>=20.9.0`), así que **no** se pone en el script `test` ni en `NODE_OPTIONS`.

**Solución:** un archivo de preparación de Vitest que, solo en el entorno jsdom, toma `localStorage`, `sessionStorage` y `Storage` de la ventana de jsdom y los define en `globalThis` con `Object.defineProperty` (`configurable`, `writable` y `enumerable` en `true`).
- Funciona igual en Node 20 a 25: si Node no trae almacenamiento propio, vuelve a definir el mismo objeto de jsdom.
- Incluye `Storage` para que `vi.spyOn(Storage.prototype, …)` espíe la clase de jsdom y no la de Node.
- La instancia de jsdom se lee del global `jsdom` que crea el entorno jsdom de Vitest. En el entorno node no existe, así que el archivo no hace nada; en las pruebas `.servidor.` el servidor sigue sin almacenamiento propio (RF-28, RF-30) y esas pruebas lo simulan con `vi.stubGlobal`.
- Va en la raíz del repositorio y no en `src/`. Así no altera las búsquedas de RNF-3 (`git grep "localStorage" -- src ':!*.test.*'`), y `tsconfig.json` igual lo revisa.

**El código bajo prueba no cambia:** `cache-medellin.ts` sigue usando `window.localStorage` sin ramas ni detecciones especiales para pruebas. Ningún archivo de `src/` importa este archivo.

Contenido exacto:

```ts
// Preparación de Vitest (spec 002, enmienda de T4).
// Node 22+ trae un almacenamiento web global propio que, en Vitest, tapa al de jsdom.
// En el entorno jsdom se reponen en globalThis los objetos de la ventana de jsdom.
// En el entorno node no existe el global `jsdom` y este archivo no hace nada.
const NOMBRES = ["localStorage", "sessionStorage", "Storage"] as const;

const instancia: unknown = Reflect.get(globalThis, "jsdom");

if (typeof instancia === "object" && instancia !== null && "window" in instancia) {
  const ventana: unknown = instancia.window;
  if (typeof ventana === "object" && ventana !== null) {
    for (const nombre of NOMBRES) {
      const valor: unknown = Reflect.get(ventana, nombre);
      if (valor !== undefined) {
        Object.defineProperty(globalThis, nombre, { value: valor, configurable: true, writable: true, enumerable: true });
      }
    }
  }
}

export {};
```

`export {};` hace falta porque `tsconfig.json` usa `isolatedModules` y un archivo sin `import` ni `export` se trata como script global.

## 4. Algoritmos

### 4.1 Cliente (`pedir`, versión final de T4)

```
leerUrlBase():
  valor = process.env.NEXT_PUBLIC_API_URL
  si valor es undefined o valor.trim() === "": devolver null
  devolver valor.trim()

construirUrl(base, ruta, consulta):
  url = base.replace(/\/+$/, "") + ruta
  si consulta.length > 0: url += "?" + consulta.map(([n, v]) => n + "=" + v).join("&")
  devolver url

pedir<T>(op):
  base = leerUrlBase(); si null → { ok: false, error: { tipo: "sin-configuracion" } }
  si op.signal?.aborted → { ok: false, error: { tipo: "cancelada" } }          (no llama a fetch)
  url = construirUrl(base, op.ruta, op.consulta)
  controlador = new AbortController(); agotado = false
  temporizador = setTimeout(() => { agotado = true; controlador.abort(); }, op.limiteMs)
  alAbortar = () => controlador.abort()
  op.signal?.addEventListener("abort", alAbortar, { once: true })
  try:
    respuesta = await fetch(url, init con signal: controlador.signal)
    texto = await respuesta.text()          (el límite cubre también la lectura del cuerpo)
  catch:
    si op.signal?.aborted → cancelada
    si agotado → tiempo-agotado
    si no → sin-red
  finally:
    clearTimeout(temporizador); op.signal?.removeEventListener("abort", alAbortar)
  si !respuesta.ok:
    problema: ProblemaDto | null = null
    si (respuesta.headers.get("content-type") ?? "").includes("application/problem+json"):
      try problema = JSON.parse(texto) catch → problema = null
    → { ok: false, error: { tipo: "problema", estadoHttp: respuesta.status, problema } }
  try datos: T = JSON.parse(texto) catch → { ok: false, error: { tipo: "respuesta-invalida" } }
  → { ok: true, datos }
```

`try/catch/finally` con dos valores (`respuesta` y `texto`): se resuelve con una función interna `async function ejecutar(url, init): Promise<{ respuesta: Response; texto: string }>`, que hace las dos esperas y se llama dentro del `try`. Así el resultado del `try` se asigna a una sola constante.

Funciones públicas:
- `obtenerSalud(s)` = `pedir({ metodo: "GET", ruta: "/salud", consulta: [], limiteMs: LIMITE_GET_MS, signal: s })`.
- Para `semestre`, `consulta` lleva `["semestre", encodeURIComponent(semestre)]` solo si `semestre !== undefined`.
- `obtenerFicha`: `ruta = "/eps/" + encodeURIComponent(epsId)`.
- `compararEps`: primero, si `!tieneUrlBase()`, devuelve `sin-configuracion`. Si `eps.length === 0`, devuelve `peticion-invalida`. Si no, `consulta = [["eps", eps.map(encodeURIComponent).join(",")], ...semestre]` (`eps` primero).
- `obtenerPanoramaMedellinSinCache(s)` es igual que `obtenerPanoramaMedellin(undefined, s)` pero con `sinCache: true`.
- `enviarChat(c, s)`: `metodo: "POST"`, `ruta: "/chat"`, `cuerpo: JSON.stringify(c)`, `limiteMs: LIMITE_CHAT_MS`.

**Versión de T3 (sin límite ni cancelación):** `pedir` hace `fetch(url, { ...init, signal: op.signal })` directamente, sin `AbortController`, sin temporizador y sin la comprobación previa de `aborted`, y todo error de `fetch` da `sin-red`. T4 la reemplaza por el algoritmo de arriba.

### 4.2 Copia de Medellín

```
esObjeto(v) = typeof v === "object" && v !== null && !Array.isArray(v)
esCopiaValida(v) = esObjeto(v) && esObjeto(v.data) && esObjeto(v.meta) && typeof v.meta.datosHasta === "string"

leerCopiaMedellin():
  si typeof window === "undefined": devolver respaldoMedellin          (RF-28)
  try:
    texto = window.localStorage.getItem(CLAVE_CACHE_MEDELLIN)
    si texto === null: devolver respaldoMedellin
    valor: unknown = JSON.parse(texto)
    devolver esCopiaValida(valor) ? valor : respaldoMedellin
  catch: devolver respaldoMedellin                                      (RF-24)

guardarCopiaMedellin(copia):
  si typeof window === "undefined": return                              (RF-28)
  try: window.localStorage.setItem(CLAVE_CACHE_MEDELLIN, JSON.stringify(copia))
  catch: (nada)                                                         (RF-26)
```

### 4.3 Almacén del estado del back (`src/lib/estado-back.ts`)

Variables del módulo:
- `instantanea: InstantaneaBack | null = null` e `instantaneaServidor: InstantaneaBack | null = null`.
- `oyentes = new Set<() => void>()`, `iniciada = false`, `idVentana = 0`, `inicioVentana = 0`.
- `intervalo`, `temporizadorVentana` y `temporizadorPausa` (los tres `ReturnType<typeof setTimeout> | null = null`; el de intervalo con `setInterval`).
- `controladorIntento: AbortController | null = null`.

```
crearInicial() = Object.freeze({ estado: tieneUrlBase() ? "conectando" : "sin-conexion", contador: 0, copiaMedellin: respaldoMedellin })
obtenerInstantaneaServidor(): si instantaneaServidor === null → instantaneaServidor = crearInicial(); devolverla      (misma referencia siempre)
obtenerInstantanea(): devolver instantanea ?? obtenerInstantaneaServidor()
suscribir(oyente): oyentes.add(oyente); devolver () => { oyentes.delete(oyente); }
publicar(cambios: Partial<InstantaneaBack>): instantanea = Object.freeze({ ...obtenerInstantanea(), ...cambios }); para cada oyente: oyente()
segundos() = Math.min(CONTADOR_MAXIMO, Math.floor((performance.now() - inicioVentana) / 1000))
limpiarTemporizadores(): clearInterval/clearTimeout de los tres si no son null; ponerlos en null

iniciarSecuencia():                                         [T6]
  si iniciada: return; iniciada = true                      (RF-31)
  publicar({ copiaMedellin: leerCopiaMedellin() })          (RF-32)
  si !tieneUrlBase(): publicar({ estado: "sin-conexion", contador: 0 }); return     (RF-34)
  abrirVentana()                                            (RF-33)

abrirVentana():                                             [T6; el temporizador de ventana se agrega en T7]
  limpiarTemporizadores(); idVentana += 1; id = idVentana
  inicioVentana = performance.now()
  publicar({ estado: "conectando", contador: 0 })
  intervalo = setInterval(alPasarSegundo, TICK_MS)          (RF-35)
  temporizadorVentana = setTimeout(() => vencerVentana(id), VENTANA_MS)   [T7]
  void intentar(id)

alPasarSegundo():                                           [T6]
  si obtenerInstantanea().estado !== "conectando": return
  s = segundos(); si s !== obtenerInstantanea().contador: publicar({ contador: s })

async intentar(id):                                         [T6; reintento en T7; actualización en T8]
  temporizadorPausa = null
  controlador = new AbortController(); controladorIntento = controlador
  r = await obtenerSalud(controlador.signal)
  si id !== idVentana o obtenerInstantanea().estado !== "conectando": return
  si r.ok:
    contador = segundos(); limpiarTemporizadores(); controladorIntento = null
    publicar({ estado: "listo", contador })                 (RF-36)
    void actualizarCopia(r.datos)                           [T8]
    return
  si r.error.tipo === "cancelada": return                   [T7]
  temporizadorPausa = setTimeout(() => { void intentar(id); }, PAUSA_MS)    [T7] (RF-37)

vencerVentana(id):                                          [T7] (RF-38)
  si id !== idVentana o obtenerInstantanea().estado !== "conectando": return
  limpiarTemporizadores()
  controladorIntento?.abort(); controladorIntento = null
  publicar({ estado: "sin-conexion", contador: CONTADOR_MAXIMO })

reintentar():                                               [T7] (RF-39, RF-40)
  si !iniciada o obtenerInstantanea().estado !== "sin-conexion" o !tieneUrlBase(): return
  abrirVentana()

leerDatosHastaSalud(salud: unknown): string | null          [T8]
  si !esObjeto(salud) o !esObjeto(salud.data): devolver null
  v = salud.data.datosHasta; devolver typeof v === "string" ? v : null

async actualizarCopia(salud: unknown):                      [T8] (RF-41 a RF-43)
  datosHasta = leerDatosHastaSalud(salud)
  si datosHasta !== null y datosHasta === obtenerInstantanea().copiaMedellin.meta.datosHasta: return    (RF-42)
  r = await obtenerPanoramaMedellinSinCache()
  si !r.ok o !esCopiaValida(r.datos): return                (RF-43)
  guardarCopiaMedellin(r.datos)                             (RF-25, RF-26)
  publicar({ copiaMedellin: r.datos })                      (RF-41)

reiniciarParaPruebas():                                     [T6]
  limpiarTemporizadores(); controladorIntento?.abort(); controladorIntento = null
  idVentana += 1; iniciada = false; instantanea = null; instantaneaServidor = null; oyentes.clear()
```

Mientras T7 no exista, `reintentar` se declara con cuerpo vacío (`export function reintentar(): void {}`) para que el hook compile.

El orden de los temporizadores a los 90 000 ms es seguro: el de la ventana se crea al abrirla, antes que cualquier pausa que venza en el mismo milisegundo, así que se ejecuta primero y la pausa ya no lanza el intento (RF-37).

## 5. Decisiones

| Decisión | Alternativa descartada y por qué |
| --- | --- |
| Vitest **3.2.4**, jsdom **26.1.0**, @testing-library/react **16.3.0** y @testing-library/dom **10.4.0** (par obligatorio de la anterior), guardadas sin `^`. **Pendiente de confirmar (pregunta Q1).** | Vitest 5 y jsdom 31, que propone la guía de Next 16.5 (`node_modules/next/dist/docs/app/guides/testing/vitest.md`): exigen Node 24.15+ y `@types/node@24`. El Mac del equipo tiene Node 25.2.1 (Homebrew) y no consta que esas versiones lo acepten, y obligaría a cambiar `@types/node`. Además, sin acceso al registro no se pueden fijar sus versiones exactas. |
| Sin `@vitejs/plugin-react` ni `vite-tsconfig-paths`: las pruebas son `.ts` sin JSX (se usa `createElement` y `renderHook`) y el alias `@` se declara en `vitest.config.mts`. | Seguir la guía de Next al pie de la letra: agrega dos dependencias que esta spec no necesita (RNF-7). |
| Script `"test": "vitest run"`. | `"vitest"` a secas: queda en modo de vigilancia y no termina en la verificación ni en CI. |
| Respaldo como módulo `src/lib/respaldo/medellin.ts` con `const respaldoMedellin: PanoramaResponse = {…}`. | `medellin.json` (nombre de `tareas/jose.md`): TypeScript ensancha `"sube"` a `string` y no cumple el tipo sin `as`, lo que incumple RF-21. Un validador en ejecución tampoco haría fallar `pnpm typecheck`. |
| El cliente devuelve `ResultadoApi<T>` y nunca lanza. | Lanzar errores tipados: TypeScript no tipa `catch`, y cada pantalla tendría que hacer `instanceof`. |
| Límite propio con `setTimeout` + `AbortController` en `pedir`. | `AbortSignal.timeout` y `AbortSignal.any`: no los mueven los temporizadores falsos de Vitest, así que no se podrían probar RF-12 ni RF-38. |
| Variante `obtenerPanoramaMedellinSinCache` para la actualización (H-5). | Un parámetro `opciones` en `obtenerPanoramaMedellin`: ensucia la firma que usan las pantallas. |
| El almacén vive en `src/lib/estado-back.ts` (sin React) y el hook en `src/hooks/` es una capa delgada (H-1, AGENTS.md). | Todo dentro del hook con `useState` y `useEffect`: una secuencia por componente, que incumple RF-31. Context con Provider: la spec lo excluye. |
| El contador sale de `performance.now()` y no de contar ticks; un `setInterval` de 1 s solo refresca el valor (H-6). | `Date.now()`: cambia si el usuario mueve la hora del sistema. |
| `typeof window === "undefined"` para saber si se corre en el servidor. | `typeof localStorage`: Node 22+ puede tener un `localStorage` global y el servidor lo tocaría (RF-28). |
| `gen:api` escribe en la cabecera el origen relativo (`contrato/openapi.provisional.json`). | Dejar la ruta absoluta: cambia en cada máquina (incumple RF-4 entre computadores) y expone el usuario del sistema en el repositorio. |
| ESLint ignora `src/lib/api-types.ts`. | Lintear el archivo generado: una regla nueva podría romper `pnpm lint` por código que no se edita a mano. |
| Pruebas con temporizadores falsos explícitos: `vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout", "setInterval", "clearInterval", "Date", "performance"] })`. | Los valores por defecto: cambian entre versiones de Vitest y podrían no incluir `performance`. |
| (Enmienda de T4) Archivo de preparación `vitest.preparar-jsdom.ts`, que en el entorno jsdom devuelve a `globalThis` el `localStorage`, el `sessionStorage` y el `Storage` de jsdom (sección 3.10). | `NODE_OPTIONS=--no-experimental-webstorage` en el script `test`: la bandera no existe en Node 20 y el script fallaría. `environmentOptions` o `happy-dom`: no resuelven que Node tape el global, o agregan una dependencia. Una rama "si estamos en pruebas" en `cache-medellin.ts`: el código de producción no debe saber que lo prueban. Ponerlo en `src/test/`: rompería la búsqueda de RNF-3 que fija la spec. |
| `cleanup()` explícito en `afterEach`. | Confiar en la limpieza automática de Testing Library: solo se registra con `globals: true`, que no se usa. |

**Dependencias nuevas** (solo de desarrollo, versión exacta): `vitest@3.2.4`, `jsdom@26.1.0`, `@testing-library/react@16.3.0` y `@testing-library/dom@10.4.0`. No hay más.

## 6. Pruebas

Las tareas fijan cada caso con su entrada y salida. Resumen por RF:

| RF / RNF | Dónde | Caso clave |
| --- | --- | --- |
| RF-1, RF-2, RF-4 | T1 (comando) | `gen:api` con `OPENAPI_PATH`, cabecera relativa, 7 esquemas y 6 rutas; la segunda ejecución es idéntica (`cmp`) |
| RF-5 | T1 (`pnpm typecheck`) y T9 (`git grep`) | Alias de `components["schemas"]`; ningún `interface` o `type` de respuesta fuera de `tipos-api.ts` |
| RF-6 a RF-11, RF-14 a RF-17, RF-20 | `api-client.test.ts` (T3) | URLs exactas, `eps=a%20b,c%2Cd`, lista vacía, `sin-configuracion`, cuerpo intacto, `problema`, `respuesta-invalida`, `sin-red`, `cache` |
| RF-12, RF-13, RF-17, RF-18 | `api-client.tiempo.test.ts` (T4) | 10 s y 25 s, señal abortada antes y durante, precedencia, chat sin consola ni almacenamiento |
| RF-21, RF-22 | `respaldo/medellin.test.ts` (T2), `cache-medellin.test.ts` (T5) y comprobación negativa con `pnpm typecheck` (T2) | `datosHasta === "ejemplo"`, forma válida, `"subiendo"` rompe el tipo |
| RF-23 a RF-27 | `cache-medellin.test.ts` (T5) | Ausente, corrupta, forma inválida, `getItem` y `setItem` que lanzan, una sola clave |
| RF-28 | `cache-medellin.servidor.test.ts` (T5) y `useEstadoBack.servidor.test.ts` (T6), con `// @vitest-environment node` | Respaldo sin llamar a `localStorage` |
| RF-29 a RF-36 | `useEstadoBack.arranque.test.ts` (T6) y `useEstadoBack.servidor.test.ts` (T6) | Primer render, Strict Mode, copia tras montar, contador monotónico, `listo` congelado |
| RF-35, RF-37 a RF-40 | `useEstadoBack.ventana.test.ts` (T7) | 45 intentos con 503 hasta 90 s, señal abortada a los 90 s, tope 90, sin intentos automáticos, `reintentar` |
| RF-20, RF-25 a RF-27, RF-41 a RF-43 | `useEstadoBack.actualizacion.test.ts` (T8) | `no-store`, guardado, ausente/igual/error/forma inválida, `setItem` que lanza |
| RF-19, RNF-1 a RNF-4, RNF-8, RNF-9 | T9 | Build sin variable, `git grep` con `':!*.test.*'`, Chrome DevTools en `/` y `/sobre` |

**Verificación visual (solo T9, RNF-9):** `pnpm dev` en segundo plano. Con el MCP chrome-devtools, abrir `/` y `/sobre` a 375 × 812 y a 1280 × 800, tomar captura, revisar `list_console_messages` (sin errores) y evaluar `() => document.documentElement.scrollWidth <= innerWidth`, que debe dar `true`.

## 7. Riesgos

| Riesgo | Cómo se nota | Qué hacer |
| --- | --- | --- |
| Vite 7, que instala Vitest 3.2.4, exige Node ^20.19 o ≥ 22.12 | `pnpm test` falla al arrancar con un error de versión de Node | `BLOQUEADO` con la salida de `node --version` |
| pnpm 10 ignora el script de instalación de `esbuild` | Aviso "Ignored build scripts: esbuild" en T2 | Se acepta si `pnpm test` corre. Si falla por el binario de esbuild, `BLOQUEADO` (no tocar `pnpm-workspace.yaml`). |
| `"performance"` no se acepta en `toFake` o `vi.setSystemTime` mueve `performance.now()` | Error de tipos en la prueba, o el contador del cambio de reloj no da 13 | `BLOQUEADO` (no cambiar la prueba) |
| openapi-typescript 7 nombra distinto un esquema o no genera `components["schemas"]` | `pnpm typecheck` falla en `tipos-api.ts` (T1) | `BLOQUEADO` con el error |
| Cuando el back publique su `openapi.json`, las rutas lleven `/api/v1` o los nombres difieran | Diferencias al regenerar (RF-3) | Fuera de esta spec: `/sdd-change` |
| `Response`, `Headers` o `DOMException` no existen en el entorno jsdom | `ReferenceError` en las pruebas | `BLOQUEADO` |
| `mockResolvedValue` reutiliza el mismo `Response` y la segunda lectura del cuerpo falla | Un caso da `sin-red` cuando se esperaba otra cosa | Las tareas usan siempre `mockImplementation(async () => respuestaJson(…))`, que crea un `Response` nuevo por llamada |
| `next build` revisa los tipos de las pruebas y de `vitest.config.mts` (los incluye `tsconfig.json`) | Error de tipos en `pnpm build` | Se corrige en la misma tarea, sin `any`, sin `as` y sin `@ts-ignore`; si no se puede, `BLOQUEADO` |
| (Enmienda de T4) La preparación no repone el almacenamiento de jsdom en el entorno real: Vitest no expone el global `jsdom`, `Object.defineProperty` lanza porque Node define `localStorage` como no configurable, o `localStorage.length` sigue en `undefined` | La prueba de RF-18 falla sin `NODE_OPTIONS`, o aparece un `TypeError: Cannot redefine property` | `BLOQUEADO` con lo medido: `node --version`, salida de `pnpm test` y el resultado de agregar temporalmente `console.log(typeof Reflect.get(globalThis, "jsdom"), localStorage.length)` al principio de la prueba de RF-18, quitándolo después. No probar otras soluciones por cuenta propia. |
| Hay un `.env*` local con `NEXT_PUBLIC_API_URL` que Next carga en el build | Nada visible: el build no hace peticiones porque ningún componente usa el hook en esta spec | No leer ni listar el contenido de `.env*`; RF-19 se prueba con `env -u NEXT_PUBLIC_API_URL` |

## 8. Skills para el implementador

- `sdd`: en todas las tareas.
- `ui-mi-eps`: en T3 a T9 (forma de pedir datos, caché de Medellín y verificación con DevTools en T9).
- `vercel-react-best-practices`: en T6, T7 y T8 (hook con `useSyncExternalStore`).
- `frontend-design` y `web-design-guidelines`: no hacen falta (no hay cambios visibles).

## 9. Pregunta abierta

- **Q1.** ¿Qué versiones de Vitest y jsdom?
  - **A (Recomendado):** Vitest 3.2.4 y jsdom 26.1.0, con @testing-library/react 16.3.0 y @testing-library/dom 10.4.0, sin tocar `@types/node` ni `engines`. Son versiones exactas conocidas y funcionan con el Node 25.2.1 instalado.
  - **B:** Vitest 5 y jsdom 31, como dice la guía de Next 16.5. Exige Node 24.15+ en todos los equipos y `@types/node@24`, y las versiones exactas se fijarían con `pnpm add -D --save-exact <paquete>@<mayor>` al instalar.

  Solo afecta a T2.

---

# Cambio 2026-12-04 — Contrato real, respaldo real y sin "ejemplo"

Spec: `specs/002-cliente-api-y-cache/spec.md`, nota "Cambio 2026-12-04", T-1, RF-1 a RF-3, RF-21, RF-22, RF-41, RF-42, RF-44 a RF-49 y D-6 a D-11 (aprobados por José el 2026-12-04). Tareas T10 a T19 de `tasks.md`. Los comandos se corren en la raíz del repositorio.

## C.1 Resumen

1. Se renombran los alias de `src/lib/tipos-api.ts` a los nombres reales (T10, refactor puro) y se regeneran los tipos desde `contrato/openapi.json` (T11); `contrato/openapi.provisional.json` se borra.
2. T11 deja todo compilando y en verde con cambios mínimos: renombres de campos que imponen los tipos, `/sobre` con `periodo.texto` y fuentes sin enlace (D-11), ficha con objetos de serie y datos de prueba en la forma real.
3. `estado-back.ts` compara `meta.datosHasta` de `/salud` (D-9, T12). Se elimina todo lo de "ejemplo" (`esCopiaEjemplo`, `AvisoEjemplo`, la línea "Cifras de ejemplo" y el bloqueo del selector) (T13). El respaldo pasa a ser la respuesta real (T14).
4. Vistas con los textos del back: selector con `etiqueta`/`codigo` (T15), eje y tabla con `puntos[].etiqueta` y riesgo con `clasificaciones[].etiqueta` (T16), y valores `null` de `posicion` y `semestreBase` (T17).
5. T18 hace las comprobaciones automáticas y T19 la verificación visual con chrome-devtools, con el back real y con el back apagado.

## C.2 Archivos

| Archivo | Acción (tarea) | Única responsabilidad | RF |
| --- | --- | --- | --- |
| `contrato/openapi.json` | se versiona tal cual (ya existe, sin seguimiento) | Contrato real del back | RF-1, RF-2 |
| `contrato/openapi.provisional.json` | borra (T11) | — | RF-1 |
| `src/lib/api-types.ts` | regenera (T11) | Tipos del contrato real; no se edita a mano | RF-2, RF-4 |
| `src/lib/tipos-api.ts` | modifica (T10, T11) | Alias con los nombres reales de los esquemas (C.3.1) | RF-5, RF-44 |
| Todo archivo de `src/` que usa un alias viejo | modifica (T10, con un comando) | Renombre de tipos | RF-44 |
| `contrato/respaldo_panorama_medellin.json` | se mueve desde la raíz (T14) | Fuente del respaldo y de su prueba | RF-21, RF-47 |
| `src/lib/respaldo/medellin.ts` | modifica (T11), se regenera (T14) | Respaldo tipado: la respuesta real, sin cambios | RF-21, RF-22 |
| `src/lib/respaldo/medellin.test.ts` | reescribe (T14) | Respaldo igual al JSON y `datosHasta` real | RF-21, RF-22 |
| `src/lib/estado-back.ts` | modifica (T12) | `leerDatosHastaSalud` lee `meta.datosHasta` | RF-41, RF-42 |
| `src/lib/panorama-vista.ts` | modifica (T13, T16, T17) | Textos fijos: sin "ejemplo", sin `nombreNivel`, con `textoPuesto` y `TEXTO_SIN_COMPARAR` | RF-22, RF-45, RF-49 |
| `src/components/panorama/AvisoEjemplo.tsx` | borra (T13) | — | RF-22 |
| `src/components/panorama/AvisoConexion.tsx` | modifica (T13) | Prop `datosHasta: string \| null` en vez de `copiaEsEjemplo` | RF-48 |
| `PanelPanorama.tsx`, `ficha/PanelFicha.tsx`, `sobre/PanelFuentes.tsx`, `chat/VentanaChat.tsx` | modifica (T13) | Sin aviso de ejemplo; nueva prop del aviso | RF-22, RF-48 |
| `src/hooks/usePanorama.ts` | modifica (T11, T13, T15) | Sin `copiaEsEjemplo`; selector según `estado`; opciones `{ codigo, etiqueta }` | RF-45, RF-48 |
| `src/components/panorama/SelectorSemestre.tsx` | modifica (T15) | Muestra `etiqueta`, envía `codigo` | RF-45 |
| `EjeMeses.tsx`, `TablaTendencia.tsx` | modifica (T11, T16) | `periodo` (T11) y luego `etiqueta` (T16) | RF-45 |
| `ListaMotivos.tsx`, `RepartoRiesgo.tsx` | modifica (T11, T16) | `principales`/`clasificaciones`, `porcentajeTexto`, `etiqueta` del back | RF-45, RF-46 |
| `GraficoRanking.tsx`, `TextoVariacion.tsx`, `TarjetaIndicador.tsx` | modifica (T11, T17) | `valor`, `semestreBase: string \| null`, `posicion` nula | RF-45, RF-46, RF-49 |
| `src/lib/ficha-vista.ts`, `src/components/ficha/BloquesFicha.tsx` | modifica (T11) | Ficha con objetos de serie | RF-45 |
| `src/lib/sobre-vista.ts`, `src/components/sobre/ListaFuentes.tsx` | modifica (T11) | `periodo.texto`; fuentes como texto, sin `url` | RF-45 (D-11) |
| `src/test/panorama-completo.test.datos.ts`, `src/test/ficha-completa.test.datos.ts` | reescribe (T11) | Datos de prueba con la forma real | RF-44 |
| Pruebas existentes (lista por tarea en `tasks.md`) | modifica (T11 a T15) | Siguen la forma real y el respaldo real | — |
| `src/components/panorama/RepartoRiesgo.test.ts` | crea (T16) | Etiqueta del back | RF-45 |
| `src/components/panorama/valores-nulos.test.ts` | crea (T17) | `null` en ranking, indicador, motivos y riesgo | RF-46, RF-49 |

RF-3 no tiene archivo: es el procedimiento para cambios futuros. RF-47 tampoco: el procedimiento de renovación queda en C.4.3.

## C.3 Interfaces

### C.3.1 `src/lib/tipos-api.ts` después de T11 (contenido exacto)

```ts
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
```

En T10 los mismos nombres apuntan a los esquemas provisionales (`RespuestaPanorama = Esquemas["PanoramaResponse"]`…; tabla de renombre en `tasks.md`, T10). `Tendencia` no es un esquema del contrato real: es el tipo del campo `VariacionDto.tendencia` (T-1).

### C.3.2 Funciones nuevas o cambiadas

```ts
// src/lib/estado-back.ts (T12) — interna
function leerDatosHastaSalud(salud: unknown): string | null; // esObjeto(salud) && esObjeto(salud.meta) && typeof salud.meta.datosHasta === "string" ? ese valor : null

// src/lib/ficha-vista.ts (T11)
export function principalesDe(serie: SerieMotivosDto | null | undefined): readonly MotivoPrincipalDto[];   // esObjeto(serie) ? listaSegura(serie.principales) : []
export function clasificacionesDe(serie: SerieRiesgoDto | null | undefined): readonly ClasificacionRiesgoDto[]; // esObjeto(serie) ? listaSegura(serie.clasificaciones) : []
export function motivosComoSerie(ficha: RespuestaFicha, principales: readonly MotivoPrincipalDto[]): readonly SerieMotivosDto[];
//   → [{ serieId: ficha.data.epsId, etiqueta: ficha.data.nombre, principales: [...principales], nota: null }]
export function riesgoComoSerie(ficha: RespuestaFicha): readonly SerieRiesgoDto[];
//   → [{ serieId: ficha.data.epsId, etiqueta: ficha.data.nombre, clasificaciones: [...clasificacionesDe(ficha.data.riesgo)], nota: null }]
export function seriesTendencia(ficha: RespuestaFicha): readonly SerieDto[]; // sin cambios de lógica

// src/lib/sobre-vista.ts (T11)
export function esMetadatosValido(valor: unknown): valor is RespuestaMetadatos;
//   data con territorio texto, periodo objeto con texto de tipo texto, y fuentes lista de { nombre: texto, licencia: texto }

// src/lib/panorama-vista.ts
//   T13: se borran DATOS_HASTA_EJEMPLO, TEXTO_FUENTE_EJEMPLO y esCopiaEjemplo; lineaFuente siempre da `Fuente: Supersalud y ADRES · Semestre ${semestre}`.
//   T16: se borran NOMBRES_NIVEL y nombreNivel.
//   T17: se agregan:
export const TEXTO_SIN_COMPARAR = "Sin dato para comparar";
export function textoPuesto(posicion: number | null, nombre: string): string; // null → nombre; si no → `${posicion}. ${nombre}`

// src/components/panorama/AvisoConexion.tsx (T13)
interface Props {
  readonly estado: EstadoBack;
  readonly contador: number;
  readonly datosHasta: string | null; // null: la vista no muestra la copia de Medellín (ficha, /sobre, chat)
  readonly puedeReintentar: boolean;
  readonly onReintentar: () => void;
}
//   sin-conexion: datosHasta === null → "No pudimos conectar con los datos."
//                 si no → `No pudimos conectar con los datos. Ves la última copia guardada (datos hasta ${datosHasta}).`

// src/hooks/usePanorama.ts
//   T13: se quita `copiaEsEjemplo` de VistaPanorama; selectorHabilitado = copiaLeida && estado === "listo".
//   T15: readonly opcionesSemestre: readonly OpcionSemestreDto[];
// src/components/panorama/SelectorSemestre.tsx (T15)
//   readonly opciones: readonly OpcionSemestreDto[]; cada <option value={codigo}>{etiqueta}</option>

// TextoVariacion, TarjetaIndicador y GraficoRanking (T11): readonly semestreBase: string | null;
```

## C.4 Algoritmos

### C.4.1 Opciones del selector (T15)

```
lista = listaSegura(copia.data.semestresDisponibles)                // OpcionSemestreDto[]
si lista tiene alguna opción con codigo === semestreSeleccionado: opciones = lista
si no: opciones = [{ codigo: semestreSeleccionado, etiqueta: semestreSeleccionado }, ...lista]
```

### C.4.2 Variación sin semestre base (T17, RF-49)

```
si semestreBase === null: "Sin dato para comparar"                  (sin nombrar semestre, aunque haya variación)
si variacion === null:    "Sin dato para comparar con " + semestreBase
si no:                    flecha + lector + variacion.texto + " frente a " + semestreBase   (como hoy)
```

### C.4.3 Generar el respaldo (T14 y renovación futura, RF-47)

El JSON real vive en `contrato/respaldo_panorama_medellin.json` y `src/lib/respaldo/medellin.ts` se genera con este comando, que solo envuelve el JSON con la anotación de tipo (D-C1):

```sh
node -e 'const fs = require("node:fs"); const datos = JSON.parse(fs.readFileSync("contrato/respaldo_panorama_medellin.json", "utf8")); const cabecera = ["import type { RespuestaPanorama } from \"@/lib/tipos-api\";", "", "// Respuesta real de GET /panorama/medellin sin semestre, copiada de contrato/respaldo_panorama_medellin.json.", "// No se edita a mano (spec 002, RF-21 y RF-47).", ""].join("\n"); fs.writeFileSync("src/lib/respaldo/medellin.ts", cabecera + "export const respaldoMedellin: RespuestaPanorama = " + JSON.stringify(datos, null, 2) + ";\n");'
```

Renovar (fuera de este cambio): reemplazar el JSON por otra respuesta completa de `GET /panorama/medellin` sin `semestre` y volver a correr el comando.

## C.5 Decisiones

| Decisión | Alternativa descartada y por qué |
| --- | --- |
| **D-C1.** El respaldo sigue siendo un módulo `.ts` con anotación `RespuestaPanorama`, generado desde el JSON con el comando de C.4.3. | Importar el `.json`: TypeScript ensancha `"sube"` a `string` y no cumple el tipo sin `as` (RF-21). |
| **D-C2.** El JSON de la raíz se **mueve** a `contrato/respaldo_panorama_medellin.json` (sale de la raíz, no se borra). | Borrarlo: la spec pide una prueba que compare el respaldo campo por campo con ese JSON (criterios del cambio) y RF-47 necesita la fuente para renovar. Dejarlo en la raíz: ensucia la raíz. **Pendiente de confirmar con José**: el orquestador pidió borrarlo. |
| **D-C3.** Primero un renombre puro de alias (T10) con los tipos provisionales; después la regeneración (T11). | Hacerlo todo en T11: la tarea más grande se volvería inmanejable. Mantener los alias viejos (`MotivoItem` para `MotivoPrincipalDto`): nombres que ya no dicen la forma real. |
| **D-C4.** T11 solo hace los cambios que imponen los tipos y conserva lo que se ve (por ejemplo, el eje usa `periodo` hasta T16 y el selector usa `codigo` hasta T15). El respaldo de ejemplo se adapta a la forma real y sigue con `"ejemplo"` hasta T14. | Meter el respaldo real en T11: rompe a la vez decenas de pruebas que dependen de `"ejemplo"`. |
| **D-C5.** Orden "quitar ejemplo" (T13) antes de "respaldo real" (T14). Las aserciones de T13 se escriben para que valgan con los dos respaldos (regex en el aviso de conexión, línea de fuente `Semestre 2026-S1`). | El orden inverso obliga a editar dos veces las pruebas de `copiaEsEjemplo`. |
| **D-C6.** `AvisoConexion` recibe `datosHasta: string \| null`. `null` reemplaza al truco `copiaEsEjemplo={true}` que usaban ficha, `/sobre` y chat para el texto corto. | Conservar un booleano con otro nombre: dos props para un solo dato. |
| **D-C7.** `/sobre` muestra `` `${territorio} · ${periodo.texto}` `` y cada fuente como `` `${nombre} · Licencia: ${licencia}` ``, sin `<a>` (D-11). | Enlazar a un sitio fijo: el contrato no trae `url` y el front no inventa datos. |
| **D-C8.** Opción de semestre ausente en la lista: se antepone `{ codigo, etiqueta: codigo }` (C.4.1). | Ocultarla: el `<select>` no puede mostrar un valor sin su opción. Buscar la etiqueta en la comparación: más lógica para un caso límite. |
| **D-C9.** Con `semestreBase` en `null` se muestra "Sin dato para comparar" aunque haya variación (lectura literal de RF-49). | Mostrar la variación sin "frente a": la spec no lo pide. |
| **D-C10.** La ficha conserva `serieId = epsId` y `etiqueta = nombre` al envolver motivos y riesgo (como en la spec 005); `nota` va en `null` porque no se muestra. | Usar el objeto de serie del back tal cual: no sabemos qué `serieId` manda en la ficha y de él depende el color. |
| **D-C11.** Las pruebas de T12 usan versiones `"2030-01"` y `"2030-02"`. | Usar `"2026-06"`: el reemplazo masivo de T14 (`2026-06` → `2026-07`) las rompería. |
| **D-C12.** Renombres masivos con `rg -l … \| xargs perl -pi -e …` (perl está en Linux y macOS). | `sed` (prohibido por las reglas del equipo) o `sd` (no consta que esté instalado). |

## C.6 Pruebas

| RF | Tarea | Caso (entrada → salida) |
| --- | --- | --- |
| RF-44 | T10 | `rg` de los 13 alias viejos fuera de `api-types.ts` y `tipos-api.ts` → sin resultados; `pnpm typecheck` en 0 |
| RF-1, RF-2, RF-4 | T11, T18 | Cabecera `… desde contrato/openapi.json. …`; 6 rutas `/api/v1/…`; los 32 esquemas; regenerar dos veces → `cmp` en 0; el provisional no existe |
| RF-45 (sobre) | T11 | Metadatos con `periodo.texto = "enero de 2025 a junio de 2026"` → "Medellín · enero de 2025 a junio de 2026"; fuente → "Supersalud · Licencia: CC BY 4.0" y ningún enlace "Supersalud" |
| RF-45 (ficha) | T11 | `motivosComoSerie` y `riesgoComoSerie` con `principales` y `clasificaciones`; `principalesDe(undefined)` → `[]` |
| RF-41, RF-42 | T12 | Copia `2030-01`; `/salud` con `meta.datosHasta = "2030-01"` y `data.datosHasta = "2030-02"` → 1 llamada. Con `meta = "2030-02"` y `data = "2030-01"` → 2 llamadas y copia `2030-02`. `meta.datosHasta = 5` → 2 llamadas |
| RF-22, RF-48 | T13 | Ficha con `datosHasta: "ejemplo"` → sin "Estas cifras son de ejemplo" y 4 líneas "Fuente: … 2026-S1"; respaldo listo → selector habilitado |
| RF-21, RF-22 | T14 | `respaldoMedellin` `toStrictEqual` al JSON; `datosHasta === "2026-06"`; `"subiendo"` rompe `pnpm typecheck`; panel sin URL → "6. EPS Sura", aviso "(datos hasta 2026-06)" y ningún "ejemplo" |
| RF-45 (selector) | T15 | Opciones `[["2026-S1", "Primer semestre de 2026"], …]`; elegir `2025-S1` pide `…/panorama/medellin?semestre=2025-S1` |
| RF-45 (tendencia, riesgo) | T16 | Puntos `2025-01`/`ene 2025` → tabla y eje con "ene 2025" y sin "2025-01"; riesgo con etiqueta "Riesgo bajo (texto del back)" → la muestra y no "Simple" |
| RF-46, RF-49 | T17 | Puesto `posicion: null` → enlace "EPS Sura, ver ficha"; `valor: null` y `porcentaje: null` → "menos de 5 reclamos"; `semestreBase: null` → "Sin dato para comparar", sin "con", sin "frente a" ni "null" |
| Criterios del cambio | T18 | Búsquedas de la spec y de RNF-1 a RNF-5, build sin variable |
| RF-45, RF-48, RNF-9 | T19 | Chrome DevTools a 375 × 812 y 1280 × 800, back real y back apagado (detalle en la tarea) |

## C.7 Riesgos

| Riesgo | Cómo se nota | Qué hacer |
| --- | --- | --- |
| T11 es la tarea más grande (~300 líneas a mano, más el archivo generado) | Tarda más de 30 min o el modelo se pierde | Sigue el orden de la tarea; si `pnpm typecheck` falla en un archivo que la tarea no lista, `BLOQUEADO` |
| openapi-typescript genera `ProblemaDto.type` como obligatorio por su `default` | Nada en tiempo de ejecución; el tipo difiere de T-1 | Se acepta: el cliente no valida el problema |
| Los `description` del contrato ("por ejemplo savia") entran como comentarios en `api-types.ts` | El `rg` del criterio de la spec encuentra `ejemplo` en `src/lib/api-types.ts` | T18 lo admite y se avisa al orquestador (contradicción de la spec) |
| `PanoramaDto` real sigue teniendo `indicadores` | El `rg` del criterio encuentra `panorama.data.indicadores` en `BloquesPanorama.tsx` | T18 lo admite y se avisa al orquestador (contradicción de la spec) |
| Otra prueba dependía en silencio del respaldo `"ejemplo"` | `pnpm test` falla en T14 en un archivo que la tarea no nombra | `BLOQUEADO` con el nombre de la prueba |
| El back de Render no permite CORS desde `http://localhost:3000` o tarda más de 90 s | En T19 con el back real se ve "No pudimos conectar" | Un "Reintentar"; si sigue, `BLOQUEADO` con los mensajes de red de la consola |
| Quedan códigos visibles fuera de RF-45: "Semestre 2026-S1" en la línea de fuente, "frente a 2025-S1", "No pudimos cargar el semestre 2025-S1" y "(datos hasta 2026-06)" | Se ven en T19 | No se tocan: la spec no los pide; van a la alineación de la spec 003 |
| `MEMORY.md` dice que la caché se invalida con `data.datosHasta` y que el respaldo es de ejemplo | Contexto viejo para otros agentes | Lo actualiza el orquestador al cerrar |

## C.8 Skills para el implementador

- `sdd`: todas las tareas (T10 a T19).
- `ui-mi-eps`: T11, T13, T14, T15, T16, T17 y T19 (cambios visibles y verificación).
- `vercel-react-best-practices`: T12, T13 y T15 (almacén y `usePanorama`).
- `web-design-guidelines`: T19 (foco, contraste y objetivos táctiles en la revisión visual).
- `frontend-design`: no hace falta (no hay diseño nuevo).
