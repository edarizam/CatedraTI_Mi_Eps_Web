# Plan 001 — Base del front

Spec: `specs/001-base-front/spec.md` (aprobada). Raíz del repositorio: `/Users/softwaresolenium/CoursesExercises/CatedraTI_Mi_Eps_Web` (abajo, `<raiz>`).

## 1. Resumen

Se genera el esqueleto oficial de Next.js 16 (App Router, TypeScript estricto, Tailwind CSS 4 cargado con el loader `@tailwindcss/turbopack`, sin PostCSS, y ESLint 10) con `create-next-app` en un directorio temporal, se copia al repositorio y se ajustan `package.json` y los scripts (`dev`, `build`, `lint`, `typecheck`, `gen:api`).
Los colores viven solo en `src/lib/eps-colores.ts` y llegan a Tailwind como variables CSS inyectadas en `<html>`. El marco común (encabezado, aviso cerrable en memoria y espaciador del chat) está en el layout raíz.
`/` y `/sobre` son provisionales, la 404 es la de Next.js, y `gen:api` es un script de Node que usa la API de openapi-typescript. No hay librería de pruebas: se verifica con comandos y con Chrome DevTools.

## 2. Archivos

| Archivo | Acción | Única responsabilidad | RF |
| --- | --- | --- | --- |
| `package.json` | crea (de la plantilla) y ajusta | Dependencias, scripts, `packageManager` y `engines` | RF-1 a RF-7, RNF-2 |
| `pnpm-lock.yaml` | crea (lo genera `pnpm install`) | Fijar versiones exactas | RF-1, RNF-2 |
| `pnpm-workspace.yaml` | copia solo si la plantilla lo trae | Ajustes de pnpm de la plantilla | RF-1 |
| `tsconfig.json` | crea (de la plantilla, sin cambios) | TypeScript estricto (`"strict": true`) | RF-4, RNF-1 |
| `next.config.ts` | crea (de la plantilla, sin cambios) | Configuración de Next.js. Incluye la regla `turbopack.rules["*.css"]` con el loader `@tailwindcss/turbopack`, que es lo que procesa Tailwind, además de `cacheComponents` y `partialPrefetching` de la plantilla. | RF-2, RF-5, RF-9 |
| `eslint.config.mjs` | crea (de la plantilla, sin cambios) | Reglas `eslint-config-next` | RF-3 |
| `src/app/favicon.ico` | crea (de la plantilla, sin cambios) | Evitar el 404 del favicon en consola | RNF-5 |
| `src/lib/eps-colores.ts` | crea | Fuente única de los 7 colores y sus variables CSS | RF-8, RF-9, RF-10 |
| `src/app/globals.css` | reemplaza (T2) y modifica (T10) | Importar Tailwind, mapear variables a clases `eps-*`, regla de foco y colores fijos del `body` sin capas | RF-9, RF-23, RF-24, RF-28, RNF-4 |
| `src/app/layout.tsx` | reemplaza | Marco común: `lang`, variables de color, encabezado, aviso, `main` y espaciador | RF-9, RF-11, RF-12, RF-23 |
| `src/components/Encabezado.tsx` | crea | Nombre del sitio y enlace "Sobre el proyecto" | RF-13, RF-14, RF-15, RF-25 |
| `src/components/AvisoDiscreto.tsx` | crea | Aviso con texto fijo y botón "Cerrar aviso" (estado en memoria) | RF-16, RF-17, RF-18, RF-25 |
| `src/components/EspacioBotonChat.tsx` | crea | Espaciador fijo de 72 px al final del marco | RF-19 |
| `src/components/MuestrarioColores.tsx` | crea | Lista de los 7 colores con su `epsId` | RF-21, RNF-9 |
| `src/app/page.tsx` | reemplaza | Página `/` provisional | RF-20, RF-21 |
| `src/app/sobre/page.tsx` | crea | Página `/sobre` provisional | RF-22 |
| `public/*` (svg de la plantilla) | borra | Quitar recursos de la plantilla que no se usan | RNF-6 |
| `scripts/gen-api.mjs` | crea | Generar `src/lib/api-types.ts` desde `OPENAPI_PATH` o desde `main` del back | RF-6, RF-7, RNF-7 |

RF-26 y RF-27 (sin scroll horizontal, texto ≥ 16 px) son transversales: los cubren el layout y cada componente, y se comprueban en T9.

