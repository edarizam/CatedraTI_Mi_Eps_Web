# Tareas 002 — Cliente de API y caché de Medellín

Plan: `specs/002-cliente-api-y-cache/plan.md`. `<raiz>` = `/Users/softwaresolenium/CoursesExercises/CatedraTI_Mi_Eps_Web`. Todos los comandos se corren en `<raiz>`.

Reglas para todas las tareas:
- Se hacen en orden, de T1 a T9.
- Primero se escriben las pruebas y se ven en rojo; después el código, hasta verlas en verde.
- No hagas commits ni push. No toques archivos que la tarea no nombre. No agregues dependencias fuera de T2.
- No leas, listes ni imprimas archivos `.env*`.
- Sin `any`, sin `as` (salvo `as const`), sin `@ts-ignore` ni `@ts-expect-error`.
- Las palabras `fetch(`, `localStorage` y `process.env` solo pueden aparecer, incluso en comentarios, en los archivos donde el plan las pone: `api-client.ts`, `cache-medellin.ts` y los `*.test.ts`.
- Si algo no coincide con lo escrito aquí, responde `BLOQUEADO:` con el motivo y no improvises.
- Desde T4, `pnpm test` corre sin `NODE_OPTIONS`. El almacenamiento de jsdom lo repone `vitest.preparar-jsdom.ts` (plan, sección 3.10). No lo cambies ni agregues ramas de prueba en `src/`. Si en T5, T6 u T8 `localStorage` vuelve a fallar en el entorno jsdom, responde `BLOQUEADO:` con la salida medida.
- T2 depende de la pregunta Q1 del plan. Si el orquestador no la ha confirmado, T2 usa la opción recomendada, que es la que está escrita.

## Bloques de código comunes

**Bloque A** va al inicio de `src/lib/api-client.test.ts` y de `src/lib/api-client.tiempo.test.ts`. Borra de cada archivo los imports y las funciones que no use.

```ts
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { compararEps, enviarChat, obtenerFicha, obtenerMetadatos, obtenerPanoramaMedellin, obtenerPanoramaMedellinSinCache, obtenerSalud } from "@/lib/api-client";
import type { ChatRequest } from "@/lib/tipos-api";

const BASE = "https://x/api/v1";
const CHAT: ChatRequest = { mensajes: [{ rol: "usuario", texto: "hola" }] };
const fetchFalso = vi.fn<typeof fetch>();

function respuestaJson(cuerpo: unknown, estado = 200): Response {
  return new Response(JSON.stringify(cuerpo), { status: estado, headers: { "Content-Type": "application/json" } });
}
function nuncaResponde(_url: RequestInfo | URL, init?: RequestInit): Promise<Response> {
  return new Promise((_resolver, rechazar) => {
    init?.signal?.addEventListener("abort", () => rechazar(new DOMException("Abortada", "AbortError")));
  });
}
function urlPedida(indice: number): string {
  return String(fetchFalso.mock.calls[indice]?.[0]);
}
function initPedido(indice: number): RequestInit | undefined {
  return fetchFalso.mock.calls[indice]?.[1];
}

beforeEach(() => {
  vi.stubEnv("NEXT_PUBLIC_API_URL", BASE);
  fetchFalso.mockReset();
  fetchFalso.mockImplementation(async () => respuestaJson({ data: {}, meta: { datosHasta: "x" } }));
  vi.stubGlobal("fetch", fetchFalso);
});
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.useRealTimers();
});
```

**Bloque B** va al inicio de cada `src/hooks/useEstadoBack.*.test.ts` que no sea `.servidor.`. Borra los imports y las funciones que el archivo no use.

```ts
import { StrictMode } from "react";
import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useEstadoBack } from "@/hooks/useEstadoBack";
import { reiniciarParaPruebas } from "@/lib/estado-back";
import { respaldoMedellin } from "@/lib/respaldo/medellin";
import type { PanoramaResponse } from "@/lib/tipos-api";

const BASE = "https://x/api/v1";
const CLAVE = "mieps:medellin";
const COPIA_2026_06: PanoramaResponse = { ...respaldoMedellin, meta: { ...respaldoMedellin.meta, datosHasta: "2026-06" } };
const fetchFalso = vi.fn<typeof fetch>();

function respuestaJson(cuerpo: unknown, estado = 200): Response {
  return new Response(JSON.stringify(cuerpo), { status: estado, headers: { "Content-Type": "application/json" } });
}
function salud(datosHasta: string): Response {
  return respuestaJson({ data: { estado: "ok", datosHasta }, meta: { datosHasta } });
}
function nuncaResponde(_url: RequestInfo | URL, init?: RequestInit): Promise<Response> {
  return new Promise((_resolver, rechazar) => {
    init?.signal?.addEventListener("abort", () => rechazar(new DOMException("Abortada", "AbortError")));
  });
}
function urlPedida(indice: number): string {
  return String(fetchFalso.mock.calls[indice]?.[0]);
}
function initPedido(indice: number): RequestInit | undefined {
  return fetchFalso.mock.calls[indice]?.[1];
}
async function avanzar(ms: number): Promise<void> {
  await act(async () => {
    await vi.advanceTimersByTimeAsync(ms);
    for (let i = 0; i < 5; i += 1) await vi.advanceTimersByTimeAsync(0);
  });
}

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout", "setInterval", "clearInterval", "Date", "performance"] });
  vi.stubEnv("NEXT_PUBLIC_API_URL", BASE);
  fetchFalso.mockReset();
  fetchFalso.mockImplementation(nuncaResponde);
  vi.stubGlobal("fetch", fetchFalso);
  localStorage.clear();
});
afterEach(() => {
  cleanup();
  reiniciarParaPruebas();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.useRealTimers();
  localStorage.clear();
});
```

Para leer el estado en las pruebas del hook se usa `const { result } = renderHook(() => useEstadoBack());` y luego `result.current.estado`, `result.current.contador` y `result.current.copiaMedellin.meta.datosHasta`. Para llamar a `reintentar` se usa `act(() => { result.current.reintentar(); });`.

