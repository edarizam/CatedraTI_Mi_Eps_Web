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

## Cambio 2026-12-04 — Tareas T10 a T19

Plan: sección "Cambio 2026-12-04" de `plan.md` (C.1 a C.8). Todos los comandos se corren en la raíz del repositorio (la carpeta que contiene `package.json`).

Reglas adicionales para T10 a T19:
- Se hacen en orden, de T10 a T19. Siguen valiendo las reglas generales de arriba (sin commits, sin `any`, sin `as` en código nuevo, sin leer `.env*`, `BLOQUEADO:` si algo no coincide).
- Pruebas primero: escribe o cambia las pruebas, mira el rojo y después cambia el código.
- Cada tarea termina con `pnpm test && pnpm lint && pnpm typecheck` en verde. T18 y T19 agregan `pnpm build`.
- Para reemplazos en varios archivos usa exactamente el comando `perl -pi -e` de la tarea. No uses `sed`.
- "Reemplaza A por B" significa: busca el texto exacto A en el archivo nombrado (aparece una sola vez salvo que la tarea diga "todas") y ponlo como B.
- No toques `src/lib/api-types.ts` a mano: solo `pnpm gen:api` lo escribe.

- [x] **T10. Alias con los nombres reales del contrato (renombre sin cambio de forma).** RF-44
  - Skills: `sdd`.
  - Archivos: modificar `src/lib/tipos-api.ts` y cada archivo de `src/` que el comando del paso 3 cambie.
  - Pasos:
    1. Prueba en rojo: `rg -n --glob '!src/lib/api-types.ts' --glob '!src/lib/tipos-api.ts' '\b(SaludResponse|PanoramaResponse|FichaEpsResponse|MetadatosResponse|Indicador|Variacion|PosicionRanking|PuntoSerie|Serie|MotivoItem|MotivosSerie|NivelRiesgo|RiesgoSerie)\b' src` → da coincidencias (unas 100).
    2. Reemplaza todo el contenido de `src/lib/tipos-api.ts` por:
       ```ts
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
       ```
    3. Corre este comando, tal cual, en una sola línea:
       ```sh
       rg -l --glob '!src/lib/api-types.ts' --glob '!src/lib/tipos-api.ts' '\b(SaludResponse|PanoramaResponse|FichaEpsResponse|MetadatosResponse|Indicador|Variacion|PosicionRanking|PuntoSerie|Serie|MotivoItem|MotivosSerie|NivelRiesgo|RiesgoSerie)\b' src | xargs perl -pi -e 's/\bSaludResponse\b/RespuestaSalud/g; s/\bPanoramaResponse\b/RespuestaPanorama/g; s/\bFichaEpsResponse\b/RespuestaFicha/g; s/\bMetadatosResponse\b/RespuestaMetadatos/g; s/\bIndicador\b/IndicadorDto/g; s/\bVariacion\b/VariacionDto/g; s/\bPosicionRanking\b/PuestoRankingDto/g; s/\bPuntoSerie\b/PuntoDto/g; s/\bSerie\b/SerieDto/g; s/\bMotivoItem\b/MotivoPrincipalDto/g; s/\bMotivosSerie\b/SerieMotivosDto/g; s/\bNivelRiesgo\b/ClasificacionRiesgoDto/g; s/\bRiesgoSerie\b/SerieRiesgoDto/g'
       ```
  - Pruebas:
    - El `rg` del paso 1 → sin resultados.
    - `rg -n 'TarjetaIndicadorDto|TextoVariacionDto|Tendencia mensual' src --glob '!*.test.*'` → solo líneas con el texto `"Tendencia mensual"` (el renombre no tocó nombres de componentes ni textos).
  - Comando: `pnpm test && pnpm lint && pnpm typecheck`
  - Hecho cuando: el comando sale con 0, `src/lib/api-types.ts` no cambió (`git diff --exit-code src/lib/api-types.ts` sale con 0) y las dos pruebas dan lo esperado.