No se copian de la plantilla: `README.md`, `.gitignore` (el del repositorio ya ignora `node_modules/`, `.next/` y `next-env.d.ts`), ni `AGENTS.md` o `CLAUDE.md` si los trae.

## 3. Interfaces

### `src/lib/eps-colores.ts`

```ts
export const IDS_COLOR = ["coosalud", "nueva-eps", "savia", "sanitas", "salud-total", "sura", "medellin"] as const;
export type IdColor = (typeof IDS_COLOR)[number];
export const COLORES_EPS: Readonly<Record<IdColor, string>>;
// valores exactos, en mayúsculas: coosalud "#D85A30", nueva-eps "#378ADD", savia "#7F77DD",
// sanitas "#D4537E", salud-total "#BA7517", sura "#1D9E75", medellin "#374151"
export type VariablesCssColores = Readonly<Record<`--eps-${IdColor}`, string>>;
export function variablesCssColores(): VariablesCssColores;
// devuelve { "--eps-coosalud": "#D85A30", ..., "--eps-medellin": "#374151" }
```

### Componentes y páginas

Exportación con nombre en `src/components/`; `default` solo donde Next.js lo exige.

```ts
// src/components/Encabezado.tsx (componente de servidor)
export function Encabezado(): ReactElement;
// src/components/AvisoDiscreto.tsx (primera línea: "use client")
export function AvisoDiscreto(): ReactElement | null;
// src/components/EspacioBotonChat.tsx
export function EspacioBotonChat(): ReactElement;
// src/components/MuestrarioColores.tsx
export function MuestrarioColores(): ReactElement;
// src/app/layout.tsx
export const metadata: Metadata; // { title: "Mi EPS en cifras" }
export default function RootLayout({ children }: Readonly<{ children: ReactNode }>): ReactElement;
// src/app/page.tsx
export default function Inicio(): ReactElement;
// src/app/sobre/page.tsx
export default function Sobre(): ReactElement;
```

`ReactElement`, `ReactNode` y `CSSProperties` se importan como tipos desde `"react"` y `Metadata` desde `"next"`.

### `src/app/globals.css` (contenido exacto, en este orden)

1. `@import "tailwindcss";`
2. Un bloque `@theme inline { … }` con 7 líneas `--color-eps-<id>: var(--eps-<id>);` (una por cada `IdColor`, en el orden de `IDS_COLOR`). Así existen las clases `bg-eps-savia`, `text-eps-sura`, etc. para las specs 003 y 004, sin hexadecimales en el CSS.
3. Regla de foco: `:where(a, button):focus-visible { outline: 2px solid currentColor; outline-offset: 2px; }`
4. (Cambio C-1, tarea T10) Al final del archivo, fuera de cualquier `@layer` y de cualquier `@media`: `html body { background-color: #FFFFFF; color: var(--color-gray-900); }`
   - Va sin capas porque el CSS de la 404 de Next.js (`@media (prefers-color-scheme:dark){body{color:#fff;background:#000}}`) tampoco tiene capas y le gana a cualquier utilidad de Tailwind, que sí está en capas.
   - Usa el selector `html body` (especificidad 0,0,2), mayor que el `body` (0,0,1) de Next.js, porque el `<style>` de la 404 puede cargarse después de `globals.css` y, con la misma especificidad, ganaría el último.
   - `var(--color-gray-900)` es el mismo valor que `text-gray-900` del `<body>`, así que el texto no cambia en modo claro.

Nada más: sin modo oscuro, sin `font-family` (Tailwind ya usa la fuente del sistema) y sin variables de Geist.

### `src/app/layout.tsx` (estructura exacta)

```
<html lang="es" style={variablesCssColores() as CSSProperties}>
  <body className="flex min-h-dvh flex-col bg-white text-base text-gray-900 antialiased">
    <Encabezado />
    <AvisoDiscreto />
    <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6">{children}</main>
    <EspacioBotonChat />
  </body>
</html>
```

### Clases de cada componente (para no decidir)