## Tareas

- [x] **T1. Contrato provisional, tipos generados y alias.** RF-1, RF-2, RF-4, RF-5
  - Skills: `sdd`.
  - Archivos: crear `<raiz>/contrato/openapi.provisional.json` y `<raiz>/src/lib/tipos-api.ts`; modificar `<raiz>/scripts/gen-api.mjs` y `<raiz>/eslint.config.mjs`; generar `<raiz>/src/lib/api-types.ts`.
  - Pasos:
    1. Crea `src/lib/tipos-api.ts` con el contenido exacto del plan, sección 3.4.
    2. Prueba en rojo: `pnpm typecheck` debe fallar porque no existe `@/lib/api-types`.
    3. Crea `contrato/openapi.provisional.json` copiando literalmente el JSON del plan, sección 3.1.
    4. Modifica `scripts/gen-api.mjs` como dice el plan, sección 3.2: solo `etiqueta` y la cabecera.
    5. Modifica `eslint.config.mjs` como dice el plan, sección 3.3.
    6. Corre `OPENAPI_PATH=contrato/openapi.provisional.json pnpm gen:api`.
  - Pruebas:
    - `head -1 src/lib/api-types.ts` → exactamente `// Generado por pnpm gen:api desde contrato/openapi.provisional.json. No editar a mano.`
    - `grep -cE '^\s+(SaludResponse|PanoramaResponse|FichaEpsResponse|MetadatosResponse|ChatRequest|ChatResponse|ProblemaDto): \{' src/lib/api-types.ts` → `7`.
    - `grep -cE '^\s+"/(salud|panorama/medellin|panorama/comparacion|eps/\{epsId\}|metadatos|chat)": \{' src/lib/api-types.ts` → `6`.
    - `cp src/lib/api-types.ts "$TMPDIR/api-types.antes.ts" && OPENAPI_PATH=contrato/openapi.provisional.json pnpm gen:api && cmp src/lib/api-types.ts "$TMPDIR/api-types.antes.ts"; echo "salida=$?"` → `salida=0`.
    - `OPENAPI_PATH=/ruta/que/no/existe/openapi.json pnpm gen:api; echo "salida=$?"` → stderr con `gen:api: no se pudo leer openapi.json en /ruta/que/no/existe/openapi.json` y `salida=1` (lo de la 001 sigue igual).
    - `pnpm typecheck` → salida 0 (ya en verde).
  - Comando: `pnpm lint && pnpm typecheck && pnpm build`
  - Hecho cuando: el comando sale con 0, las seis pruebas dan lo esperado y `src/lib/api-types.ts` no se editó a mano.

- [x] **T2. Vitest y respaldo de Medellín.** RF-21, RF-22, RNF-6, RNF-7
  - Skills: `sdd`.
  - Archivos: modificar `<raiz>/package.json` y `<raiz>/pnpm-lock.yaml`; crear `<raiz>/vitest.config.mts`, `<raiz>/src/lib/respaldo/medellin.test.ts` y `<raiz>/src/lib/respaldo/medellin.ts`.
  - Pasos:
    1. Instala: `pnpm add -D --save-exact vitest@3.2.4 jsdom@26.1.0 @testing-library/react@16.3.0 @testing-library/dom@10.4.0`. No instales nada más. Si aparece el aviso "Ignored build scripts", es aceptable.
    2. En `package.json`, agrega `"test": "vitest run"` después de `"gen:api"`. No cambies `@types/node` ni `engines`.
    3. Crea `vitest.config.mts` con el contenido exacto del plan, sección 3.5.
    4. Crea `src/lib/respaldo/medellin.test.ts`:
       ```ts
       import { describe, expect, it } from "vitest";
       import { respaldoMedellin } from "@/lib/respaldo/medellin";

       describe("respaldo de Medellín", () => {
         it("lleva datosHasta 'ejemplo'", () => {
           expect(respaldoMedellin.meta.datosHasta).toBe("ejemplo");
         });
         it("es el panorama de Medellín sin EPS elegidas", () => {
           expect(respaldoMedellin.data.alcance).toEqual({ tipo: "medellin", eps: [] });
         });
       });
       ```
    5. Prueba en rojo: `pnpm test` falla porque no existe `@/lib/respaldo/medellin`.
    6. Crea `src/lib/respaldo/medellin.ts` con el contenido exacto del plan, sección 3.6.
  - Pruebas:
    - `pnpm test` → 2 pruebas en verde.
    - `grep -cE '"(vitest|jsdom|@testing-library/react|@testing-library/dom)": "[0-9]' package.json` → `4` (versiones sin `^`).
    - Comprobación negativa de RF-21: en `medellin.ts`, cambia el primer `tendencia: "sube"` por `tendencia: "subiendo"` y corre `pnpm typecheck` → falla con un error en `src/lib/respaldo/medellin.ts`. Deshaz el cambio y vuelve a correr `pnpm typecheck` → salida 0.
  - Comando: `pnpm lint && pnpm typecheck && pnpm build && pnpm test`
  - Hecho cuando: el comando sale con 0, las tres pruebas dan lo esperado y `medellin.ts` quedó idéntico al plan.