- [x] **T11. Tipos del contrato real y todo compilando.** RF-1, RF-2, RF-4, RF-44, RF-45 (ficha, motivos, ranking y `/sobre`)
  - Skills: `sdd`, `ui-mi-eps`.
  - Archivos:
    - Generar `src/lib/api-types.ts`; borrar `contrato/openapi.provisional.json`.
    - Modificar `src/lib/tipos-api.ts`, `src/lib/respaldo/medellin.ts`, `src/lib/ficha-vista.ts`, `src/lib/sobre-vista.ts`, `src/hooks/usePanorama.ts`.
    - Modificar `src/components/panorama/{GraficoRanking,TarjetaIndicador,TextoVariacion,ListaMotivos,RepartoRiesgo,EjeMeses,TablaTendencia}.tsx`, `src/components/ficha/BloquesFicha.tsx` y `src/components/sobre/ListaFuentes.tsx`.
    - Reescribir `src/test/panorama-completo.test.datos.ts` y `src/test/ficha-completa.test.datos.ts`.
    - Modificar `src/components/panorama/GraficoTendencia.test.ts`, `src/components/panorama/GraficoRanking.test.ts`, `src/lib/ficha-vista.test.ts`, `src/app/sobre/sobre.test.ts` y `src/lib/sobre-vista.test.ts`.
  - Pasos:
    1. `OPENAPI_PATH=contrato/openapi.json pnpm gen:api` y luego `git rm contrato/openapi.provisional.json`.
    2. Reemplaza todo `src/lib/tipos-api.ts` por el contenido exacto del plan, sección C.3.1.
    3. Prueba en rojo: `pnpm typecheck` falla. Los errores deben estar solo en estos archivos: `respaldo/medellin.ts`, `ficha-vista.ts`, `usePanorama.ts`, `GraficoRanking.tsx`, `BloquesPanorama.tsx`, `ListaMotivos.tsx`, `RepartoRiesgo.tsx`, `EjeMeses.tsx`, `TablaTendencia.tsx`, `BloquesFicha.tsx`, `ListaFuentes.tsx`, los dos `*.test.datos.ts`, `GraficoTendencia.test.ts`, `GraficoRanking.test.ts` y `ficha-vista.test.ts`. Si aparece otro archivo, `BLOQUEADO:` con el error.
    4. `src/lib/respaldo/medellin.ts` (sigue siendo el de ejemplo hasta T14):
       - Reemplaza `semestresDisponibles: ["2026-S1", "2025-S1"],` por `semestresDisponibles: [{ codigo: "2026-S1", etiqueta: "Primer semestre de 2026" }, { codigo: "2025-S1", etiqueta: "Primer semestre de 2025" }],`
       - Reemplaza `texto: "319,4",` por `texto: "319,4", reclamos: 92396, reclamosTexto: "92.396", afiliados: 2892394, afiliadosTexto: "2.892.394",`
       - Reemplaza `tasa: 440.9,` por `valor: 440.9,`
    5. Reemplaza todo `src/test/panorama-completo.test.datos.ts` por:
       ```ts
       import type { OpcionSemestreDto, RespuestaPanorama } from "@/lib/tipos-api";

       const ETIQUETAS_SEMESTRE: Readonly<Record<string, string>> = {
         "2026-S2": "Segundo semestre de 2026",
         "2026-S1": "Primer semestre de 2026",
         "2025-S2": "Segundo semestre de 2025",
         "2025-S1": "Primer semestre de 2025",
       };

       export function opcionSemestre(codigo: string): OpcionSemestreDto {
         return { codigo, etiqueta: ETIQUETAS_SEMESTRE[codigo] ?? codigo };
       }

       export const panoramaCompleto: RespuestaPanorama = {
         data: {
           alcance: { tipo: "medellin", eps: [] },
           titulo: "Todo Medellín",
           resumen: "Prueba: resumen del panorama de 2026-S1.",
           semestre: "2026-S1",
           semestreBase: "2025-S1",
           semestresDisponibles: [opcionSemestre("2026-S1"), opcionSemestre("2025-S2"), opcionSemestre("2025-S1")],
           indicadores: [
             { serieId: "medellin", etiqueta: "Medellín", valor: 319.4, texto: "319,4", reclamos: 92396, reclamosTexto: "92.396", afiliados: 2892394, afiliadosTexto: "2.892.394", variacion: { porcentaje: 8.4, texto: "+8,4 %", tendencia: "sube" } },
           ],
           ranking: [
             { epsId: "coosalud", nombre: "Coosalud", posicion: 1, valor: 519.3, texto: "519,3", variacion: { porcentaje: 4.8, texto: "+4,8 %", tendencia: "estable" }, elegida: false },
             { epsId: "nueva-eps", nombre: "Nueva EPS", posicion: 2, valor: 488.5, texto: "488,5", variacion: { porcentaje: -28.9, texto: "-28,9 %", tendencia: "baja" }, elegida: false },
             { epsId: "savia", nombre: "Savia Salud", posicion: 3, valor: 440.9, texto: "440,9", variacion: { porcentaje: 48.1, texto: "+48,1 %", tendencia: "sube" }, elegida: false },
             { epsId: "sanitas", nombre: "Sanitas", posicion: 4, valor: 404.5, texto: "404,5", variacion: { porcentaje: 28, texto: "+28,0 %", tendencia: "sube" }, elegida: false },
             { epsId: "salud-total", nombre: "Salud Total", posicion: 5, valor: 250.1, texto: "250,1", variacion: null, elegida: false },
             { epsId: "sura", nombre: "Sura", posicion: 6, valor: null, texto: "0,0", variacion: null, elegida: false },
           ],
           series: [
             {
               serieId: "medellin",
               etiqueta: "Medellín",
               puntos: [
                 { periodo: "2026-01", etiqueta: "ene 2026", semestre: "2026-S1", valor: 52.1, texto: "52,1" },
                 { periodo: "2026-02", etiqueta: "feb 2026", semestre: "2026-S1", valor: 50.3, texto: "50,3" },
                 { periodo: "2026-03", etiqueta: "mar 2026", semestre: "2026-S1", valor: null, texto: "0,0" },
                 { periodo: "2026-04", etiqueta: "abr 2026", semestre: "2026-S1", valor: 55, texto: "55,0" },
                 { periodo: "2026-05", etiqueta: "may 2026", semestre: "2026-S1", valor: 54.2, texto: "54,2" },
                 { periodo: "2026-06", etiqueta: "jun 2026", semestre: "2026-S1", valor: 57.7, texto: "57,7" },
               ],
             },
           ],
           motivos: [
             {
               serieId: "medellin",
               etiqueta: "Medellín",
               principales: [
                 { codigo: "1", etiqueta: "Negación de servicios o medicamentos", reclamos: 2883, reclamosTexto: "2.883", porcentaje: 31.2, porcentajeTexto: "31,2 %" },
                 { codigo: "2", etiqueta: "Demora en servicios o entregas", reclamos: 2264, reclamosTexto: "2.264", porcentaje: 24.5, porcentajeTexto: "24,5 %" },
                 { codigo: "3", etiqueta: "Demora en autorizaciones", reclamos: 1395, reclamosTexto: "1.395", porcentaje: 15.1, porcentajeTexto: "15,1 %" },
                 { codigo: "5", etiqueta: "Trámites administrativos", reclamos: 906, reclamosTexto: "906", porcentaje: 9.8, porcentajeTexto: "9,8 %" },
                 { codigo: "7", etiqueta: "Trato del personal de salud", reclamos: 0, reclamosTexto: "0", porcentaje: null, porcentajeTexto: "0,0 %" },
               ],
               nota: null,
             },
           ],
           riesgo: [
             {
               serieId: "medellin",
               etiqueta: "Medellín",
               clasificaciones: [
                 { clasificacion: "simple", etiqueta: "Simple", reclamos: 6597, reclamosTexto: "6.597", porcentaje: 71.4, porcentajeTexto: "71,4 %" },
                 { clasificacion: "priorizado", etiqueta: "Priorizado", reclamos: 2338, reclamosTexto: "2.338", porcentaje: 25.3, porcentajeTexto: "25,3 %" },
                 { clasificacion: "vital", etiqueta: "Vital", reclamos: 305, reclamosTexto: "305", porcentaje: 3.3, porcentajeTexto: "3,3 %" },
               ],
               nota: null,
             },
           ],
         },
         meta: { datosHasta: "2026-06", unidad: "reclamos por cada 10.000 afiliados" },
       };

       export function variantePanorama(cambios: { semestre: string; datosHasta?: string; semestresDisponibles?: string[] }): RespuestaPanorama {
         return {
           data: {
             ...panoramaCompleto.data,
             semestre: cambios.semestre,
             resumen: `Prueba: resumen del panorama de ${cambios.semestre}.`,
             semestresDisponibles: cambios.semestresDisponibles?.map((codigo) => opcionSemestre(codigo)) ?? panoramaCompleto.data.semestresDisponibles,
           },
           meta: { ...panoramaCompleto.meta, datosHasta: cambios.datosHasta ?? panoramaCompleto.meta.datosHasta },
         };
       }

       export function panoramaComparacion(cambios: { eps: string[]; titulo: string; semestre?: string }): RespuestaPanorama {
         const semestre = cambios.semestre ?? panoramaCompleto.data.semestre;
         return {
           data: {
             ...panoramaCompleto.data,
             alcance: { tipo: "comparacion", eps: cambios.eps },
             titulo: cambios.titulo,
             resumen: `Prueba: comparación en ${semestre}.`,
             semestre,
           },
           meta: panoramaCompleto.meta,
         };
       }
       ```
    6. Reemplaza todo `src/test/ficha-completa.test.datos.ts` por:
       ```ts
       import type { MotivoPrincipalDto, RespuestaFicha } from "@/lib/tipos-api";
       import { opcionSemestre } from "@/test/panorama-completo.test.datos";

       export const fichaCompleta: RespuestaFicha = {
         data: {
           epsId: "savia",
           nombre: "Savia Salud",
           resumen: "Prueba: resumen de la ficha de Savia Salud en 2026-S1.",
           semestre: "2026-S1",
           semestreBase: "2025-S1",
           semestresDisponibles: [opcionSemestre("2026-S1"), opcionSemestre("2025-S2"), opcionSemestre("2025-S1")],
           indicador: { serieId: "savia", etiqueta: "Savia Salud", valor: 440.9, texto: "440,9", reclamos: 11997, reclamosTexto: "11.997", afiliados: 272102, afiliadosTexto: "272.102", variacion: { porcentaje: 48.1, texto: "+48,1 %", tendencia: "sube" } },
           serie: {
             serieId: "savia",
             etiqueta: "Savia Salud",
             puntos: [
               { periodo: "2026-01", etiqueta: "ene 2026", semestre: "2026-S1", valor: 70.1, texto: "70,1" },
               { periodo: "2026-02", etiqueta: "feb 2026", semestre: "2026-S1", valor: 68.3, texto: "68,3" },
               { periodo: "2026-03", etiqueta: "mar 2026", semestre: "2026-S1", valor: null, texto: "0,0" },
               { periodo: "2026-04", etiqueta: "abr 2026", semestre: "2026-S1", valor: 75, texto: "75,0" },
               { periodo: "2026-05", etiqueta: "may 2026", semestre: "2026-S1", valor: 74.2, texto: "74,2" },
               { periodo: "2026-06", etiqueta: "jun 2026", semestre: "2026-S1", valor: 77.7, texto: "77,7" },
             ],
           },
           motivos: {
             serieId: "savia",
             etiqueta: "Savia Salud",
             principales: [
               { codigo: "1", etiqueta: "Negación de servicios o medicamentos", reclamos: 4223, reclamosTexto: "4.223", porcentaje: 35.2, porcentajeTexto: "35,2 %" },
               { codigo: "2", etiqueta: "Demora en servicios o entregas", reclamos: 2699, reclamosTexto: "2.699", porcentaje: 22.5, porcentajeTexto: "22,5 %" },
               { codigo: "3", etiqueta: "Demora en autorizaciones", reclamos: 1692, reclamosTexto: "1.692", porcentaje: 14.1, porcentajeTexto: "14,1 %" },
             ],
             nota: null,
           },
           motivosEspecificos: {
             serieId: "savia",
             etiqueta: "Savia Salud",
             principales: [
               { codigo: "1.1", etiqueta: "Medicamentos no entregados", reclamos: 2207, reclamosTexto: "2.207", porcentaje: 18.4, porcentajeTexto: "18,4 %" },
               { codigo: "2.3", etiqueta: "Citas con especialista", reclamos: 0, reclamosTexto: "0", porcentaje: null, porcentajeTexto: "0,0 %" },
             ],
             nota: null,
           },
           riesgo: {
             serieId: "savia",
             etiqueta: "Savia Salud",
             clasificaciones: [
               { clasificacion: "simple", etiqueta: "Simple", reclamos: 8446, reclamosTexto: "8.446", porcentaje: 70.4, porcentajeTexto: "70,4 %" },
               { clasificacion: "priorizado", etiqueta: "Priorizado", reclamos: 3155, reclamosTexto: "3.155", porcentaje: 26.3, porcentajeTexto: "26,3 %" },
               { clasificacion: "vital", etiqueta: "Vital", reclamos: 396, reclamosTexto: "396", porcentaje: 3.3, porcentajeTexto: "3,3 %" },
             ],
             nota: null,
           },
         },
         meta: { datosHasta: "2026-06", unidad: "reclamos por cada 10.000 afiliados" },
       };

       export function varianteFicha(cambios: { epsId?: string; nombre?: string; datosHasta?: string; motivosEspecificos?: MotivoPrincipalDto[] }): RespuestaFicha {
         return {
           data: {
             ...fichaCompleta.data,
             epsId: cambios.epsId ?? fichaCompleta.data.epsId,
             nombre: cambios.nombre ?? fichaCompleta.data.nombre,
             motivosEspecificos: {
               ...fichaCompleta.data.motivosEspecificos,
               principales: cambios.motivosEspecificos ?? fichaCompleta.data.motivosEspecificos.principales,
             },
           },
           meta: { ...fichaCompleta.meta, datosHasta: cambios.datosHasta ?? fichaCompleta.meta.datosHasta },
         };
       }
       ```
    7. `src/lib/ficha-vista.ts`:
       - Reemplaza la línea de `import type … from "@/lib/tipos-api";` por `import type { ClasificacionRiesgoDto, MotivoPrincipalDto, RespuestaFicha, SerieDto, SerieMotivosDto, SerieRiesgoDto } from "@/lib/tipos-api";`
       - `esFichaValida` y `seriesTendencia` no cambian (T10 ya las dejó con `RespuestaFicha` y `SerieDto`).
       - Borra las funciones `motivosComoSerie` y `riesgoComoSerie` actuales y agrega al final del archivo:
         ```ts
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
         ```
    8. `src/components/ficha/BloquesFicha.tsx`:
       - Reemplaza `import { motivosComoSerie, riesgoComoSerie, seriesTendencia } from "@/lib/ficha-vista";` por `import { clasificacionesDe, motivosComoSerie, principalesDe, riesgoComoSerie, seriesTendencia } from "@/lib/ficha-vista";`
       - Reemplaza `import { lineaFuente, listaSegura } from "@/lib/panorama-vista";` por `import { lineaFuente } from "@/lib/panorama-vista";`
       - Reemplaza las tres líneas `const generales = …`, `const especificos = …` y `const niveles = …` por:
         ```ts
           const generales = principalesDe(ficha.data.motivos);
           const especificos = principalesDe(ficha.data.motivosEspecificos);
           const clasificaciones = clasificacionesDe(ficha.data.riesgo);
         ```
       - Reemplaza `vacio={niveles.length === 0}` por `vacio={clasificaciones.length === 0}`.
    9. Componentes del panorama:
       - `GraficoRanking.tsx`, `TarjetaIndicador.tsx` y `TextoVariacion.tsx`: reemplaza `readonly semestreBase: string;` por `readonly semestreBase: string | null;`
       - `GraficoRanking.tsx`: reemplaza `ranking.map((r) => r.tasa)` por `ranking.map((r) => r.valor)` y `textoCifra(r.tasa, r.texto)` por `textoCifra(r.valor, r.texto)`.
       - `ListaMotivos.tsx`: reemplaza `listaSegura(s.motivos)` por `listaSegura(s.principales)` y `textoCifra(m.porcentaje, m.texto)` por `textoCifra(m.porcentaje, m.porcentajeTexto)`.
       - `RepartoRiesgo.tsx`: reemplaza `listaSegura(s.niveles)` por `listaSegura(s.clasificaciones)`, `` `${n.nivel}-${j}` `` por `` `${n.clasificacion}-${j}` ``, `nombreNivel(n.nivel)` por `nombreNivel(n.clasificacion)` y `textoCifra(n.porcentaje, n.texto)` por `textoCifra(n.porcentaje, n.porcentajeTexto)`.
       - `EjeMeses.tsx`: reemplaza `puntos[e.indice]?.mes` por `puntos[e.indice]?.periodo`.
       - `TablaTendencia.tsx`: reemplaza `` key={`${p.mes}-${j}`} `` por `` key={`${p.periodo}-${j}`} `` y `<td className="border-b border-gray-200 py-2">{p.mes}</td>` por `<td className="border-b border-gray-200 py-2">{p.periodo}</td>`.
    10. `src/hooks/usePanorama.ts`: reemplaza `const lista = listaSegura(copia.data.semestresDisponibles);` por `const lista = listaSegura(copia.data.semestresDisponibles).map((opcion) => opcion.codigo);`
    11. `/sobre`:
        - En `src/lib/sobre-vista.ts`, reemplaza las funciones `esFuenteValida` y `esMetadatosValido` por:
          ```ts
          function esFuenteValida(valor: unknown): boolean {
            return esObjeto(valor) && typeof valor.nombre === "string" && typeof valor.licencia === "string";
          }

          export function esMetadatosValido(valor: unknown): valor is RespuestaMetadatos {
            if (!esObjeto(valor) || !esObjeto(valor.data)) return false;
            const d = valor.data;
            return (
              typeof d.territorio === "string" &&
              esObjeto(d.periodo) &&
              typeof d.periodo.texto === "string" &&
              Array.isArray(d.fuentes) &&
              d.fuentes.every(esFuenteValida)
            );
          }
          ```
        - Reemplaza todo `src/components/sobre/ListaFuentes.tsx` por:
          ```tsx
          import type { ReactElement } from "react";
          import { TEXTO_SIN_FUENTES } from "@/lib/sobre-vista";
          import type { RespuestaMetadatos } from "@/lib/tipos-api";

          // RF-45 de la 002 (D-11): textos tal cual los manda el back; las fuentes no traen url y van sin enlace.
          export function ListaFuentes({ metadatos }: { readonly metadatos: RespuestaMetadatos }): ReactElement {
            const { territorio, periodo, fuentes } = metadatos.data;
            return (
              <div className="flex flex-col gap-3">
                <p className="text-base text-gray-900">{`${territorio} · ${periodo.texto}`}</p>
                {fuentes.length === 0 ? (
                  <p className="text-base text-gray-700">{TEXTO_SIN_FUENTES}</p>
                ) : (
                  <ul className="flex flex-col gap-2">
                    {fuentes.map((f) => (
                      <li key={`${f.nombre}|${f.licencia}`} className="text-base text-gray-900">
                        {`${f.nombre} · Licencia: ${f.licencia}`}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            );
          }
          ```
    12. Pruebas existentes:
        - `perl -pi -e 's/\{ mes: "(M\d)",/{ periodo: "$1", etiqueta: "E$1", semestre: "S",/g' src/components/panorama/GraficoTendencia.test.ts`
        - `perl -pi -e 's/\btasa:/valor:/g' src/components/panorama/GraficoRanking.test.ts`
        - `src/lib/ficha-vista.test.ts`: reemplaza la línea de import de `@/lib/ficha-vista` por `import { clasificacionesDe, esFichaValida, motivosComoSerie, principalesDe, rutaComparar, rutaFicha, riesgoComoSerie, seriesTendencia } from "@/lib/ficha-vista";`. Reemplaza las pruebas `it("envuelve los motivos …")` y `it("envuelve el riesgo …")` completas por:
          ```ts
            it("principalesDe y clasificacionesDe toleran series ausentes", () => {
              expect(principalesDe(fichaCompleta.data.motivos)).toBe(fichaCompleta.data.motivos.principales);
              expect(principalesDe(undefined)).toEqual([]);
              expect(clasificacionesDe(fichaCompleta.data.riesgo)).toBe(fichaCompleta.data.riesgo.clasificaciones);
              expect(clasificacionesDe(null)).toEqual([]);
            });

            it("envuelve los motivos en una sola serie con el nombre de la EPS", () => {
              const principales = fichaCompleta.data.motivosEspecificos.principales;
              expect(motivosComoSerie(fichaCompleta, principales)).toEqual([{ serieId: "savia", etiqueta: "Savia Salud", principales, nota: null }]);
              expect(motivosComoSerie(fichaCompleta, [])).toEqual([{ serieId: "savia", etiqueta: "Savia Salud", principales: [], nota: null }]);
            });

            it("envuelve el riesgo en una sola serie con el nombre de la EPS", () => {
              expect(riesgoComoSerie(fichaCompleta)).toEqual([
                { serieId: "savia", etiqueta: "Savia Salud", clasificaciones: fichaCompleta.data.riesgo.clasificaciones, nota: null },
              ]);
            });
          ```
        - `src/app/sobre/sobre.test.ts`:
          - En `const completo`, reemplaza las propiedades `mesDesde`, `mesHasta` y `fuentes` por:
            ```ts
                periodo: { desde: "2025-01", hasta: "2026-06", texto: "enero de 2025 a junio de 2026" },
                fuentes: [
                  { nombre: "Supersalud", licencia: "CC BY 4.0" },
                  { nombre: "ADRES", licencia: "CC BY-SA 4.0" },
                ],
            ```
          - Cambia el título de S-3 por `"S-3: con el back listo muestra territorio, periodo y fuentes como texto, sin enlace (RF-45 de la 002, D-11)"` y reemplaza sus dos líneas `const enlace = screen.getByRole("link", { name: "Supersalud" });` y `expect(enlace.getAttribute("href")).toBe("https://datos.gov.co/a");` por:
            ```ts
                expect(screen.getByText("Supersalud · Licencia: CC BY 4.0")).toBeTruthy();
                expect(screen.queryByRole("link", { name: "Supersalud" })).toBeNull();
            ```
          - En S-6, reemplaza `expect(screen.getByRole("link", { name: "ADRES" })).toBeTruthy();` por `expect(screen.getByText("ADRES · Licencia: CC BY-SA 4.0")).toBeTruthy();`
        - `src/lib/sobre-vista.test.ts`:
          - Reemplaza la línea `data: { territorio: "Medellín", mesDesde: …` de `const valido` por `data: { territorio: "Medellín", periodo: { desde: "2025-01", hasta: "2026-06", texto: "enero de 2025 a junio de 2026" }, fuentes: [{ nombre: "Supersalud", licencia: "CC BY 4.0" }] },`
          - Al final de la prueba V-4 agrega:
            ```ts
                expect(esMetadatosValido({ data: { ...valido.data, periodo: { desde: "2025-01" } } })).toBe(false);
                expect(esMetadatosValido({ data: { territorio: "Medellín", mesDesde: "2025-01", mesHasta: "2026-06", fuentes: [] } })).toBe(false);
            ```
  - Pruebas:
    - `head -1 src/lib/api-types.ts` → `// Generado por pnpm gen:api desde contrato/openapi.json. No editar a mano.`
    - `rg -c '^\s+"/api/v1/(salud|panorama/medellin|panorama/comparacion|eps/\{epsId\}|metadatos|chat)": \{' src/lib/api-types.ts` → `6`.
    - `node -e 'const fs = require("node:fs"); const nombres = Object.keys(JSON.parse(fs.readFileSync("contrato/openapi.json", "utf8")).components.schemas); const tipos = fs.readFileSync("src/lib/api-types.ts", "utf8"); const faltan = nombres.filter((n) => !new RegExp("^\\s+" + n + ": \\{", "m").test(tipos)); console.log("esquemas=" + nombres.length + " faltan=" + faltan.join(","));'` → `esquemas=32 faltan=`.
    - `antes=$(mktemp) && cp src/lib/api-types.ts "$antes" && OPENAPI_PATH=contrato/openapi.json pnpm gen:api && cmp src/lib/api-types.ts "$antes"; echo "salida=$?"` → `salida=0`.
    - `test ! -e contrato/openapi.provisional.json; echo "salida=$?"` → `salida=0`.
    - `pnpm test` → todas en verde, incluidas las de `/sobre` y `ficha-vista` cambiadas arriba.
  - Comando: `pnpm test && pnpm lint && pnpm typecheck`
  - Hecho cuando: el comando sale con 0 y las seis pruebas dan lo esperado.