- **Encabezado:** `<header className="border-b border-gray-200 bg-white">` › `<div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-2">` › `<Link href="/" className="inline-flex min-h-11 items-center text-lg font-semibold">Mi EPS en cifras</Link>` y `<nav aria-label="Principal">` › `<Link href="/sobre" className="inline-flex min-h-11 items-center px-2 hover:underline">Sobre el proyecto</Link>`. `Link` viene de `next/link`.
- **AvisoDiscreto:** `const [visible, setVisible] = useState<boolean>(true)`; si `!visible` devuelve `null`. Si no: `<section aria-label="Aviso" className="border-b border-gray-200 bg-gray-100">` › `<div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-2 px-4 py-1">` › `<p className="text-base">¿Tienes un problema con tu EPS? Te orientamos</p>` y `<button type="button" aria-label="Cerrar aviso" onClick={() => setVisible(false)} className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded text-2xl leading-none">` con `<span aria-hidden="true">×</span>`.
- **EspacioBotonChat:** `<div aria-hidden="true" data-espacio-chat="" className="h-18 shrink-0" />`. En Tailwind 4, `h-18` mide 72 px.
- **MuestrarioColores:** `<ul aria-label="Colores por EPS" className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">`, recorriendo `IDS_COLOR` en orden. Cada `<li key={id} className="flex items-center gap-3">` lleva `<span aria-hidden="true" className="size-8 shrink-0 rounded-sm" style={{ backgroundColor: COLORES_EPS[id] }} />` y `<span className="font-mono text-base text-gray-900">{id}</span>`.
- **Inicio (`/`):** `<h1 className="text-xl font-semibold">El panorama de Medellín estará aquí pronto</h1>` y `<MuestrarioColores />`.
- **Sobre (`/sobre`):** `<h1 className="text-xl font-semibold">Sobre el proyecto</h1>` y `<p className="mt-2">Esta sección estará disponible pronto</p>`.

### `scripts/gen-api.mjs` (Node ≥ 20, ESM, sin dependencias salvo `openapi-typescript`)

```js
import process from "node:process";
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import openapiTS, { astToString } from "openapi-typescript";
const URL_OPENAPI_BACK = "https://raw.githubusercontent.com/edarizam/CatedraTI_Mi_Eps_Api/main/openapi.json";
const SALIDA = "src/lib/api-types.ts";
```

El algoritmo está en la sección 4. El script se llama `"gen:api": "node scripts/gen-api.mjs"`.

### `package.json` (campos que se fijan)

- `"name": "catedrati-mi-eps-web"`, `"version": "0.1.0"`, `"private": true`.
- `"packageManager": "pnpm@<salida exacta de pnpm --version>"`. Si `pnpm --version` es menor que 9, la tarea se bloquea.
- `"engines": { "node": ">=20.9.0" }` (mínimo de Next.js 16).
- `"scripts"`: `"dev": "next dev"`, `"build": "next build"`, `"start": "next start"`, `"lint": "eslint"`, `"typecheck": "next typegen && tsc --noEmit"`, `"gen:api": "node scripts/gen-api.mjs"` (este último se agrega en T8).

## 4. Algoritmo de `gen:api`

```
origen_ruta = process.env.OPENAPI_PATH
si origen_ruta tiene texto:
    origen = path.resolve(origen_ruta)
    intentar texto = readFile(origen, "utf8")
    si falla: stderr "gen:api: no se pudo leer openapi.json en <origen>"; process.exit(1)
si no:
    origen = URL_OPENAPI_BACK
    intentar respuesta = fetch(origen, { signal: AbortSignal.timeout(15000) })
    si lanza error: stderr "gen:api: no se pudo descargar openapi.json de <origen> (<mensaje del error>)"; exit(1)
    si !respuesta.ok: stderr "gen:api: no se pudo descargar openapi.json de <origen> (HTTP <status>)"; exit(1)
    texto = await respuesta.text()
intentar esquema = JSON.parse(texto)
si falla: stderr "gen:api: <origen> no es un JSON válido"; exit(1)
ast = await openapiTS(esquema)
contenido = "// Generado por pnpm gen:api desde " + origen + ". No editar a mano.\n" + astToString(ast)
writeFile(SALIDA, contenido, "utf8")
stdout "gen:api: escrito " + SALIDA + " desde " + origen
```

## 5. Decisiones