- [x] **T3. Cliente de API: URLs, categorías de error y caché HTTP.** RF-6 a RF-11, RF-14 a RF-17, RF-20, RNF-2, RNF-4
  - Skills: `sdd`, `ui-mi-eps`.
  - Archivos: crear `<raiz>/src/lib/api-client.test.ts` y `<raiz>/src/lib/api-client.ts`.
  - Pasos:
    1. Crea `src/lib/api-client.test.ts` con el bloque A y `describe("api-client", …)` con estas pruebas (`await` en cada llamada):
       - `it("arma la URL sin barra doble y codifica epsId y semestre")`: `vi.stubEnv("NEXT_PUBLIC_API_URL", "https://x/api/v1/")`, luego `obtenerFicha("nueva-eps", "2026-S1")`, `obtenerFicha("a/b")` y `obtenerPanoramaMedellin("2026 S1")`. `urlPedida(0..2)` → `"https://x/api/v1/eps/nueva-eps?semestre=2026-S1"`, `"https://x/api/v1/eps/a%2Fb"`, `"https://x/api/v1/panorama/medellin?semestre=2026%20S1"`.
       - `it("no agrega semestre cuando no se pasa")`: `obtenerSalud()`, `obtenerPanoramaMedellin()` y `obtenerMetadatos()`. `urlPedida(0..2)` → `"https://x/api/v1/salud"`, `"https://x/api/v1/panorama/medellin"`, `"https://x/api/v1/metadatos"`.
       - `it("envía eps en orden con coma literal y cada id codificado")`: `compararEps(["savia", "sura"])`, `compararEps(["sura", "savia"], "2026-S1")` y `compararEps(["a b", "c,d"])`. `urlPedida(0..2)` → `"https://x/api/v1/panorama/comparacion?eps=savia,sura"`, `"https://x/api/v1/panorama/comparacion?eps=sura,savia&semestre=2026-S1"`, `"https://x/api/v1/panorama/comparacion?eps=a%20b,c%2Cd"`.
       - `it("no pide nada con la lista de EPS vacía")`: `compararEps([])` → `{ ok: false, error: { tipo: "peticion-invalida" } }` y `fetchFalso` llamado 0 veces.
       - `it("devuelve sin-configuracion sin pedir nada cuando falta la variable")`:
         - Primero con `vi.stubEnv("NEXT_PUBLIC_API_URL", "")` y después con la variable borrada: `vi.unstubAllEnvs(); const original = process.env.NEXT_PUBLIC_API_URL; delete process.env.NEXT_PUBLIC_API_URL;`, y al final `if (original !== undefined) process.env.NEXT_PUBLIC_API_URL = original;`.
         - En los dos casos llama a `obtenerSalud()`, `obtenerPanoramaMedellin()`, `obtenerPanoramaMedellinSinCache()`, `compararEps([])`, `obtenerFicha("savia")`, `obtenerMetadatos()` y `enviarChat(CHAT)`. Cada una → `{ ok: false, error: { tipo: "sin-configuracion" } }`, y `fetchFalso` queda en 0 llamadas.
       - `it("entrega el cuerpo 2xx tal como llega")`: con `const texto = '{"data":{"b":2,"a":[3,1,2]},"meta":{"datosHasta":"2026-06"}}'` y `fetchFalso.mockImplementation(async () => new Response(texto, { status: 200, headers: { "Content-Type": "application/json" } }))`, el resultado de `obtenerSalud()` tiene `ok === true` y `JSON.stringify(resultado.datos) === texto`. Comprueba `ok` con `if (!resultado.ok) throw new Error("se esperaba ok")` antes de leer `datos`.
       - `it("envía el chat por POST con cuerpo JSON")`: `enviarChat(CHAT)`. `urlPedida(0)` → `"https://x/api/v1/chat"`; `initPedido(0)?.method` → `"POST"`; `initPedido(0)?.headers` → `toEqual({ "Content-Type": "application/json" })`; `initPedido(0)?.body` → `JSON.stringify(CHAT)`.
       - `it("devuelve problema con el ProblemaDto de un application/problem+json")`:
         - Mock: `const problema = { type: "about:blank", title: "Solicitud inválida", status: 400, detail: "eps vacío", errores: [{ campo: "eps", mensaje: "requerido" }] }` y `fetchFalso.mockImplementation(async () => new Response(JSON.stringify(problema), { status: 400, headers: { "Content-Type": "application/problem+json" } }))`.
         - Esperado: `compararEps(["x"])` → `{ ok: false, error: { tipo: "problema", estadoHttp: 400, problema } }`.
       - `it("devuelve problema con null si el cuerpo no es problem+json válido")`:
         - Mock `502` con `"<html></html>"` y `Content-Type: text/html` → `{ ok: false, error: { tipo: "problema", estadoHttp: 502, problema: null } }`.
         - Mock `404` con `"{roto"` y `Content-Type: application/problem+json` → `{ ok: false, error: { tipo: "problema", estadoHttp: 404, problema: null } }`.
       - `it("devuelve respuesta-invalida si un 2xx no trae JSON")`: mock `200` con `"hola"` y `Content-Type: text/plain`; `obtenerMetadatos()` → `{ ok: false, error: { tipo: "respuesta-invalida" } }`.
       - `it("devuelve sin-red si fetch falla sin respuesta")`: `fetchFalso.mockImplementation(async () => { throw new TypeError("Failed to fetch"); })`; `obtenerSalud()` → `{ ok: false, error: { tipo: "sin-red" } }`.
       - `it("usa la caché HTTP por defecto salvo en la actualización")`: `obtenerSalud()` y luego `obtenerPanoramaMedellinSinCache()`. `initPedido(0)?.cache` → `undefined`; `urlPedida(1)` → `"https://x/api/v1/panorama/medellin"`; `initPedido(1)?.cache` → `"no-store"`.
       - Usa siempre `mockImplementation(async () => new Response(…))` y nunca `mockResolvedValue`.
    2. Prueba en rojo: `pnpm test` falla porque no existe `@/lib/api-client`.
    3. Crea `src/lib/api-client.ts` con las firmas del plan (sección 3.7) y el algoritmo de la sección 4.1 en su **versión de T3**: `fetch(url, { …init, signal: op.signal })` sin `AbortController`, sin temporizador y sin comprobar `aborted`. `LIMITE_GET_MS` y `LIMITE_CHAT_MS` se exportan aunque aún no se usen. Todo error de `fetch` da `sin-red`. `compararEps` comprueba primero `tieneUrlBase()` y luego la lista vacía.
  - Pruebas: las 12 de arriba en verde con `pnpm test`.
  - Comando: `pnpm lint && pnpm typecheck && pnpm build && pnpm test`
  - Hecho cuando: el comando sale con 0, las 12 pruebas están en verde y `api-client.ts` no tiene `console.`.