- [x] **T12. La versión de los datos sale de `meta.datosHasta` de `/salud`.** RF-41, RF-42 (D-9)
  - Skills: `sdd`, `vercel-react-best-practices`.
  - Archivos: modificar `src/hooks/useEstadoBack.actualizacion.test.ts` y `src/lib/estado-back.ts`.
  - Pasos:
    1. En `src/hooks/useEstadoBack.actualizacion.test.ts`:
       - Reemplaza el cuerpo de `function salud` por `return respuestaJson({ data: { estado: "ok", version: "0.1.0" }, meta: { datosHasta } });`
       - Reemplaza la prueba `it("trata un /salud sin datosHasta de texto como distinto", …)` completa por:
         ```ts
           it("trata un /salud sin meta.datosHasta de texto como distinto (RF-41)", async () => {
             enrutar(() => respuestaJson({ data: { estado: "ok", version: "0.1.0" }, meta: { datosHasta: 5 } }), () => respuestaJson(COPIA_2026_06));
             const { result } = renderHook(() => useEstadoBack());
             await avanzar(0);
             expect(result.current.estado).toBe("listo");
             expect(fetchFalso).toHaveBeenCalledTimes(2);
             expect(result.current.copiaMedellin.meta.datosHasta).toBe("2026-06");
           });

           it("toma la versión de meta.datosHasta e ignora data.datosHasta (RF-41, RF-42)", async () => {
             const copia: RespuestaPanorama = { ...respaldoMedellin, meta: { ...respaldoMedellin.meta, datosHasta: "2030-01" } };
             localStorage.setItem(CLAVE, JSON.stringify(copia));
             enrutar(() => respuestaJson({ data: { estado: "ok", version: "0.1.0", datosHasta: "2030-02" }, meta: { datosHasta: "2030-01" } }), () => respuestaJson(copia));
             const { result } = renderHook(() => useEstadoBack());
             await avanzar(0);
             expect(result.current.estado).toBe("listo");
             expect(fetchFalso).toHaveBeenCalledTimes(1);
             expect(result.current.copiaMedellin.meta.datosHasta).toBe("2030-01");
           });

           it("pide el panorama si meta.datosHasta cambia aunque data.datosHasta coincida (RF-41)", async () => {
             const copia: RespuestaPanorama = { ...respaldoMedellin, meta: { ...respaldoMedellin.meta, datosHasta: "2030-01" } };
             const nueva: RespuestaPanorama = { ...respaldoMedellin, meta: { ...respaldoMedellin.meta, datosHasta: "2030-02" } };
             localStorage.setItem(CLAVE, JSON.stringify(copia));
             enrutar(() => respuestaJson({ data: { estado: "ok", version: "0.1.0", datosHasta: "2030-01" }, meta: { datosHasta: "2030-02" } }), () => respuestaJson(nueva));
             const { result } = renderHook(() => useEstadoBack());
             await avanzar(0);
             expect(fetchFalso).toHaveBeenCalledTimes(2);
             expect(result.current.copiaMedellin.meta.datosHasta).toBe("2030-02");
           });
         ```
    2. Prueba en rojo: `pnpm test` → fallan al menos `"con datosHasta igual no pide el panorama"`, `"toma la versión de meta.datosHasta …"` y `"pide el panorama si meta.datosHasta cambia …"`.
    3. En `src/lib/estado-back.ts`, reemplaza el cuerpo de `leerDatosHastaSalud` por:
       ```ts
         if (!esObjeto(salud) || !esObjeto(salud.meta)) return null;
         const v = salud.meta.datosHasta;
         return typeof v === "string" ? v : null;
       ```
  - Pruebas: las 9 pruebas del archivo en verde y todas las demás siguen en verde.
  - Comando: `pnpm test && pnpm lint && pnpm typecheck`
  - Hecho cuando: el comando sale con 0 y `rg -n 'data\.datosHasta' src --glob '!*.test.*'` no da resultados.