| Decisión | Alternativa descartada y por qué |
| --- | --- |
| Next.js **16** (`create-next-app@16`; la plantilla trae 16.5.0), React 19, Tailwind CSS **4** (4.3.3), ESLint 10, TypeScript 5 y openapi-typescript **7**. Se fija la versión mayor y `pnpm-lock.yaml` fija las exactas. Tailwind se procesa con el loader `@tailwindcss/turbopack` que declara `next.config.ts`, sin `postcss.config.mjs` ni `@tailwindcss/postcss` (decisión de Camila al resolver el bloqueo de T1). | Next.js 15 o Tailwind 3: versiones mayores anteriores, con más migración a futuro. Si el equipo prefiere otra versión mayor, se cambia aquí antes de aprobar. |
| El esqueleto sale de `create-next-app` en un directorio temporal y se copia al repositorio con una lista cerrada de archivos. | Escribir los archivos de configuración a mano: hay más riesgo de errores para el implementador. Ejecutarlo dentro del repositorio: `create-next-app` se niega porque el directorio ya tiene archivos. |
| Los colores llegan a Tailwind como variables CSS `--eps-<id>`, inyectadas en `<html style>` desde `eps-colores.ts`, y se mapean con `@theme inline`. | Repetir los hexadecimales en `globals.css` incumple RF-9. Un `tailwind.config` JS con `@config` es un mecanismo heredado en Tailwind 4. |
| El muestrario usa `style={{ backgroundColor: COLORES_EPS[id] }}`. | Clases dinámicas `bg-eps-${id}`: Tailwind no las detecta y habría que listar las 7 clases a mano. |
| Fuente del sistema (la `font-sans` por defecto de Tailwind) y se quita Geist de la plantilla. | `next/font/google` con Geist: descarga la fuente al construir y adelanta una decisión visual que es del prototipo (S-1). |
| Sin modo oscuro. | Mantener el `prefers-color-scheme` de la plantilla contradice "fondo claro" (RNF-6) y el fondo `#FFFFFF`. |
| (C-1) Fijar el fondo y el texto del `body` con la regla sin capas `html body { … }` de `globals.css`, para que gane al CSS de modo oscuro de la 404 de Next.js (RF-28). | Reemplazar la 404 por una `not-found.tsx` propia: contradice H-5. Poner `!important` en las utilidades de Tailwind: afecta a todo y complica la 003 y la 004. `color-scheme: light` en `<html>`: no anula el `@media` de Next.js. |
| `typecheck` = `next typegen && tsc --noEmit`. | Solo `tsc --noEmit`: `next-env.d.ts` está ignorado en git y no existe en un clon limpio, así que fallaría. |
| Foco con una regla global `:where(a, button):focus-visible` y `currentColor`. | Clases `focus-visible:` en cada elemento: se repiten y se olvidan en componentes futuros. |
| El estado del aviso vive en `useState` dentro de `AvisoDiscreto`, montado en el layout raíz, que no se desmonta al navegar (decisión H-2). | Context o `sessionStorage`: no hacen falta, y la spec prohíbe guardar en el navegador. |
| `gen:api` es un script de Node que usa la API de openapi-typescript. | Llamar al CLI directo desde `package.json`: no se puede elegir el origen ni dar un mensaje propio en todas las plataformas. |
| No se agrega librería de pruebas en 001: no hay lógica que la justifique y se verifica con comandos y DevTools (constitución, principio 8). | Agregar Vitest ahora: sería una dependencia sin pruebas que correr; la decide la spec 002, que sí tiene lógica. |
| `process` se importa de `node:process` en el script. | Depender de los globales de ESLint: `no-undef` podría marcar `process`. |

**Dependencias del proyecto** (no hay ninguna otra): las que instala la plantilla de `create-next-app@16` (`next`, `react` y `react-dom` como `dependencies`; `typescript`, `@types/node`, `@types/react`, `@types/react-dom`, `tailwindcss`, `@tailwindcss/turbopack`, `eslint` y `eslint-config-next` como `devDependencies`), más `openapi-typescript@^7` como `devDependency` (T8).

## 6. Pruebas

No hay librería de pruebas. Cada RF se comprueba así:

| RF | Comprobación | Esperado |
| --- | --- | --- |
| RF-1, RNF-2 | `rm -rf node_modules .next && pnpm install --frozen-lockfile` | Sale con 0. `ls package-lock.json yarn.lock` dice que no existen. |
| RF-2 | `pnpm dev` y abrir `http://localhost:3000/` | Se ven el encabezado y el aviso |
| RF-3, RF-4, RF-5 | `pnpm lint && pnpm typecheck && pnpm build` | Sale con 0 |
| RF-6 | `OPENAPI_PATH=<tmp>/openapi.json pnpm gen:api`, con el archivo mínimo de una ruta `{"openapi":"3.1.0","info":{"title":"prueba","version":"1"},"paths":{"/x":{"get":{"responses":{"200":{"description":"ok"}}}}}}`. Con `"paths":{}`, openapi-typescript 7 emite `export type paths = Record<string, never>;` y no una interfaz. | Sale con 0. `src/lib/api-types.ts` empieza con `// Generado por pnpm gen:api desde` y contiene `export interface paths` y `"/x"` (luego se borra). |
| RF-7 | `OPENAPI_PATH=/ruta/que/no/existe/openapi.json pnpm gen:api; echo "salida=$?"` | stderr contiene `/ruta/que/no/existe/openapi.json` y se imprime `salida=1` |
| RF-8, RF-9 | `for c in D85A30 378ADD 7F77DD D4537E BA7517 1D9E75 374151; do git grep -il --untracked "#$c" -- . ':!specs' ':!docs' ':!.claude'; done` | 7 líneas, todas `src/lib/eps-colores.ts` |
| RF-9 | DevTools `evaluate_script`: `() => ["coosalud","nueva-eps","savia","sanitas","salud-total","sura","medellin"].map(id => getComputedStyle(document.documentElement).getPropertyValue("--eps-" + id).trim())` | `["#D85A30","#378ADD","#7F77DD","#D4537E","#BA7517","#1D9E75","#374151"]` |
| RF-10 | Cálculo WCAG de `#374151` sobre `#FFFFFF` | ≈ 10,3:1 (≥ 4,5:1) |
| RF-11, RF-23 | Abrir `/no-existe` | 404 de Next.js con encabezado y aviso arriba |
| RF-12 | `() => document.documentElement.lang` | `"es"` |
| RF-13, RF-14, RF-15 | `() => [...document.querySelectorAll("header a, header button")].map(e => [e.textContent, e.getAttribute("href")])` | `[["Mi EPS en cifras","/"],["Sobre el proyecto","/sobre"]]`, sin "Mi reclamo" |
| RF-16 | `() => document.querySelector('section[aria-label="Aviso"]')?.textContent` | Contiene "¿Tienes un problema con tu EPS? Te orientamos". Hay un solo botón y su `aria-label` es "Cerrar aviso". |
| RF-17 | Clic en "Cerrar aviso", luego clic en "Sobre el proyecto" | En `/sobre`, `document.querySelector('section[aria-label="Aviso"]')` es `null` |
| RF-18 | Recargar | El aviso vuelve a aparecer |
| RF-19 | En `/`: `() => { scrollTo(0, document.body.scrollHeight); const e = document.querySelector("[data-espacio-chat]"); return [e.getBoundingClientRect().height, document.elementFromPoint(innerWidth - 44, innerHeight - 44)?.closest("[data-espacio-chat]") !== null]; }` | `[72, true]` |
| RF-20, RF-21 | `() => [document.querySelector("h1")?.textContent, [...document.querySelectorAll('ul[aria-label="Colores por EPS"] li')].map(li => li.textContent)]` | `["El panorama de Medellín estará aquí pronto", ["coosalud","nueva-eps","savia","sanitas","salud-total","sura","medellin"]]` |
| RF-21 | Color del texto de cada `epsId`: `getComputedStyle(span).color` | El mismo color para los 7 (el de `text-gray-900`), distinto del de su muestra |
| RF-22 | Abrir `/sobre` | `h1` = "Sobre el proyecto" y párrafo "Esta sección estará disponible pronto" |
| RF-24 | Tab desde el inicio de la página; tras cada Tab, `() => [document.activeElement.textContent?.trim() \|\| document.activeElement.getAttribute("aria-label"), getComputedStyle(document.activeElement).outlineStyle]` | Orden "Mi EPS en cifras" → "Sobre el proyecto" → "Cerrar aviso", cada uno con `"solid"` |
| RF-25 | `() => [...document.querySelectorAll("header a, section[aria-label='Aviso'] button")].map(e => { const r = e.getBoundingClientRect(); return r.width >= 44 && r.height >= 44; })` | Todos `true` |
| RF-26, RF-27 | A 375 × 812 y a 1280 × 800: `() => [document.documentElement.scrollWidth <= innerWidth, getComputedStyle(document.body).fontSize]` | `[true, "16px"]` |
| RF-28, RF-23, RNF-4 | 1) Sin emulación, en `/`: `() => getComputedStyle(document.body).color` y anotar el valor como `C`. 2) Emular `colorScheme: dark` y, en `/`, `/sobre` y `/no-existe`: `() => [matchMedia("(prefers-color-scheme: dark)").matches, getComputedStyle(document.body).color, getComputedStyle(document.body).backgroundColor, getComputedStyle(document.querySelector("header a")).color]` | `[true, C, "rgb(255, 255, 255)", C]` en las tres rutas. Antes de T10, `/no-existe` da `[true, "rgb(255, 255, 255)", "rgb(0, 0, 0)", …]`. |
| RNF-5 | `list_console_messages` tras cargar `/` y `/sobre` en los dos tamaños | Sin errores ni advertencias de hidratación |