- [x] **T4. Cliente de API: tiempo límite, cancelación y chat sin rastros.** RF-12, RF-13, RF-17, RF-18
  - Skills: `sdd`, `ui-mi-eps`.
  - Archivos: crear `<raiz>/vitest.preparar-jsdom.ts` y `<raiz>/src/lib/api-client.tiempo.test.ts`; modificar `<raiz>/vitest.config.mts` y `<raiz>/src/lib/api-client.ts`.
  - Enmienda: con Node 25 el `localStorage` global de Node tapa al de jsdom (plan, sección 3.10). No uses `NODE_OPTIONS` ni `--no-experimental-webstorage` en ningún script ni comando. El código de `src/` no lleva ramas especiales para pruebas: sigue usando `localStorage` y `window.localStorage` tal cual.
  - Pasos:
    0. Preparación de jsdom, antes de las pruebas:
       - a. Crea `<raiz>/vitest.preparar-jsdom.ts` con el contenido exacto del plan, sección 3.10.
       - b. En `<raiz>/vitest.config.mts`, dentro de `test` y después de `include: ["src/**/*.test.ts"],`, agrega la línea `setupFiles: ["./vitest.preparar-jsdom.ts"],`. No cambies nada más.
       - c. Corre `node --version` y anota la salida en el informe.
    1. Crea `src/lib/api-client.tiempo.test.ts` con el bloque A. Agrega al `beforeEach` del bloque, al final, `vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });`. Pruebas en `describe("api-client: tiempo y cancelación", …)`:
       - `it("corta un GET a los 10 s con tiempo-agotado")`:
         - Preparación: `fetchFalso.mockImplementation(nuncaResponde)`, `let resultado: unknown = "pendiente"` y `void obtenerSalud().then((r) => { resultado = r; })`.
         - Tras `await vi.advanceTimersByTimeAsync(9_999)` → `resultado` sigue en `"pendiente"`.
         - Tras `await vi.advanceTimersByTimeAsync(1)` → `{ ok: false, error: { tipo: "tiempo-agotado" } }`, e `initPedido(0)?.signal?.aborted` → `true`.
       - `it("corta el chat a los 25 s y no a los 10 s")`: igual con `enviarChat(CHAT)`. A los 10 000 ms sigue `"pendiente"`, a los 24 999 ms también, y a los 25 000 ms da `tiempo-agotado`.
       - `it("devuelve cancelada sin pedir nada si la señal ya está abortada")`:
         - Preparación: `const c = new AbortController(); c.abort();`.
         - Llamadas: `obtenerSalud(c.signal)`, `obtenerPanoramaMedellin(undefined, c.signal)`, `obtenerPanoramaMedellinSinCache(c.signal)`, `compararEps(["savia"], undefined, c.signal)`, `obtenerFicha("savia", undefined, c.signal)`, `obtenerMetadatos(c.signal)` y `enviarChat(CHAT, c.signal)`.
         - Esperado: cada una → `{ ok: false, error: { tipo: "cancelada" } }`, y `fetchFalso` en 0 llamadas.
       - `it("devuelve cancelada y aborta fetch si la señal se aborta en curso")`:
         - Con `nuncaResponde`, `const c = new AbortController()` y `void obtenerFicha("savia", undefined, c.signal).then(…)`.
         - Avanza 3 000 ms, `c.abort()` y avanza 0 ms → `resultado` = `{ ok: false, error: { tipo: "cancelada" } }` e `initPedido(0)?.signal?.aborted === true`.
         - Avanza 10 000 ms más → sigue `cancelada`.
       - `it("respeta el orden sin-configuracion, peticion-invalida, cancelada")`: con `c` ya abortada.
         - Con `vi.stubEnv("NEXT_PUBLIC_API_URL", "")`: `compararEps([], undefined, c.signal)` → `sin-configuracion`.
         - Con la variable de vuelta en `BASE`: `compararEps([], undefined, c.signal)` → `peticion-invalida`.
         - `fetchFalso` en 0 llamadas.
       - `it("no escribe el chat en consola ni en almacenamiento")`:
         - Espías: `const espias = (["log", "info", "warn", "error", "debug"] as const).map((m) => vi.spyOn(console, m).mockImplementation(() => undefined));` y `const escritura = vi.spyOn(Storage.prototype, "setItem");`.
         - Llama tres veces a `enviarChat({ mensajes: [{ rol: "usuario", texto: "mi dato secreto" }] })`:
           1. Con `mockImplementationOnce(async () => respuestaJson({ data: { respuesta: "r", fuentes: [], sugerencias: [], accion: null, generadoPor: "ia" }, meta: { datosHasta: "x" } }))`.
           2. Con una respuesta `429` y `Content-Type: application/problem+json` con cuerpo `{"type":"about:blank","title":"Demasiadas","status":429}`.
           3. Con `mockImplementationOnce(async () => { throw new TypeError("Failed to fetch"); })`.
         - Esperado: ningún espía de consola llamado, `escritura` sin llamadas, `localStorage.length === 0` y `sessionStorage.length === 0`. Esta prueba puede pasar desde el principio; las demás deben fallar antes del paso 2.
    2. Reemplaza `pedir` en `api-client.ts` por la versión final del plan, sección 4.1: comprobación previa de `aborted`, `AbortController` propio, `setTimeout` con `op.limiteMs`, escucha de `abort` con `{ once: true }`, función interna `ejecutar`, `finally` que limpia, y en el `catch` el orden `cancelada` → `tiempo-agotado` → `sin-red`. `enviarChat` usa `LIMITE_CHAT_MS` y las demás `LIMITE_GET_MS`.
  - Pruebas: las 6 de arriba y las 12 de T3 en verde con `pnpm test` a secas, sin variables de entorno extra. La prueba de RF-18 se queda como está, con `localStorage.length === 0` y `sessionStorage.length === 0`.
  - Si la prueba de RF-18 sigue fallando por el almacenamiento (por ejemplo, `localStorage.length` da `undefined`) o aparece `Cannot redefine property`, responde `BLOQUEADO:` con lo medido, sin probar otras soluciones:
    - La salida de `node --version`.
    - La salida de `pnpm test`.
    - El resultado de agregar temporalmente `console.log(typeof Reflect.get(globalThis, "jsdom"), localStorage.length);` como primera línea de esa prueba. Quítalo después.
  - Comando: `pnpm lint && pnpm typecheck && pnpm build && pnpm test`
  - Hecho cuando: el comando sale con 0 sin `NODE_OPTIONS`, `git grep -n --untracked "AbortSignal.timeout\|AbortSignal.any" -- src` no da resultados, y `git grep -n --untracked "localStorage" -- src ':!*.test.*'` no da resultados todavía (`cache-medellin.ts` llega en T5).