- [x] **T13. Sin "ejemplo": ni aviso, ni línea de fuente, ni bloqueo del selector.** RF-22, RF-48 (D-6)
  - Skills: `sdd`, `ui-mi-eps`, `vercel-react-best-practices`.
  - Archivos:
    - Pruebas: modificar `src/lib/panorama-vista.test.ts`, `src/components/panorama/PanelPanorama.test.ts`, `src/components/ficha/PanelFicha.test.ts`, `src/hooks/usePanorama.test.ts` y `src/hooks/usePanorama.comparacion.test.ts`.
    - Código: modificar `src/lib/panorama-vista.ts`, `src/components/panorama/AvisoConexion.tsx`, `src/components/panorama/PanelPanorama.tsx`, `src/components/ficha/PanelFicha.tsx`, `src/components/sobre/PanelFuentes.tsx`, `src/components/chat/VentanaChat.tsx` y `src/hooks/usePanorama.ts`; borrar `src/components/panorama/AvisoEjemplo.tsx`.
  - Pasos:
    1. Pruebas:
       - `src/lib/panorama-vista.test.ts`: borra la línea `esCopiaEjemplo,` del import y la prueba `it("detecta la copia de ejemplo por su datosHasta", …)` completa. Reemplaza la prueba `it("arma la línea de fuente según la copia", …)` completa por:
         ```ts
           it("arma la misma línea de fuente para cualquier copia (RF-48)", () => {
             expect(lineaFuente(panoramaCompleto)).toBe("Fuente: Supersalud y ADRES · Semestre 2026-S1");
             expect(lineaFuente(respaldoMedellin)).toBe("Fuente: Supersalud y ADRES · Semestre 2026-S1");
           });
         ```
       - `src/components/panorama/PanelPanorama.test.ts`: borra la línea `const TEXTO_EJEMPLO = …;`. Reemplaza la prueba `it("sin URL y sin copia: avisos de ejemplo y de conexión, …", …)` completa por:
         ```ts
           it("sin URL y sin copia: sin aviso de ejemplo, con aviso de conexión, selector deshabilitado y la fuente normal (RF-22, RF-48)", async () => {
             vi.stubEnv("NEXT_PUBLIC_API_URL", "");
             render(createElement(PanelPanorama));
             await avanzar(0);
             expect(screen.queryByText(/Estas cifras son de ejemplo/)).toBeNull();
             expect(screen.queryByText("Cifras de ejemplo, no son datos reales")).toBeNull();
             expect(screen.getByText(/^No pudimos conectar con los datos\. Ves la última copia guardada \(datos hasta /)).toBeTruthy();
             expect(screen.getByText("Podrás cambiar de semestre cuando conectemos con los datos.")).toBeTruthy();
             expect(screen.queryByRole("button", { name: "Reintentar" })).toBeNull();
             expect(screen.getByRole<HTMLSelectElement>("combobox").disabled).toBe(true);
             expect(screen.getAllByText("Fuente: Supersalud y ADRES · Semestre 2026-S1")).toHaveLength(5);
           });
         ```
       - `src/components/ficha/PanelFicha.test.ts`: reemplaza la prueba `it("con copia de ejemplo muestra el aviso y la fuente de ejemplo (RF-15, RF-17)", …)` completa por:
         ```ts
           it("una ficha con datosHasta 'ejemplo' se ve igual que cualquier otra (RF-22 y RF-48 de la 002)", async () => {
             const { container } = montarPanel();
             await avanzar(0);
             await resolverFicha(0, respuestaJson(varianteFicha({ datosHasta: "ejemplo" })));
             const texto = container.textContent ?? "";
             expect(texto).not.toContain("Estas cifras son de ejemplo");
             expect(texto).not.toContain("Cifras de ejemplo");
             expect(texto.split("Fuente: Supersalud y ADRES · Semestre 2026-S1").length - 1).toBe(4);
           });
         ```
       - `src/hooks/usePanorama.test.ts`: reemplaza la prueba `it("sin copia guardada y sin URL queda en ejemplo, sin selector ni reintento", …)` completa por:
         ```ts
           it("sin copia guardada y sin URL usa el respaldo, sin selector ni reintento (RF-48)", () => {
             vi.stubEnv("NEXT_PUBLIC_API_URL", "");
             const { result } = montar();
             expect(result.current.selectorHabilitado).toBe(false);
             expect(result.current.puedeReintentarConexion).toBe(false);
             expect(result.current.estado).toBe("sin-conexion");
           });
         ```
       - `src/hooks/usePanorama.comparacion.test.ts`: en la prueba `it("copia de ejemplo con estado listo habilita la comparación y no el selector de semestre (caso límite)", …)`, cambia el título por `"el respaldo con estado listo habilita la comparación y el selector de semestre (RF-48)"` y reemplaza `expect(result.current.selectorHabilitado).toBe(false);` por `expect(result.current.selectorHabilitado).toBe(true);`.
    2. Prueba en rojo: `pnpm test` → fallan las cinco pruebas de arriba que cambiaste (salvo la de `usePanorama.test.ts`, que puede pasar).
    3. Código:
       - `src/lib/panorama-vista.ts`: borra las constantes `DATOS_HASTA_EJEMPLO` y `TEXTO_FUENTE_EJEMPLO` y la función `esCopiaEjemplo`. Reemplaza la interfaz `ConFuente` por `interface ConFuente { readonly data: { readonly semestre: string } }` y el cuerpo de `lineaFuente` por ``return `Fuente: Supersalud y ADRES · Semestre ${panorama.data.semestre}`;``.
       - `src/components/panorama/AvisoConexion.tsx`: en `Props`, borra `readonly copiaEsEjemplo: boolean;` y reemplaza `readonly datosHasta: string;` por `readonly datosHasta: string | null; // null: la vista no muestra la copia de Medellín`. En la firma, borra `copiaEsEjemplo, `. Reemplaza `const texto = copiaEsEjemplo` por `const texto = datosHasta === null`.
       - `src/components/panorama/PanelPanorama.tsx`: borra la línea `import { AvisoEjemplo } …`, la línea `import { esCopiaEjemplo } …`, la línea `{vista.panoramaMostrado !== null && esCopiaEjemplo(vista.panoramaMostrado) && <AvisoEjemplo />}` y la línea `copiaEsEjemplo={vista.copiaEsEjemplo}`.
       - `src/components/ficha/PanelFicha.tsx`: borra la línea `import { AvisoEjemplo } …` y la línea `{ficha !== null && esCopiaEjemplo(ficha) && <AvisoEjemplo />}`. Reemplaza `import { CLASE_BOTON, esCopiaEjemplo } from "@/lib/panorama-vista";` por `import { CLASE_BOTON } from "@/lib/panorama-vista";`.
       - En `PanelFicha.tsx`, `src/components/sobre/PanelFuentes.tsx` y `src/components/chat/VentanaChat.tsx`: borra la línea `copiaEsEjemplo={true}` y reemplaza `datosHasta=""` por `datosHasta={null}`.
       - `src/hooks/usePanorama.ts`: en el import de `@/lib/panorama-vista` borra `esCopiaEjemplo, `. Borra `readonly copiaEsEjemplo: boolean;`, la línea `const copiaEsEjemplo = esCopiaEjemplo(copia);` y la línea `copiaEsEjemplo,` del objeto que devuelve. Reemplaza `const selectorHabilitado = copiaLeida && estado === "listo" && !copiaEsEjemplo;` por `const selectorHabilitado = copiaLeida && estado === "listo";`.
       - `git rm src/components/panorama/AvisoEjemplo.tsx`.
  - Pruebas: las de arriba en verde y todas las demás siguen en verde.
  - Comando: `pnpm test && pnpm lint && pnpm typecheck`
  - Hecho cuando: el comando sale con 0 y `rg -n 'ejemplo|Ejemplo' src --glob '!*.test.*' --glob '!src/lib/respaldo/medellin.ts' --glob '!src/lib/api-types.ts'` no da resultados.