**Verificación visual estándar (VV)**, la que piden las tareas visibles:

1. `pnpm dev` en segundo plano.
2. Con el MCP chrome-devtools, abrir la URL y emular 375 × 812. Tomar captura, revisar `list_console_messages` (sin errores ni advertencias de hidratación) y evaluar `() => document.documentElement.scrollWidth <= innerWidth`, que debe dar `true`.
3. Repetir a 1280 × 800.

## 7. Riesgos

| Riesgo | Cómo se nota | Qué hacer |
| --- | --- | --- |
| `create-next-app@16` no acepta alguna opción (`--eslint`, `--no-react-compiler`, `--skip-install`, `--disable-git`) | Error "unknown option" en T1 | El implementador para con `BLOQUEADO` y el planificador ajusta la línea |
| La plantilla no trae alguno de los archivos de la lista de copia | `cp` falla en T1 | `BLOQUEADO` |
| `next typegen` no existe en la versión instalada | `pnpm typecheck` falla con "unknown command" | `BLOQUEADO` (no se cambia el script por cuenta propia) |
| pnpm 10 ignora scripts de compilación de dependencias (por ejemplo `sharp`) | Advertencia "Ignored build scripts" en `pnpm install` | Se acepta si `pnpm build` pasa. Si falla, `BLOQUEADO`. |
| La 404 por defecto de Next.js está en inglés ("This page could not be found."), en tensión con RNF-8 | Se ve en T7 | Lo aceptó Camila (H-5). Una 404 en español se pide con `/sdd-change`. |
| Advertencias de hidratación causadas por extensiones del navegador | Consola en T9 | Verificar en el perfil limpio que abre el MCP |
| Tailwind solo se procesa con Turbopack (el loader de `next.config.ts`). Con `--webpack` el CSS saldría sin procesar. | Página sin estilos o clases inexistentes | No usar `--webpack` en ningún script. `dev` y `build` usan Turbopack, que es lo predeterminado en Next.js 16. |
| `cacheComponents: true` de la plantilla exige `<Suspense>` para datos dinámicos | Error de compilación o de prerenderizado en `pnpm build` | En 001 no hay datos dinámicos. Si aparece, `BLOQUEADO` (no se toca `next.config.ts`). |
| (C-1) CSS sin capas de Next.js (la 404 por defecto) le gana a las utilidades de Tailwind en modo oscuro | Texto blanco sobre fondo claro en el encabezado y el aviso de `/no-existe` al emular `colorScheme: dark` | Regla `html body` de T10. Si una versión futura de Next.js usa un selector más específico, la comprobación de RF-28 en T9 lo detecta y se pide `/sdd-change`. |
| `--color-gray-900` no se emite como variable CSS | En `/` sin emulación, `getComputedStyle(document.body).color` deja de ser `C`, o el texto sale negro puro | `BLOQUEADO` (no se cambia a un valor literal por cuenta propia) |
| Las clases `bg-eps-*` no se generan mientras ningún componente las use (Tailwind 4 solo genera lo que detecta) | No aplica en 001 | RF-9 se comprueba con las variables CSS. Las specs 003 y 004 usarán clases literales. |
| La API de `openapi-typescript` 7 cambia (`openapiTS` o `astToString`) | `gen:api` falla con un archivo válido en T8 | `BLOQUEADO` |

## Skills para el implementador

- `sdd`: siempre.
- `ui-mi-eps`: en toda tarea que cambie algo visible (T2 a T7 y T9).
- `vercel-react-best-practices`: componentes React y layout (T2 a T6).
- `web-design-guidelines`: accesibilidad y revisión final (T3, T4, T10 y T9).
- `ui-mi-eps` también en T10.

Orden de ejecución: T1 a T8, luego T10 (cambio C-1) y por último T9.
- `frontend-design`: no hace falta; el diseño queda fijado en este plan.