- [x] **T5. Copia de Medellín en el navegador.** RF-21, RF-23 a RF-28, RNF-3
  - Skills: `sdd`, `ui-mi-eps`.
  - Archivos: crear `<raiz>/src/lib/cache-medellin.test.ts`, `<raiz>/src/lib/cache-medellin.servidor.test.ts` y `<raiz>/src/lib/cache-medellin.ts`.
  - Pasos:
    1. Crea `src/lib/cache-medellin.test.ts`:
       - Importa `afterEach, describe, expect, it, vi` de `vitest`, `CLAVE_CACHE_MEDELLIN, esCopiaValida, guardarCopiaMedellin, leerCopiaMedellin` de `@/lib/cache-medellin`, `respaldoMedellin` de `@/lib/respaldo/medellin` y el tipo `PanoramaResponse` de `@/lib/tipos-api`.
       - Define `const COPIA_2026_06: PanoramaResponse = { ...respaldoMedellin, meta: { ...respaldoMedellin.meta, datosHasta: "2026-06" } };` y `afterEach(() => { vi.restoreAllMocks(); localStorage.clear(); });`.
       - Pruebas en `describe("cache-medellin", …)`:
         - `it("acepta solo la forma válida de copia")`:
           - `true` para `esCopiaValida(respaldoMedellin)` y `esCopiaValida({ data: {}, meta: { datosHasta: "x" } })`.
           - `false` para `null`, `"x"`, `{ data: {}, meta: {} }`, `{ data: {}, meta: { datosHasta: 5 } }`, `{ data: [], meta: { datosHasta: "x" } }` y `{ meta: { datosHasta: "x" } }`.
         - `it("el respaldo tiene forma válida y datosHasta ejemplo")`: `esCopiaValida(respaldoMedellin)` → `true` y `respaldoMedellin.meta.datosHasta` → `"ejemplo"`.
         - `it("lee la copia guardada válida")`: `localStorage.setItem(CLAVE_CACHE_MEDELLIN, JSON.stringify(COPIA_2026_06))` → `leerCopiaMedellin()` da `toEqual(COPIA_2026_06)`.
         - `it("devuelve el respaldo si no hay copia, si está corrupta o si su forma no es válida")`: `leerCopiaMedellin()` da `toBe(respaldoMedellin)` sin clave, con `"{roto"` guardado y con `'{"data":{}}'` guardado.
         - `it("devuelve el respaldo si leer localStorage lanza")`: `vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => { throw new DOMException("Bloqueado", "SecurityError"); })` → `leerCopiaMedellin()` da `toBe(respaldoMedellin)` y no lanza.
         - `it("guarda la copia completa bajo mieps:medellin y ninguna otra clave")`: `guardarCopiaMedellin(COPIA_2026_06)` → `localStorage.getItem("mieps:medellin") === JSON.stringify(COPIA_2026_06)` y `Object.keys(localStorage)` da `toEqual(["mieps:medellin"])`.
         - `it("no lanza si escribir en localStorage falla")`: `vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => { throw new DOMException("Lleno", "QuotaExceededError"); })` → `expect(() => guardarCopiaMedellin(COPIA_2026_06)).not.toThrow()`.
    2. Crea `src/lib/cache-medellin.servidor.test.ts`. Su primera línea es exactamente `// @vitest-environment node`. Luego:
       - Importa `afterEach, expect, it, vi` de `vitest`, `guardarCopiaMedellin, leerCopiaMedellin` de `@/lib/cache-medellin` y `respaldoMedellin` de `@/lib/respaldo/medellin`.
       - `afterEach(() => { vi.unstubAllGlobals(); })`.
       - `it("en el servidor entrega el respaldo sin tocar localStorage")`:
         - Preparación: `const getItem = vi.fn<(clave: string) => string | null>(() => "{}")`, `const setItem = vi.fn<(clave: string, valor: string) => void>()` y `vi.stubGlobal("localStorage", { getItem, setItem, removeItem: vi.fn(), clear: vi.fn(), key: vi.fn(), length: 0 })`.
         - Esperado: `leerCopiaMedellin()` da `toBe(respaldoMedellin)`; `guardarCopiaMedellin(respaldoMedellin)` no lanza; `getItem` y `setItem` sin llamadas.
    3. Prueba en rojo: `pnpm test` falla porque no existe `@/lib/cache-medellin`.
    4. Crea `src/lib/cache-medellin.ts` con las firmas del plan (sección 3.8) y el algoritmo de la sección 4.2. Usa `window.localStorage` dentro de `try/catch` y `typeof window === "undefined"` para el servidor.
  - Pruebas: las 8 de arriba en verde.
  - Comando: `pnpm lint && pnpm typecheck && pnpm build && pnpm test`
  - Hecho cuando: el comando sale con 0 y `git grep -n --untracked "localStorage" -- src ':!*.test.*'` solo da líneas de `src/lib/cache-medellin.ts`.