- [x] **T14. Respaldo real de Medellín.** RF-21, RF-22, RF-47, RF-48
  - Skills: `sdd`, `ui-mi-eps`.
  - Archivos: mover `respaldo_panorama_medellin.json` a `contrato/respaldo_panorama_medellin.json`; regenerar `src/lib/respaldo/medellin.ts`; reescribir `src/lib/respaldo/medellin.test.ts`; modificar `src/lib/cache-medellin.test.ts`, `src/hooks/useEstadoBack.arranque.test.ts`, `src/hooks/useEstadoBack.servidor.test.ts`, `src/hooks/useEstadoBack.ventana.test.ts`, `src/hooks/useEstadoBack.actualizacion.test.ts` y `src/components/panorama/PanelPanorama.test.ts`.
  - Pasos:
    1. Reemplaza todo `src/lib/respaldo/medellin.test.ts` por:
       ```ts
       import { readFileSync } from "node:fs";
       import { describe, expect, it } from "vitest";
       import { respaldoMedellin } from "@/lib/respaldo/medellin";

       describe("respaldo de Medellín", () => {
         it("es igual, campo por campo, a la respuesta real guardada en contrato/ (RF-21)", () => {
           const fuente: unknown = JSON.parse(readFileSync("contrato/respaldo_panorama_medellin.json", "utf8"));
           expect(respaldoMedellin).toStrictEqual(fuente);
         });
         it("lleva el datosHasta real 2026-06 (RF-22)", () => {
           expect(respaldoMedellin.meta.datosHasta).toBe("2026-06");
         });
         it("es el panorama de Medellín sin EPS elegidas", () => {
           expect(respaldoMedellin.data.alcance).toEqual({ tipo: "medellin", eps: [] });
         });
       });
       ```
    2. Corre estos cinco comandos, uno por uno:
       ```sh
       perl -pi -e 's/2026-06/2026-05/g; s/COPIA_2026_06/COPIA_2026_05/g; s/datosHasta ejemplo/datosHasta 2026-06/g; s/toBe\("ejemplo"\)/toBe("2026-06")/g' src/lib/cache-medellin.test.ts
       perl -pi -e 's/2026-06/2026-05/g; s/COPIA_2026_06/COPIA_2026_05/g; s/\|ejemplo"/|2026-06"/g; s/salud\("ejemplo"\)/salud("2026-06")/g' src/hooks/useEstadoBack.arranque.test.ts
       perl -pi -e 's/\|ejemplo"/|2026-06"/g' src/hooks/useEstadoBack.servidor.test.ts
       perl -pi -e 's/salud\("ejemplo"\)/salud("2026-06")/g' src/hooks/useEstadoBack.ventana.test.ts
       perl -pi -e 's/2026-06/2026-07/g; s/COPIA_2026_06/COPIA_2026_07/g; s/toBe\("ejemplo"\)/toBe("2026-06")/g' src/hooks/useEstadoBack.actualizacion.test.ts
       ```
       Después, `rg -n 'ejemplo' src/lib/cache-medellin.test.ts src/hooks/useEstadoBack.*.test.ts` → sin resultados.
    3. En `src/components/panorama/PanelPanorama.test.ts`, agrega después de la primera prueba del `describe`:
       ```ts
         it("sin URL y sin copia muestra el Medellín real del respaldo, sin marcas de origen (RF-21, RF-48)", async () => {
           vi.stubEnv("NEXT_PUBLIC_API_URL", "");
           render(createElement(PanelPanorama));
           await avanzar(0);
           expect(screen.getByText("No pudimos conectar con los datos. Ves la última copia guardada (datos hasta 2026-06).")).toBeTruthy();
           expect(screen.getByText("6. EPS Sura")).toBeTruthy();
           expect(screen.queryAllByText("No hay datos para este semestre.")).toHaveLength(0);
           expect(document.body.textContent).not.toContain("ejemplo");
         });
       ```
    4. Prueba en rojo: `pnpm test` → fallan pruebas solo en estos archivos: `respaldo/medellin.test.ts`, `cache-medellin.test.ts`, `useEstadoBack.arranque.test.ts`, `useEstadoBack.servidor.test.ts`, `useEstadoBack.ventana.test.ts`, `useEstadoBack.actualizacion.test.ts` y `PanelPanorama.test.ts`.
    5. `mv respaldo_panorama_medellin.json contrato/respaldo_panorama_medellin.json`
    6. Genera el respaldo con el comando exacto del plan, sección C.4.3 (`node -e '…'`). No edites el archivo generado.
  - Pruebas:
    - `pnpm test` → todo en verde. Si falla una prueba en un archivo que no está en la lista del paso 4, `BLOQUEADO:` con el nombre de la prueba y el error.
    - Comprobación negativa de RF-21: en `src/lib/respaldo/medellin.ts` cambia el primer `"tendencia": "sube"` por `"tendencia": "subiendo"` y corre `pnpm typecheck` → falla en ese archivo. Deshaz el cambio y corre `pnpm typecheck` → 0.
    - `head -4 src/lib/respaldo/medellin.ts` → la línea de import de `RespuestaPanorama` y los dos comentarios de C.4.3.
    - `test ! -e respaldo_panorama_medellin.json && test -f contrato/respaldo_panorama_medellin.json; echo "salida=$?"` → `salida=0`.
  - Comando: `pnpm test && pnpm lint && pnpm typecheck`
  - Hecho cuando: el comando sale con 0, las cuatro pruebas dan lo esperado y `rg -n 'ejemplo' src --glob '!*.test.*' --glob '!src/lib/api-types.ts'` no da resultados.

- [x] **T15. Selector de semestre con la etiqueta del back.** RF-45
  - Skills: `sdd`, `ui-mi-eps`, `vercel-react-best-practices`.
  - Archivos: modificar `src/hooks/usePanorama.test.ts`, `src/hooks/usePanorama.comparacion.test.ts`, `src/components/panorama/PanelPanorama.test.ts`, `src/hooks/usePanorama.ts` y `src/components/panorama/SelectorSemestre.tsx`.
  - Pasos:
    1. Pruebas:
       - `src/hooks/usePanorama.test.ts`: reemplaza `expect(result.current.opcionesSemestre).toEqual(["2026-S1", "2025-S2", "2025-S1"]);` por:
         ```ts
             expect(result.current.opcionesSemestre).toEqual([
               { codigo: "2026-S1", etiqueta: "Primer semestre de 2026" },
               { codigo: "2025-S2", etiqueta: "Segundo semestre de 2025" },
               { codigo: "2025-S1", etiqueta: "Primer semestre de 2025" },
             ]);
         ```
         y reemplaza `expect(result.current.opcionesSemestre).toEqual(["2025-S2", "2026-S2", "2026-S1"]);` por:
         ```ts
             expect(result.current.opcionesSemestre).toEqual([
               { codigo: "2025-S2", etiqueta: "2025-S2" },
               { codigo: "2026-S2", etiqueta: "Segundo semestre de 2026" },
               { codigo: "2026-S1", etiqueta: "Primer semestre de 2026" },
             ]);
         ```
       - `src/hooks/usePanorama.comparacion.test.ts`: reemplaza `expect(result.current.opcionesSemestre[0]).toBe("2024-S2");` por `expect(result.current.opcionesSemestre[0]).toEqual({ codigo: "2024-S2", etiqueta: "2024-S2" });`
       - `src/components/panorama/PanelPanorama.test.ts`: agrega al final del `describe("PanelPanorama en el navegador", …)`:
         ```ts
           it("el selector muestra la etiqueta de cada semestre y pide con su código (RF-45 de la 002)", async () => {
             localStorage.setItem(CLAVE, JSON.stringify(panoramaCompleto));
             render(createElement(PanelPanorama));
             await avanzar(0);
             const select = screen.getByRole<HTMLSelectElement>("combobox");
             expect(Array.from(select.options).map((o) => [o.value, o.textContent])).toEqual([
               ["2026-S1", "Primer semestre de 2026"],
               ["2025-S2", "Segundo semestre de 2025"],
               ["2025-S1", "Primer semestre de 2025"],
             ]);
             fireEvent.change(select, { target: { value: "2025-S1" } });
             expect(semestres[0].url).toBe(`${BASE}/panorama/medellin?semestre=2025-S1`);
           });
         ```
    2. Prueba en rojo: `pnpm test` → fallan las cuatro pruebas cambiadas o nuevas.
    3. Código:
       - `src/hooks/usePanorama.ts`: reemplaza `import type { RespuestaPanorama } from "@/lib/tipos-api";` por `import type { OpcionSemestreDto, RespuestaPanorama } from "@/lib/tipos-api";` y `readonly opcionesSemestre: readonly string[];` por `readonly opcionesSemestre: readonly OpcionSemestreDto[];`. Reemplaza las dos líneas `const lista = …` y `const opcionesSemestre = …` por:
         ```ts
           const lista = listaSegura(copia.data.semestresDisponibles);
           const opcionesSemestre: readonly OpcionSemestreDto[] = lista.some((opcion) => opcion.codigo === semestreSeleccionado)
             ? lista
             : [{ codigo: semestreSeleccionado, etiqueta: semestreSeleccionado }, ...lista];
         ```
       - `src/components/panorama/SelectorSemestre.tsx`: agrega `import type { OpcionSemestreDto } from "@/lib/tipos-api";` debajo del import de `react`. Reemplaza `readonly opciones: readonly string[];` por `readonly opciones: readonly OpcionSemestreDto[];`. Reemplaza este bloque de tres líneas:
         ```tsx
                   <option key={`${opcion}-${i}`} value={opcion}>
                     {opcion}
                   </option>
         ```
         por:
         ```tsx
                   <option key={`${opcion.codigo}-${i}`} value={opcion.codigo}>
                     {opcion.etiqueta}
                   </option>
         ```
  - Pruebas: las cuatro de arriba en verde y todas las demás siguen en verde.
  - Comando: `pnpm test && pnpm lint && pnpm typecheck`
  - Hecho cuando: el comando sale con 0.

- [x] **T16. Tendencia y reparto por riesgo con las etiquetas del back.** RF-45
  - Skills: `sdd`, `ui-mi-eps`.
  - Archivos: modificar `src/components/panorama/GraficoTendencia.test.ts` y `src/lib/panorama-vista.test.ts`; crear `src/components/panorama/RepartoRiesgo.test.ts`; modificar `src/components/panorama/EjeMeses.tsx`, `src/components/panorama/TablaTendencia.tsx`, `src/components/panorama/RepartoRiesgo.tsx` y `src/lib/panorama-vista.ts`.
  - Pasos:
    1. Pruebas:
       - `src/components/panorama/GraficoTendencia.test.ts`: agrega al final del `describe`:
         ```ts
           it("el eje y la tabla muestran la etiqueta de cada punto y no su periodo (RF-45 de la 002)", () => {
             const { container, getByRole } = render(
               createElement(GraficoTendencia, {
                 series: [
                   {
                     serieId: "medellin",
                     etiqueta: "Medellín",
                     puntos: [
                       { periodo: "2025-01", etiqueta: "ene 2025", semestre: "2025-S1", valor: 45.7, texto: "45,7" },
                       { periodo: "2025-02", etiqueta: "feb 2025", semestre: "2025-S1", valor: 45, texto: "45,0" },
                     ],
                   },
                 ],
               }),
             );
             fireEvent.click(getByRole("button", { name: "Ver datos en tabla" }));
             const meses = Array.from(container.querySelectorAll("tbody tr")).map((tr) => tr.querySelector("td")?.textContent);
             expect(meses).toEqual(["ene 2025", "feb 2025"]);
             expect(container.textContent).not.toContain("2025-01");
             expect(container.textContent).not.toContain("2025-02");
           });
         ```
       - Crea `src/components/panorama/RepartoRiesgo.test.ts`:
         ```ts
         import { cleanup, render } from "@testing-library/react";
         import { createElement } from "react";
         import { afterEach, describe, expect, it } from "vitest";
         import { RepartoRiesgo } from "@/components/panorama/RepartoRiesgo";
         import type { SerieRiesgoDto } from "@/lib/tipos-api";

         afterEach(() => cleanup());

         const RIESGO: SerieRiesgoDto[] = [
           {
             serieId: "medellin",
             etiqueta: "Medellín",
             nota: null,
             clasificaciones: [
               { clasificacion: "simple", etiqueta: "Riesgo bajo (texto del back)", reclamos: 10, reclamosTexto: "10", porcentaje: 74.6, porcentajeTexto: "74,6 %" },
               { clasificacion: "vital", etiqueta: "Riesgo vital (texto del back)", reclamos: 5, reclamosTexto: "5", porcentaje: 0.2, porcentajeTexto: "0,2 %" },
             ],
           },
         ];

         describe("RepartoRiesgo", () => {
           it("muestra la etiqueta y el porcentajeTexto que manda el back (RF-45 de la 002)", () => {
             const { container } = render(createElement(RepartoRiesgo, { riesgo: RIESGO }));
             const texto = container.textContent ?? "";
             expect(texto).toContain("Riesgo bajo (texto del back)");
             expect(texto).toContain("Riesgo vital (texto del back)");
             expect(texto).toContain("74,6 %");
             expect(texto).not.toContain("Simple");
             expect(texto).not.toContain("Vital");
           });
         });
         ```
       - `src/lib/panorama-vista.test.ts`: borra la línea `nombreNivel,` del import y la prueba `it("nombreNivel traduce los tres niveles y deja los demás", …)` completa.
    2. Prueba en rojo: `pnpm test` → fallan las dos pruebas nuevas.
    3. Código:
       - `EjeMeses.tsx`: reemplaza `puntos[e.indice]?.periodo` por `puntos[e.indice]?.etiqueta`.
       - `TablaTendencia.tsx`: reemplaza `<td className="border-b border-gray-200 py-2">{p.periodo}</td>` por `<td className="border-b border-gray-200 py-2">{p.etiqueta}</td>` (la `key` sigue con `periodo`).
       - `RepartoRiesgo.tsx`: reemplaza `import { listaSegura, nombreNivel, textoCifra } from "@/lib/panorama-vista";` por `import { listaSegura, textoCifra } from "@/lib/panorama-vista";` y `{nombreNivel(n.clasificacion)}` por `{n.etiqueta}`.
       - `src/lib/panorama-vista.ts`: borra la constante `NOMBRES_NIVEL` y la función `nombreNivel`.
  - Pruebas: las dos nuevas en verde y todas las demás siguen en verde.
  - Comando: `pnpm test && pnpm lint && pnpm typecheck`
  - Hecho cuando: el comando sale con 0 y `rg -n 'nombreNivel|NOMBRES_NIVEL' src` no da resultados.