- [x] **T6. Almacén y hook `useEstadoBack`: arranque, contador y `listo`.** RF-28 a RF-36
  - Skills: `sdd`, `ui-mi-eps`, `vercel-react-best-practices`.
  - Archivos: crear `<raiz>/src/hooks/useEstadoBack.arranque.test.ts`, `<raiz>/src/hooks/useEstadoBack.servidor.test.ts`, `<raiz>/src/lib/estado-back.ts` y `<raiz>/src/hooks/useEstadoBack.ts`.
  - Pasos:
    1. Crea `src/hooks/useEstadoBack.arranque.test.ts` con el bloque B y `describe("useEstadoBack: arranque", …)`:
       - `it("el primer render da el respaldo, contador 0 y conectando")`:
         - Preparación: `const vistos: string[] = []` y `renderHook(() => { const v = useEstadoBack(); vistos.push(\`${v.estado}|${v.contador}|${v.copiaMedellin.meta.datosHasta}\`); return v; })`.
         - Esperado: `vistos[0]` → `"conectando|0|ejemplo"`.
       - `it("sin la variable queda en sin-conexion y no pide nada")`: con `vi.stubEnv("NEXT_PUBLIC_API_URL", "")` antes del `renderHook`, `vistos[0]` → `"sin-conexion|0|ejemplo"`. Tras `await avanzar(100_000)`: estado `"sin-conexion"`, contador `0` y `fetchFalso` en 0 llamadas.
       - `it("pone la copia guardada después del primer render")`: con `localStorage.setItem(CLAVE, JSON.stringify(COPIA_2026_06))` antes del `renderHook`, `vistos[0]` → `"conectando|0|ejemplo"`. Tras `await avanzar(0)`: `datosHasta` → `"2026-06"`.
       - `it("hace una sola secuencia con Strict Mode y con dos componentes")`:
         - Preparación: `const a = renderHook(() => useEstadoBack(), { wrapper: StrictMode }); const b = renderHook(() => useEstadoBack());`.
         - Tras `await avanzar(0)` → `fetchFalso` llamado 1 vez.
         - Tras `await avanzar(3_000)` → `a.result.current.contador` y `b.result.current.contador` valen `3`, y los dos estados son `"conectando"`.
       - `it("empieza pidiendo /salud a la URL base")`: tras `await avanzar(0)`, `urlPedida(0)` → `"https://x/api/v1/salud"`.
       - `it("cuenta segundos con reloj monotónico aunque cambie la hora")`:
         - Tras `await avanzar(5_000)` → contador `5`.
         - Luego `vi.setSystemTime(new Date("2030-01-01T00:00:00Z"))` y `await avanzar(1_000)` → contador `6`.
         - Tras `await avanzar(6_000)` → contador `12` y estado `"conectando"`.
       - `it("pasa a listo y congela el contador")`:
         - Mock: `fetchFalso.mockImplementationOnce(() => new Promise((resolver) => { setTimeout(() => resolver(salud("ejemplo")), 8_000); }))`.
         - Tras `await avanzar(8_000)` → estado `"listo"` y contador `8`.
         - Tras `await avanzar(5_000)` → sigue `"listo"`, contador `8`, y `fetchFalso` en 1 llamada.
    2. Crea `src/hooks/useEstadoBack.servidor.test.ts`. Su primera línea es exactamente `// @vitest-environment node`. Luego:
       ```ts
       import { createElement, type ReactElement } from "react";
       import { renderToString } from "react-dom/server";
       import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
       import { useEstadoBack } from "@/hooks/useEstadoBack";
       import { reiniciarParaPruebas } from "@/lib/estado-back";

       const fetchFalso = vi.fn<typeof fetch>();
       const getItem = vi.fn<(clave: string) => string | null>(() => null);
       const setItem = vi.fn<(clave: string, valor: string) => void>();

       function Sonda(): ReactElement {
         const v = useEstadoBack();
         return createElement("p", null, `${v.estado}|${v.contador}|${v.copiaMedellin.meta.datosHasta}`);
       }

       beforeEach(() => {
         fetchFalso.mockReset();
         getItem.mockClear();
         setItem.mockClear();
         vi.stubGlobal("fetch", fetchFalso);
         vi.stubGlobal("localStorage", { getItem, setItem, removeItem: vi.fn(), clear: vi.fn(), key: vi.fn(), length: 0 });
       });
       afterEach(() => {
         reiniciarParaPruebas();
         vi.unstubAllGlobals();
         vi.unstubAllEnvs();
       });
       ```
       Pruebas en `describe("useEstadoBack en el servidor", …)`:
       - `it("con la variable da conectando, 0 y el respaldo sin pedir nada")`: con `vi.stubEnv("NEXT_PUBLIC_API_URL", "https://x/api/v1")`, `renderToString(createElement(Sonda))` contiene `"conectando|0|ejemplo"`; `fetchFalso`, `getItem` y `setItem` sin llamadas.
       - `it("sin la variable da sin-conexion")`: con `vi.stubEnv("NEXT_PUBLIC_API_URL", "")`, el HTML contiene `"sin-conexion|0|ejemplo"`.
    3. Prueba en rojo: `pnpm test` falla porque no existen los módulos.
    4. Crea `src/lib/estado-back.ts` con las firmas del plan (sección 3.9) y el algoritmo de la sección 4.3, **solo las partes sin etiqueta y las marcadas [T6]**:
       - `crearInicial`, `obtenerInstantaneaServidor`, `obtenerInstantanea`, `suscribir`, `publicar`, `segundos`, `limpiarTemporizadores`, `iniciarSecuencia`, `abrirVentana` (sin la línea [T7]), `alPasarSegundo` y `reiniciarParaPruebas`.
       - `intentar` hasta el `return` de la rama `r.ok`, sin la línea [T8]. En esta tarea, si `r.ok` es falso, `intentar` no hace nada más.
       - `reintentar` se declara como `export function reintentar(): void {}`.
       - Importa `tieneUrlBase` y `obtenerSalud` de `@/lib/api-client`, `leerCopiaMedellin` de `@/lib/cache-medellin` y `respaldoMedellin` de `@/lib/respaldo/medellin`.
    5. Crea `src/hooks/useEstadoBack.ts` con la interfaz y el cuerpo exacto del plan (sección 3.9). Importa `useEffect` y `useSyncExternalStore` de `react`.
  - Pruebas: las 9 de arriba en verde y las anteriores siguen en verde.
  - Comando: `pnpm lint && pnpm typecheck && pnpm build && pnpm test`
  - Hecho cuando: el comando sale con 0 y ni `estado-back.ts` ni `useEstadoBack.ts` contienen `fetch(`, `localStorage`, `process.env` ni `"use client"`.

- [x] **T7. Ventana de conexión: reintentos, vencimiento y `reintentar`.** RF-35, RF-37 a RF-40
  - Skills: `sdd`, `ui-mi-eps`, `vercel-react-best-practices`.
  - Archivos: crear `<raiz>/src/hooks/useEstadoBack.ventana.test.ts`; modificar `<raiz>/src/lib/estado-back.ts`.
  - Pasos:
    1. Crea `src/hooks/useEstadoBack.ventana.test.ts` con el bloque B y `describe("useEstadoBack: ventana", …)`. En todas, `const { result } = renderHook(() => useEstadoBack());`. Con "503" se refiere a `fetchFalso.mockImplementation(async () => new Response(null, { status: 503 }))`.
       - `it("reintenta cada 2 s y no lanza un intento si la ventana vence en la pausa")`: con 503.
         - `await avanzar(89_999)` → `fetchFalso` en 45 llamadas y estado `"conectando"`.
         - `await avanzar(1)` → estado `"sin-conexion"` y contador `90`.
         - `await avanzar(10_000)` → `fetchFalso` sigue en 45 llamadas.
       - `it("a los 90 s aborta con su señal el intento en curso")`: con `nuncaResponde`.
         - `await avanzar(89_999)` → 8 llamadas e `initPedido(7)?.signal?.aborted` → `false`.
         - `await avanzar(1)` → `initPedido(7)?.signal?.aborted` → `true`, estado `"sin-conexion"` y contador `90`.
       - `it("el contador nunca pasa de 90")`: con `nuncaResponde`, `await avanzar(120_000)` → contador `90`.
       - `it("en sin-conexion no hace intentos automáticos")`: con 503, `await avanzar(90_000)`. Guarda `const n = fetchFalso.mock.calls.length` y `await avanzar(300_000)` → sigue en `n` llamadas.
       - `it("reintentar vuelve a conectando con contador 0 e intenta de inmediato")`: con 503, `await avanzar(90_000)` y guarda `n`.
         - `act(() => { result.current.reintentar(); })` → estado `"conectando"` y contador `0`.
         - `await avanzar(0)` → `n + 1` llamadas.
         - `await avanzar(3_000)` → contador `3`.
       - `it("reintentar no hace nada mientras conecta")`: con `nuncaResponde`, `await avanzar(3_000)` y `act(() => { result.current.reintentar(); })` → estado `"conectando"`, contador `3` y 1 llamada. `await avanzar(1_000)` → contador `4`.
       - `it("reintentar no hace nada en listo")`: con `fetchFalso.mockImplementation(async () => salud("ejemplo"))`, `await avanzar(0)` → `"listo"`. `reintentar` y `await avanzar(5_000)` → sigue `"listo"` con 1 llamada.
       - `it("reintentar no hace nada sin la variable")`: con `vi.stubEnv("NEXT_PUBLIC_API_URL", "")` antes del `renderHook`, `reintentar` y `await avanzar(5_000)` → `"sin-conexion"`, contador `0` y 0 llamadas.
       - `it("pasa a listo tras dos fallos")`:
         - Mock: `fetchFalso.mockImplementation(async () => salud("ejemplo"))`, y luego dos veces `fetchFalso.mockImplementationOnce(async () => new Response(null, { status: 503 }))`.
         - `await avanzar(4_000)` → `"listo"`, contador `4` y 3 llamadas.
    2. Prueba en rojo: corre `pnpm test` y confirma que fallan al menos la primera, la segunda y la quinta prueba de este archivo.
    3. En `estado-back.ts`, agrega las partes marcadas [T7] del plan, sección 4.3:
       - En `abrirVentana`, la línea del temporizador de ventana.
       - En `intentar`, las líneas de `cancelada` y de la pausa.
       - La función `vencerVentana`.
       - El cuerpo de `reintentar`.
  - Pruebas: las 9 de arriba en verde y las anteriores siguen en verde.
  - Comando: `pnpm lint && pnpm typecheck && pnpm build && pnpm test`
  - Hecho cuando: el comando sale con 0.