- [x] **T17. Valores `null` del contrato real.** RF-46, RF-49 (D-10)
  - Skills: `sdd`, `ui-mi-eps`.
  - Archivos: crear `src/components/panorama/valores-nulos.test.ts`; modificar `src/lib/panorama-vista.ts`, `src/components/panorama/GraficoRanking.tsx` y `src/components/panorama/TextoVariacion.tsx`.
  - Pasos:
    1. Crea `src/components/panorama/valores-nulos.test.ts`:
       ```ts
       import { cleanup, render } from "@testing-library/react";
       import { createElement } from "react";
       import { afterEach, describe, expect, it } from "vitest";
       import { GraficoRanking } from "@/components/panorama/GraficoRanking";
       import { ListaMotivos } from "@/components/panorama/ListaMotivos";
       import { RepartoRiesgo } from "@/components/panorama/RepartoRiesgo";
       import { TarjetaIndicador } from "@/components/panorama/TarjetaIndicador";
       import type { IndicadorDto, PuestoRankingDto } from "@/lib/tipos-api";

       afterEach(() => cleanup());

       const PUESTO_SIN_POSICION: PuestoRankingDto = { epsId: "sura", nombre: "EPS Sura", posicion: null, valor: null, texto: "0,0", variacion: null, elegida: false };
       const INDICADOR: IndicadorDto = {
         serieId: "medellin", etiqueta: "Medellín", valor: null, texto: "0,0", reclamos: null, reclamosTexto: "0",
         afiliados: 2892394, afiliadosTexto: "2.892.394", variacion: { porcentaje: 8.4, texto: "+8,4 %", tendencia: "sube" },
       };
       const UNIDAD = "reclamos por cada 10.000 afiliados";

       describe("valores nulos del contrato real (spec 002)", () => {
         it("un puesto sin posición muestra el nombre sin número (RF-49)", () => {
           const { container } = render(createElement(GraficoRanking, { ranking: [PUESTO_SIN_POSICION], semestreBase: "2025-S1" }));
           const enlace = container.querySelector('a[href="/eps/sura"]');
           expect(enlace?.textContent).toBe("EPS Sura, ver ficha");
           expect(enlace?.getAttribute("aria-label")).toBe("EPS Sura, ver ficha");
           expect(container.textContent).not.toContain("null");
         });

         it("un valor nulo en el ranking muestra 'menos de 5 reclamos' (RF-46)", () => {
           const { container } = render(createElement(GraficoRanking, { ranking: [PUESTO_SIN_POSICION], semestreBase: "2025-S1" }));
           expect(container.textContent).toContain("menos de 5 reclamos");
           expect(container.textContent).not.toContain("0,0");
         });

         it("semestreBase nulo dice 'Sin dato para comparar' sin nombrar semestre (RF-49, RF-46)", () => {
           const { container } = render(createElement(TarjetaIndicador, { indicador: INDICADOR, unidad: UNIDAD, semestreBase: null }));
           const texto = container.textContent ?? "";
           expect(texto).toContain("Sin dato para comparar");
           expect(texto).not.toContain("Sin dato para comparar con");
           expect(texto).not.toContain("frente a");
           expect(texto).not.toContain("null");
           expect(texto).toContain("menos de 5 reclamos");
         });

         it("con semestreBase y sin variación nombra el semestre base", () => {
           const { container } = render(createElement(TarjetaIndicador, { indicador: { ...INDICADOR, variacion: null }, unidad: UNIDAD, semestreBase: "2025-S1" }));
           expect(container.textContent).toContain("Sin dato para comparar con 2025-S1");
         });

         it("un porcentaje nulo en motivos y riesgo muestra 'menos de 5 reclamos' (RF-46)", () => {
           const motivos = render(
             createElement(ListaMotivos, {
               motivos: [{ serieId: "medellin", etiqueta: "Medellín", nota: null, principales: [{ codigo: "7", etiqueta: "Trato", reclamos: 0, reclamosTexto: "0", porcentaje: null, porcentajeTexto: "0,0 %" }] }],
             }),
           );
           expect(motivos.container.textContent).toContain("menos de 5 reclamos");
           expect(motivos.container.textContent).not.toContain("0,0 %");
           cleanup();
           const riesgo = render(
             createElement(RepartoRiesgo, {
               riesgo: [{ serieId: "medellin", etiqueta: "Medellín", nota: null, clasificaciones: [{ clasificacion: "vital", etiqueta: "Vital", reclamos: null, reclamosTexto: "0", porcentaje: null, porcentajeTexto: "0,0 %" }] }],
             }),
           );
           expect(riesgo.container.textContent).toContain("menos de 5 reclamos");
           expect(riesgo.container.textContent).not.toContain("0,0 %");
         });
       });
       ```
    2. Prueba en rojo: `pnpm test` → fallan la primera y la tercera prueba de este archivo (las otras pueden pasar desde el principio).
    3. Código:
       - `src/lib/panorama-vista.ts`: agrega debajo de `TEXTO_MENOS_DE_5`:
         ```ts
         export const TEXTO_SIN_COMPARAR = "Sin dato para comparar";

         export function textoPuesto(posicion: number | null, nombre: string): string {
           return posicion === null ? nombre : `${posicion}. ${nombre}`;
         }
         ```
       - `GraficoRanking.tsx`: reemplaza `import { textoCifra } from "@/lib/panorama-vista";` por `import { textoCifra, textoPuesto } from "@/lib/panorama-vista";`. Reemplaza ``aria-label={`${r.posicion}. ${r.nombre}, ver ficha`}`` por ``aria-label={`${textoPuesto(r.posicion, r.nombre)}, ver ficha`}``. Reemplaza las dos apariciones de ``{`${r.posicion}. ${r.nombre}`}`` por `{textoPuesto(r.posicion, r.nombre)}`.
       - `TextoVariacion.tsx`: reemplaza `import { TENDENCIAS } from "@/lib/panorama-vista";` por `import { TENDENCIAS, TEXTO_SIN_COMPARAR } from "@/lib/panorama-vista";`. Reemplaza el bloque `if (variacion === null) { … }` (tres líneas) por:
         ```tsx
           if (semestreBase === null) {
             return <p className="text-base text-gray-700">{TEXTO_SIN_COMPARAR}</p>;
           }
           if (variacion === null) {
             return <p className="text-base text-gray-700">{`${TEXTO_SIN_COMPARAR} con ${semestreBase}`}</p>;
           }
         ```
  - Pruebas: las cinco de arriba en verde y todas las demás siguen en verde (incluida `"3. Savia Salud, ver ficha"` en `GraficoRanking.test.ts`).
  - Comando: `pnpm test && pnpm lint && pnpm typecheck`
  - Hecho cuando: el comando sale con 0.