- [x] **T8. Actualización de la copia de Medellín.** RF-20, RF-25 a RF-27, RF-41 a RF-43
  - Skills: `sdd`, `ui-mi-eps`, `vercel-react-best-practices`.
  - Archivos: crear `<raiz>/src/hooks/useEstadoBack.actualizacion.test.ts`; modificar `<raiz>/src/lib/estado-back.ts`.
  - Pasos:
    1. Crea `src/hooks/useEstadoBack.actualizacion.test.ts` con el bloque B, más esta función:
       ```ts
       function enrutar(respuestaSalud: () => Response, respuestaPanorama: () => Response): void {
         fetchFalso.mockImplementation(async (url) => (String(url).endsWith("/salud") ? respuestaSalud() : respuestaPanorama()));
       }
       ```
       Pruebas en `describe("useEstadoBack: actualización", …)`. Cada una hace `renderHook(() => useEstadoBack())` después de preparar los mocks y luego `await avanzar(0)`.
       - `it("con datosHasta distinto pide el panorama sin caché, lo guarda y lo entrega")`:
         - Mock: `enrutar(() => salud("2026-06"), () => respuestaJson(COPIA_2026_06))`.
         - Esperado:
           - 2 llamadas; `urlPedida(1)` → `"https://x/api/v1/panorama/medellin"`; `initPedido(1)?.cache` → `"no-store"`.
           - Estado `"listo"` y `datosHasta` → `"2026-06"`.
           - `localStorage.getItem(CLAVE)` → `JSON.stringify(COPIA_2026_06)` y `Object.keys(localStorage)` → `["mieps:medellin"]`.
       - `it("trata un /salud sin datosHasta de texto como distinto")`: `enrutar(() => respuestaJson({ data: { estado: "ok" }, meta: { datosHasta: "x" } }), () => respuestaJson(COPIA_2026_06))` → estado `"listo"`, 2 llamadas y `datosHasta` → `"2026-06"`.
       - `it("con datosHasta igual no pide el panorama")`: con `localStorage.setItem(CLAVE, JSON.stringify(COPIA_2026_06))` y `enrutar(() => salud("2026-06"), () => respuestaJson(COPIA_2026_06))` → 1 llamada y `datosHasta` → `"2026-06"`.
       - `it("si la actualización falla conserva la copia y sigue en listo")`: `enrutar(() => salud("2026-06"), () => new Response(null, { status: 500 }))` → 2 llamadas, `datosHasta` → `"ejemplo"`, `localStorage.getItem(CLAVE)` → `null` y estado `"listo"`.
       - `it("no guarda una actualización con forma inválida")`: `enrutar(() => salud("2026-06"), () => respuestaJson({ data: {} }))` → `datosHasta` → `"ejemplo"` y `localStorage.getItem(CLAVE)` → `null`.
       - `it("si guardar falla usa igual la copia nueva")`: con `vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => { throw new DOMException("Lleno", "QuotaExceededError"); })` y el `enrutar` de la primera prueba → `datosHasta` → `"2026-06"` y estado `"listo"`.
       - `it("los componentes ya montados reciben la copia nueva")`: con el `enrutar` de la primera prueba, dos `renderHook` (`a` y `b`) antes de `await avanzar(0)` → los dos dan `datosHasta` `"2026-06"`.
    2. Prueba en rojo: `pnpm test` → fallan la primera, la segunda, la sexta y la séptima.
    3. En `estado-back.ts`, agrega las partes marcadas [T8] del plan, sección 4.3:
       - La línea `void actualizarCopia(r.datos)` en `intentar`.
       - Las funciones `leerDatosHastaSalud` y `actualizarCopia`.
       - Importa `obtenerPanoramaMedellinSinCache` de `@/lib/api-client` y `esCopiaValida`, `esObjeto` y `guardarCopiaMedellin` de `@/lib/cache-medellin`.
  - Pruebas: las 7 de arriba en verde y todas las anteriores siguen en verde.
  - Comando: `pnpm lint && pnpm typecheck && pnpm build && pnpm test`
  - Hecho cuando: el comando sale con 0.

- [x] **T9. Verificación final.** RF-1 a RF-43, RNF-1 a RNF-9
  - Skills: `sdd`, `ui-mi-eps`.
  - Archivos: ninguno. Si algo falla, no corrijas aquí: responde `BLOQUEADO:` con la comprobación que falló.
  - Pasos y pruebas:
    1. `rm -rf node_modules .next && pnpm install --frozen-lockfile && pnpm lint && pnpm typecheck && pnpm test` → salida 0. Anota el número total de pruebas: deben ser 53 (2 + 12 + 6 + 8 + 9 + 9 + 7).
    2. `env -u NEXT_PUBLIC_API_URL pnpm build` → salida 0 (RF-19).
    3. `cp src/lib/api-types.ts "$TMPDIR/api-types.antes.ts" && OPENAPI_PATH=contrato/openapi.provisional.json pnpm gen:api && cmp src/lib/api-types.ts "$TMPDIR/api-types.antes.ts"; echo "salida=$?"` → `salida=0` (RF-4).
    4. `git grep -n --untracked "fetch(" -- src ':!*.test.*'` → solo líneas de `src/lib/api-client.ts` (RNF-2).
    5. `git grep -n --untracked "localStorage" -- src ':!*.test.*'` → solo líneas de `src/lib/cache-medellin.ts` (RNF-3).
    6. `git grep -n --untracked "process.env" -- src ':!*.test.*'` → solo líneas de `src/lib/api-client.ts`, y todas con `process.env.NEXT_PUBLIC_API_URL` (RNF-4).
    7. `git grep -n --untracked -E "(interface|type) [A-Za-z]*(Response|Dto|Request)\b" -- src ':!src/lib/api-types.ts' ':!src/lib/tipos-api.ts'` → sin resultados (RF-5).
    8. `git grep -n --untracked -E "\bany\b|@ts-ignore|@ts-expect-error| as [A-Za-z{(]" -- src/lib/api-client.ts src/lib/cache-medellin.ts src/lib/estado-back.ts src/lib/tipos-api.ts src/lib/respaldo/medellin.ts src/hooks/useEstadoBack.ts` → sin resultados (RNF-1).
    9. Verificación visual del plan (sección 6, solo RNF-9): `pnpm dev` en segundo plano. Con el MCP chrome-devtools, abre `/` y `/sobre` a 375 × 812 y a 1280 × 800, toma captura, revisa `list_console_messages` (sin errores) y evalúa `() => document.documentElement.scrollWidth <= innerWidth` → `true`. Las páginas se ven igual que al cerrar la 001.
  - Comando: `pnpm install --frozen-lockfile && pnpm lint && pnpm typecheck && pnpm build && pnpm test`
  - Hecho cuando: las nueve comprobaciones dan lo esperado y el informe incluye las capturas (o su descripción). No marques la spec como `implementada`: lo hace el orquestador.