- [x] **T18. Comprobaciones finales del cambio.** RF-1, RF-2, RF-4, RF-5, RF-19, RF-21, RF-22, RF-44, RNF-1 a RNF-4
  - Skills: `sdd`.
  - Archivos: ninguno. Si algo falla, no corrijas aquí: responde `BLOQUEADO:` con la comprobación que falló y su salida.
  - Pasos y pruebas:
    1. `pnpm install --frozen-lockfile && pnpm lint && pnpm typecheck && pnpm test` → salida 0. Anota el número total de pruebas.
    2. `env -u NEXT_PUBLIC_API_URL pnpm build` → salida 0 (RF-19).
    3. `antes=$(mktemp) && cp src/lib/api-types.ts "$antes" && OPENAPI_PATH=contrato/openapi.json pnpm gen:api && cmp src/lib/api-types.ts "$antes"; echo "salida=$?"` → `salida=0`; y `head -1 src/lib/api-types.ts` → `// Generado por pnpm gen:api desde contrato/openapi.json. No editar a mano.` (RF-2, RF-4).
    4. `test ! -e contrato/openapi.provisional.json && test ! -e respaldo_panorama_medellin.json && test ! -e src/components/panorama/AvisoEjemplo.tsx && test -f contrato/openapi.json && test -f contrato/respaldo_panorama_medellin.json; echo "salida=$?"` → `salida=0` (RF-1, RF-21).
    5. Criterio de la spec: `rg -n --glob '!*.test.*' 'ejemplo|\.mes\b|\.tasa\b|\.niveles\b|\.nivel\b|mesDesde|mesHasta|\.url\b|data\.datosHasta|\.indicadores\b' src/lib src/hooks src/components` → solo estas coincidencias y ninguna otra:
       - líneas de `src/lib/api-types.ts` con el texto `por ejemplo` (descripciones copiadas del contrato real);
       - una línea de `src/components/panorama/BloquesPanorama.tsx` con `panorama.data.indicadores` (campo real de `PanoramaDto`).
       Copia la salida completa en el informe.
    6. `rg -n '\b(SaludResponse|PanoramaResponse|FichaEpsResponse|FichaEpsDto|MetadatosResponse|PosicionRanking|PuntoSerie|MotivoItem|MotivosSerie|NivelRiesgo|RiesgoSerie|esCopiaEjemplo|copiaEsEjemplo|nombreNivel|AvisoEjemplo)\b' src` → sin resultados (RF-44).
    7. `rg -n --glob '!src/lib/api-types.ts' --glob '!src/lib/tipos-api.ts' '(interface|type) [A-Za-z]*(Response|Dto|Request)\b' src` → sin resultados (RF-5).
    8. Búsquedas de RNF-2 a RNF-4:
       - `git grep -n --untracked "fetch(" -- src ':!*.test.*'` → solo líneas de `src/lib/api-client.ts`.
       - `git grep -l --untracked "localStorage" -- src ':!*.test.*'` → exactamente `src/lib/aviso-almacen.ts` y `src/lib/cache-medellin.ts` (el primero es de la spec 007 y ya estaba antes de este cambio).
       - `git grep -n --untracked "process.env" -- src ':!*.test.*'` → solo líneas de `src/lib/api-client.ts` con `process.env.NEXT_PUBLIC_API_URL`.
    9. `rg -n '\bany\b|@ts-ignore|@ts-expect-error| as [A-Za-z{(]' src/lib/tipos-api.ts src/lib/respaldo/medellin.ts src/lib/estado-back.ts src/lib/ficha-vista.ts src/lib/sobre-vista.ts src/lib/panorama-vista.ts src/hooks/usePanorama.ts src/components/panorama/AvisoConexion.tsx src/components/panorama/GraficoRanking.tsx src/components/panorama/TextoVariacion.tsx src/components/panorama/TarjetaIndicador.tsx src/components/panorama/ListaMotivos.tsx src/components/panorama/RepartoRiesgo.tsx src/components/panorama/EjeMeses.tsx src/components/panorama/TablaTendencia.tsx src/components/panorama/SelectorSemestre.tsx src/components/ficha/BloquesFicha.tsx src/components/sobre/ListaFuentes.tsx` → sin resultados (RNF-1).
  - Comando: `pnpm install --frozen-lockfile && pnpm lint && pnpm typecheck && pnpm build && pnpm test`
  - Hecho cuando: las nueve comprobaciones dan lo esperado y el informe incluye la salida del paso 5.

- [x] **T19. Verificación visual con Chrome DevTools: back real y back apagado.** RF-45, RF-46, RF-48, RF-49, RNF-9
  - Skills: `sdd`, `ui-mi-eps`, `web-design-guidelines`.
  - Archivos: ninguno. Si algo falla, no corrijas: responde `BLOQUEADO:` con la captura, la URL, el ancho y lo que se vio.
  - Revisión común (la "revisión R"), en cada página y en cada ancho, con el MCP chrome-devtools:
    - `resize_page` a 375 × 812 y después a 1280 × 800; en cada ancho, `take_screenshot`.
    - `list_console_messages` → sin errores.
    - `evaluate_script` con `() => document.documentElement.scrollWidth <= innerWidth` → `true`.
    - `evaluate_script` con `() => !document.body.innerText.includes("ejemplo") && !/\bnull\b/.test(document.body.innerText)` → `true`.
  - Pasos:
    1. **Back real.** `rm -rf .next` y arranca en segundo plano `NEXT_PUBLIC_API_URL=https://catedrati-mi-eps-api.onrender.com/api/v1 pnpm dev`. No leas ni crees archivos `.env*`.
    2. Abre `http://localhost:3000/`. Con `evaluate_script` corre `() => { localStorage.clear(); return localStorage.length; }` → `0` y recarga. Espera hasta 90 s a que desaparezca "Conectando con los datos…". Si aparece "No pudimos conectar", pulsa "Reintentar" una vez y espera otros 90 s; si sigue, `BLOQUEADO:` con los mensajes de red de la consola (posible CORS o back dormido).
    3. En `/` con el back listo:
       - `() => [...document.querySelectorAll("a[href^='/eps/']")].map((a) => a.textContent).filter((t) => /^\d\./.test(t ?? ""))` → 6 textos, del `"1. "` al `"6. "`, cada uno terminado en `", ver ficha"`.
       - `() => { const s = [...document.querySelectorAll("select")].find((x) => x.labels?.[0]?.textContent === "Semestre"); return s ? { habilitado: !s.disabled, opciones: [...s.options].map((o) => o.textContent) } : null; }` → `habilitado: true` y `opciones` incluye `"Primer semestre de 2026"`, sin ningún texto con forma `2026-S1`.
       - Pulsa "Ver datos en tabla" y corre `() => [...document.querySelectorAll("tbody tr td:first-child")].map((td) => td.textContent).slice(0, 2)` → `["ene 2025", "feb 2025"]` (18 filas en total).
       - `() => ["Simple", "Priorizado", "Vital"].every((t) => document.body.innerText.includes(t))` → `true`.
       - Revisión R.
    4. Abre `/eps/savia`: `() => [...document.querySelectorAll("h2")].map((h) => h.textContent)` → `["Tendencia mensual", "Motivos generales", "Motivos específicos", "Reclamos por nivel de riesgo"]`. Revisión R.
    5. Abre `/sobre`: `() => document.querySelectorAll("section[aria-labelledby='titulo-fuentes'] ul li").length > 0 && document.querySelectorAll("section[aria-labelledby='titulo-fuentes'] ul a").length === 0` → `true`, y el texto de la sección contiene `"Medellín · "` seguido del periodo que manda el back. Revisión R.
    6. **Back apagado.** Detén `pnpm dev`, `rm -rf .next` y arranca en segundo plano `NEXT_PUBLIC_API_URL=http://127.0.0.1:9/api/v1 pnpm dev` (puerto sin servicio: la API queda bloqueada).
    7. Abre `/`, vacía `localStorage` como en el paso 2 y recarga. Espera 90 s. Debe verse "No pudimos conectar con los datos. Ves la última copia guardada (datos hasta 2026-06)." y el botón "Reintentar". Repite las comprobaciones del paso 3 (ranking de 6, selector con "Primer semestre de 2026" aunque deshabilitado, tabla con "ene 2025", "Simple", "Priorizado" y "Vital") y la revisión R. Los errores de red hacia `127.0.0.1:9` en la consola son esperados; cualquier otro error, no.
    8. Detén `pnpm dev`.
  - Comando: `pnpm lint && pnpm typecheck && pnpm build`
  - Hecho cuando: todas las comprobaciones dan lo esperado y el informe trae las capturas de `/`, `/eps/savia` y `/sobre` (back real) y de `/` (back apagado) a 375 px y 1280 px. No marques la spec como `implementada`: lo hace el orquestador.
