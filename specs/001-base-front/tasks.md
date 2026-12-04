# Tareas 001 — Base del front

Plan: `specs/001-base-front/plan.md`. `<raiz>` = `/Users/softwaresolenium/CoursesExercises/CatedraTI_Mi_Eps_Web`. "VV" es la verificación visual estándar del plan (sección 6). Orden de ejecución: T1 a T8, luego T10 (cambio C-1) y por último T9. Cada tarea se hace en orden y deja `pnpm lint && pnpm typecheck && pnpm build` en verde. Si algo no coincide con lo escrito aquí, responde `BLOQUEADO:` y no improvises.

- [x] **T1. Esqueleto de Next.js 16 con pnpm y scripts.** RF-1, RF-2, RF-3, RF-4, RF-5, RNF-1, RNF-2
  - Skills: `sdd`.
  - Archivos: `<raiz>/package.json`, `<raiz>/pnpm-lock.yaml`, `<raiz>/pnpm-workspace.yaml` (solo si la plantilla lo trae), `<raiz>/tsconfig.json`, `<raiz>/next.config.ts`, `<raiz>/eslint.config.mjs`, `<raiz>/src/` (de la plantilla), `<raiz>/public/` (de la plantilla).
  - Pasos:
    1. `pnpm --version`. Si es menor que 9, `BLOQUEADO`. Anota la versión exacta.
    2. En una sola orden de shell: `DIR=$(mktemp -d) && cd "$DIR" && pnpm create next-app@16 plantilla --ts --tailwind --eslint --app --src-dir --import-alias "@/*" --use-pnpm --no-react-compiler --skip-install --disable-git --yes && echo "$DIR/plantilla"`. Si alguna opción no se reconoce, `BLOQUEADO`.
    3. Con `P` = la ruta impresa: `cp "$P/package.json" "$P/tsconfig.json" "$P/next.config.ts" "$P/eslint.config.mjs" <raiz>/`, luego `[ -f "$P/pnpm-workspace.yaml" ] && cp "$P/pnpm-workspace.yaml" <raiz>/` y `cp -R "$P/src" "$P/public" <raiz>/`. No copies `README.md`, `.gitignore`, `AGENTS.md`, `CLAUDE.md`, `next-env.d.ts` ni `node_modules`. No crees `postcss.config.mjs` ni agregues `@tailwindcss/postcss`: Tailwind lo carga el loader `@tailwindcss/turbopack` de `next.config.ts`, que no se modifica.
    4. En `<raiz>/package.json`: `"name": "catedrati-mi-eps-web"`, `"version": "0.1.0"`, `"private": true`, `"packageManager": "pnpm@<versión del paso 1>"`, `"engines": { "node": ">=20.9.0" }`. `"scripts"` queda exactamente así: `"dev": "next dev"`, `"build": "next build"`, `"start": "next start"`, `"lint": "eslint"`, `"typecheck": "next typegen && tsc --noEmit"`. No cambies las dependencias.
    5. Comprueba que `<raiz>/tsconfig.json` tiene `"strict": true` y no lo cambies.
    6. `cd <raiz> && pnpm install`.
  - Pruebas (antes de los pasos 3 a 6, `pnpm lint` en `<raiz>` falla porque no hay `package.json`):
    - `ls <raiz>/package-lock.json <raiz>/yarn.lock` → "No such file" para los dos.
    - `pnpm lint && pnpm typecheck && pnpm build` → salida 0. Esta compilación necesita internet porque la plantilla todavía usa Geist; T2 la quita.
    - `pnpm dev` y abrir `http://localhost:3000/` → la página de la plantilla responde con 200.
  - Comando: `cd <raiz> && pnpm install --frozen-lockfile && pnpm lint && pnpm typecheck && pnpm build`
  - Hecho cuando: el comando sale con 0, existe `pnpm-lock.yaml`, no existen `package-lock.json` ni `yarn.lock` y `package.json` tiene los campos y scripts del paso 4.

- [x] **T2. Fuente única de colores, estilos globales y layout base.** RF-8, RF-9, RF-10, RF-12, RF-24, RNF-6
  - Skills: `sdd`, `ui-mi-eps`, `vercel-react-best-practices`.
  - Archivos: crear `<raiz>/src/lib/eps-colores.ts`; reemplazar `<raiz>/src/app/globals.css` y `<raiz>/src/app/layout.tsx`.
  - Pasos:
    1. `src/lib/eps-colores.ts` exactamente con las interfaces del plan (sección 3): `IDS_COLOR` (as const, en ese orden), `IdColor`, `COLORES_EPS` con los 7 hexadecimales en mayúsculas, `VariablesCssColores` y `variablesCssColores()` implementada como `Object.fromEntries(IDS_COLOR.map((id) => [\`--eps-${id}\`, COLORES_EPS[id]])) as VariablesCssColores`.
    2. `src/app/globals.css` con el contenido exacto del plan: `@import "tailwindcss";`, el bloque `@theme inline` con las 7 líneas `--color-eps-<id>: var(--eps-<id>);` y la regla `:where(a, button):focus-visible { outline: 2px solid currentColor; outline-offset: 2px; }`. Nada más.
    3. `src/app/layout.tsx`: `export const metadata: Metadata = { title: "Mi EPS en cifras" }` y `RootLayout` con `<html lang="es" style={variablesCssColores() as CSSProperties}>` y `<body className="flex min-h-dvh flex-col bg-white text-base text-gray-900 antialiased">`, que contiene solo `<main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6">{children}</main>` (encabezado, aviso y espaciador llegan en T3 a T5). Quita todo import de `next/font` y de Geist.
  - Pruebas (antes del cambio, la primera da `""` para cada id):
    - DevTools en `/`: `() => ["coosalud","nueva-eps","savia","sanitas","salud-total","sura","medellin"].map(id => getComputedStyle(document.documentElement).getPropertyValue("--eps-" + id).trim())` → `["#D85A30","#378ADD","#7F77DD","#D4537E","#BA7517","#1D9E75","#374151"]`.
    - `() => document.documentElement.lang` → `"es"`.
    - `for c in D85A30 378ADD 7F77DD D4537E BA7517 1D9E75 374151; do git grep -il --untracked "#$c" -- . ':!specs' ':!docs' ':!.claude'; done` → 7 líneas, todas `src/lib/eps-colores.ts`.
    - `grep -ri geist <raiz>/src` → sin resultados.
  - Comando: `cd <raiz> && pnpm lint && pnpm typecheck && pnpm build`
  - Hecho cuando: el comando sale con 0, las cuatro pruebas dan lo esperado y VV en `/` pasa sin errores de consola.

- [x] **T3. Encabezado.** RF-11, RF-13, RF-14, RF-15, RF-25
  - Skills: `sdd`, `ui-mi-eps`, `vercel-react-best-practices`, `web-design-guidelines`.
  - Archivos: crear `<raiz>/src/components/Encabezado.tsx`; modificar `<raiz>/src/app/layout.tsx`.
  - Pasos:
    1. `export function Encabezado(): ReactElement`, componente de servidor sin `"use client"`, con el marcado y las clases exactas del plan ("Clases de cada componente → Encabezado"). Usa `Link` de `next/link`. No agregues "Mi reclamo" ni ningún otro botón.
    2. En `layout.tsx`, `<Encabezado />` va como primer hijo de `<body>`, antes de `<main>`.
  - Pruebas (antes del cambio, la primera da `[]`):
    - DevTools en `/`: `() => [...document.querySelectorAll("header a, header button")].map(e => [e.textContent, e.getAttribute("href")])` → `[["Mi EPS en cifras","/"],["Sobre el proyecto","/sobre"]]`.
    - `() => [...document.querySelectorAll("header a")].map(e => { const r = e.getBoundingClientRect(); return r.width >= 44 && r.height >= 44; })` → `[true, true]`.
    - `() => document.body.innerText.includes("Mi reclamo")` → `false`.
  - Comando: `cd <raiz> && pnpm lint && pnpm typecheck && pnpm build`
  - Hecho cuando: el comando sale con 0, las tres pruebas dan lo esperado y VV en `/` pasa (sin scroll horizontal a 375 px).

- [x] **T4. Aviso discreto cerrable en memoria.** RF-16, RF-17, RF-18, RF-25
  - Skills: `sdd`, `ui-mi-eps`, `vercel-react-best-practices`, `web-design-guidelines`.
  - Archivos: crear `<raiz>/src/components/AvisoDiscreto.tsx`; modificar `<raiz>/src/app/layout.tsx`.
  - Pasos:
    1. La primera línea del archivo es `"use client";`. `export function AvisoDiscreto(): ReactElement | null` con `useState<boolean>(true)` y el marcado y las clases exactas del plan ("Clases de cada componente → AvisoDiscreto"). No uses `localStorage`, `sessionStorage`, cookies ni context.
    2. En `layout.tsx`, `<AvisoDiscreto />` va justo después de `<Encabezado />` y antes de `<main>`.
  - Pruebas (antes del cambio, la primera da `undefined`):
    - DevTools en `/`: `() => document.querySelector('section[aria-label="Aviso"]')?.textContent` → contiene `"¿Tienes un problema con tu EPS? Te orientamos"`.
    - `() => [...document.querySelectorAll('section[aria-label="Aviso"] button')].map(b => [b.getAttribute("aria-label"), b.getBoundingClientRect().width >= 44 && b.getBoundingClientRect().height >= 44])` → `[["Cerrar aviso", true]]`.
    - Clic en "Cerrar aviso" y luego `() => document.querySelector('section[aria-label="Aviso"]')` → `null`.
    - Con el aviso cerrado, clic en el enlace "Sobre el proyecto" (la página puede dar 404 hasta T7) y repetir la consulta anterior → `null`.
    - Recargar la página → el aviso vuelve a aparecer.
    - `() => [localStorage.length, sessionStorage.length]` → `[0, 0]`.
  - Comando: `cd <raiz> && pnpm lint && pnpm typecheck && pnpm build`
  - Hecho cuando: el comando sale con 0, las seis pruebas dan lo esperado y VV en `/` pasa sin advertencias de hidratación.

- [x] **T5. Espaciador del botón del chat.** RF-11, RF-19
  - Skills: `sdd`, `ui-mi-eps`, `vercel-react-best-practices`.
  - Archivos: crear `<raiz>/src/components/EspacioBotonChat.tsx`; modificar `<raiz>/src/app/layout.tsx`.
  - Pasos:
    1. `export function EspacioBotonChat(): ReactElement`, que devuelve exactamente `<div aria-hidden="true" data-espacio-chat="" className="h-18 shrink-0" />`.
    2. En `layout.tsx`, `<EspacioBotonChat />` es el último hijo de `<body>`, después de `<main>`.
  - Pruebas (antes del cambio, la primera lanza un error porque el elemento no existe):
    - DevTools en `/` a 375 × 812 y a 1280 × 800: `() => { scrollTo(0, document.body.scrollHeight); const e = document.querySelector("[data-espacio-chat]"); return [e.getBoundingClientRect().height, document.elementFromPoint(innerWidth - 44, innerHeight - 44)?.closest("[data-espacio-chat]") !== null]; }` → `[72, true]`.
  - Comando: `cd <raiz> && pnpm lint && pnpm typecheck && pnpm build`
  - Hecho cuando: el comando sale con 0, la prueba da `[72, true]` en los dos tamaños y VV en `/` pasa.

- [x] **T6. Página `/` provisional con muestrario de colores.** RF-20, RF-21, RNF-6, RNF-9
  - Skills: `sdd`, `ui-mi-eps`, `vercel-react-best-practices`.
  - Archivos: crear `<raiz>/src/components/MuestrarioColores.tsx`; reemplazar `<raiz>/src/app/page.tsx`; borrar todos los archivos de `<raiz>/public/` y la carpeta.
  - Pasos:
    1. `export function MuestrarioColores(): ReactElement` con el marcado y las clases exactas del plan ("Clases de cada componente → MuestrarioColores"). Recorre `IDS_COLOR` en su orden y toma el color de `COLORES_EPS[id]` (importados de `@/lib/eps-colores`). No escribas hexadecimales.
    2. `src/app/page.tsx`: `export default function Inicio(): ReactElement` con `<h1 className="text-xl font-semibold">El panorama de Medellín estará aquí pronto</h1>` y `<MuestrarioColores />`. Sin imports de `next/image` ni contenido de la plantilla.
    3. `rm -r <raiz>/public`.
  - Pruebas (antes del cambio, el `h1` no existe):
    - DevTools en `/`: `() => [document.querySelector("h1")?.textContent, [...document.querySelectorAll('ul[aria-label="Colores por EPS"] li')].map(li => li.textContent)]` → `["El panorama de Medellín estará aquí pronto", ["coosalud","nueva-eps","savia","sanitas","salud-total","sura","medellin"]]`.
    - `() => [...document.querySelectorAll('ul[aria-label="Colores por EPS"] li')].map(li => [getComputedStyle(li.children[0]).backgroundColor, getComputedStyle(li.children[1]).color])` → 7 pares. Los fondos son, en orden, `rgb(216, 90, 48)`, `rgb(55, 138, 221)`, `rgb(127, 119, 221)`, `rgb(212, 83, 126)`, `rgb(186, 117, 23)`, `rgb(29, 158, 117)` y `rgb(55, 65, 81)`. El color de texto es el mismo en los 7.
    - Volver a correr el `git grep` de T2 → 7 líneas, todas `src/lib/eps-colores.ts`.
  - Comando: `cd <raiz> && pnpm lint && pnpm typecheck && pnpm build`
  - Hecho cuando: el comando sale con 0, las tres pruebas dan lo esperado, no existe `<raiz>/public` y VV en `/` pasa.

- [x] **T7. Página `/sobre` provisional y 404 dentro del marco.** RF-11, RF-22, RF-23
  - Skills: `sdd`, `ui-mi-eps`, `vercel-react-best-practices`.
  - Archivos: crear `<raiz>/src/app/sobre/page.tsx`. No crees `not-found.tsx`.
  - Pasos:
    1. `export default function Sobre(): ReactElement` con `<h1 className="text-xl font-semibold">Sobre el proyecto</h1>` y `<p className="mt-2">Esta sección estará disponible pronto</p>`.
  - Pruebas (antes del cambio, `/sobre` responde 404):
    - DevTools en `/sobre`: `() => [document.querySelector("main h1")?.textContent, document.querySelector("main p")?.textContent]` → `["Sobre el proyecto", "Esta sección estará disponible pronto"]`.
    - DevTools en `/no-existe`: `() => [!!document.querySelector("header"), document.body.innerText.includes("404")]` → `[true, true]`. El aviso también se ve.
  - Comando: `cd <raiz> && pnpm lint && pnpm typecheck && pnpm build`
  - Hecho cuando: el comando sale con 0, las dos pruebas dan lo esperado y VV en `/sobre` y en `/no-existe` pasa. El texto en inglés de la 404 es esperado (riesgo aceptado en el plan).

- [x] **T8. Script `gen:api`.** RF-6, RF-7, RNF-7
  - Skills: `sdd`.
  - Archivos: crear `<raiz>/scripts/gen-api.mjs`; modificar `<raiz>/package.json` y `<raiz>/pnpm-lock.yaml`.
  - Pasos:
    1. `cd <raiz> && pnpm add -D openapi-typescript@^7`.
    2. En `package.json`, agrega el script `"gen:api": "node scripts/gen-api.mjs"`.
    3. `scripts/gen-api.mjs` con los imports y las constantes exactas del plan (sección 3) y el algoritmo de la sección 4, con los mensajes literales indicados (stderr con `console.error` y stdout con `console.log`). No leas archivos `.env`.
  - Pruebas (antes del paso 2, `pnpm gen:api` falla con "Missing script"):
    - `cd <raiz> && OPENAPI_PATH=/ruta/que/no/existe/openapi.json pnpm gen:api; echo "salida=$?"` → stderr contiene `gen:api: no se pudo leer openapi.json en /ruta/que/no/existe/openapi.json` y la salida termina en `salida=1`.
    - `F=$(mktemp -d)/openapi.json && printf '%s' '{"openapi":"3.1.0","info":{"title":"prueba","version":"1"},"paths":{"/x":{"get":{"responses":{"200":{"description":"ok"}}}}}}' > "$F" && cd <raiz> && OPENAPI_PATH="$F" pnpm gen:api; echo "salida=$?"` → `salida=0`. `head -1 src/lib/api-types.ts` empieza con `// Generado por pnpm gen:api desde`, `grep -c "export interface paths" src/lib/api-types.ts` da `1` y `grep -c '"/x"' src/lib/api-types.ts` da al menos `1`. El archivo trae una ruta porque con `"paths":{}` openapi-typescript 7 emite `export type paths = Record<string, never>;`.
    - `cd <raiz> && pnpm gen:api; echo "salida=$?"` (sin `OPENAPI_PATH`) → sale con 0, o sale con 1 y un mensaje que contiene `https://raw.githubusercontent.com/edarizam/CatedraTI_Mi_Eps_Api/main/openapi.json`. Los dos resultados son válidos.
    - Al terminar: `rm -f <raiz>/src/lib/api-types.ts` (lo genera y versiona la spec 002).
  - Comando: `cd <raiz> && pnpm lint && pnpm typecheck && pnpm build`
  - Hecho cuando: las tres pruebas dan lo esperado, el comando sale con 0 y `src/lib/api-types.ts` no existe al terminar.

- [x] **T10. Colores fijos del `body` frente al modo oscuro (cambio C-1). Se ejecuta antes de T9.** RF-23, RF-28, RNF-4
  - Skills: `sdd`, `ui-mi-eps`, `web-design-guidelines`.
  - Archivos: modificar solo `<raiz>/src/app/globals.css`. No crees `not-found.tsx`, no toques `next.config.ts` y no agregues dependencias.
  - Pruebas primero (en rojo antes del cambio):
    1. `pnpm dev` en segundo plano. Con el MCP chrome-devtools y sin emular esquema de color, abre `/` y evalúa `() => getComputedStyle(document.body).color`. Anota el resultado como `C`.
    2. Emula `colorScheme: dark`, abre `/no-existe` y evalúa `() => [matchMedia("(prefers-color-scheme: dark)").matches, getComputedStyle(document.body).color, getComputedStyle(document.body).backgroundColor, getComputedStyle(document.querySelector("header a")).color]`. Antes del cambio esperas `[true, "rgb(255, 255, 255)", "rgb(0, 0, 0)", …]` (en rojo). Si ya da `[true, C, "rgb(255, 255, 255)", C]`, responde `BLOQUEADO:` porque el hallazgo no se reproduce.
  - Pasos:
    1. Al final de `src/app/globals.css`, después de la regla de foco y fuera de cualquier `@layer` o `@media`, agrega una línea en blanco y exactamente: `html body { background-color: #FFFFFF; color: var(--color-gray-900); }`. No cambies nada más del archivo.
  - Pruebas (en verde después del cambio):
    - Con `colorScheme: dark`, la evaluación del paso 2 en `/`, `/sobre` y `/no-existe` → `[true, C, "rgb(255, 255, 255)", C]` en las tres. Toma una captura de `/no-existe` en modo oscuro a 375 × 812.
    - Sin emulación (modo claro), en `/` → `[false, C, "rgb(255, 255, 255)", C]`.
    - `for c in D85A30 378ADD 7F77DD D4537E BA7517 1D9E75 374151; do git grep -il --untracked "#$c" -- . ':!specs' ':!docs' ':!.claude'; done` → 7 líneas, todas `src/lib/eps-colores.ts`.
  - Comando: `cd <raiz> && pnpm lint && pnpm typecheck && pnpm build`
  - Hecho cuando: el comando sale con 0, la prueba del paso 2 pasó de rojo a `[true, C, "rgb(255, 255, 255)", C]` en las tres rutas, el modo claro no cambió y VV en `/no-existe` pasa.

- [x] **T9. Verificación final completa (después de T10).** RF-1 a RF-28, RNF-1 a RNF-9
  - Skills: `sdd`, `ui-mi-eps`, `web-design-guidelines`.
  - Archivos: ninguno. Si algo falla, no corrijas aquí: responde `BLOQUEADO:` con la prueba que falló.
  - Pasos:
    1. Clon limpio: `cd <raiz> && rm -rf node_modules .next && pnpm install --frozen-lockfile && pnpm lint && pnpm typecheck && pnpm build`.
    2. `git grep` de los 7 hexadecimales (T2).
    3. `pnpm dev` y corre con el MCP chrome-devtools todas las comprobaciones de la tabla de la sección 6 del plan, en `/`, `/sobre` y `/no-existe`, a 375 × 812 y a 1280 × 800.
    4. Teclado en `/` (recién cargada): pulsa Tab 3 veces y, tras cada una, evalúa `() => [document.activeElement.textContent?.trim() || document.activeElement.getAttribute("aria-label"), getComputedStyle(document.activeElement).outlineStyle]`. Toma una captura con el foco en "Cerrar aviso".
    5. `() => [document.documentElement.scrollWidth <= innerWidth, getComputedStyle(document.body).fontSize]` en `/` y `/sobre` a los dos tamaños.
    6. Modo oscuro: sin emulación, en `/`, anota `C` = `getComputedStyle(document.body).color`. Luego emula `colorScheme: dark` y, en `/`, `/sobre` y `/no-existe`, evalúa `() => [matchMedia("(prefers-color-scheme: dark)").matches, getComputedStyle(document.body).color, getComputedStyle(document.body).backgroundColor, getComputedStyle(document.querySelector("header a")).color]`. Toma una captura de `/no-existe` en modo oscuro.
  - Pruebas:
    - Paso 6 → `[true, C, "rgb(255, 255, 255)", C]` en las tres rutas.
    - Paso 1 → salida 0.
    - Paso 2 → 7 líneas `src/lib/eps-colores.ts`.
    - Paso 4 → `["Mi EPS en cifras","solid"]`, `["Sobre el proyecto","solid"]`, `["Cerrar aviso","solid"]`.
    - Paso 5 → `[true, "16px"]` en los 4 casos.
    - `list_console_messages` → sin errores ni advertencias de hidratación en `/` y `/sobre` (en `/no-existe` se admite solo el 404 del documento).
  - Comando: `cd <raiz> && pnpm install --frozen-lockfile && pnpm lint && pnpm typecheck && pnpm build`
  - Hecho cuando: todas las pruebas dan lo esperado y el informe incluye las capturas (o su descripción) de `/` y `/sobre` a 375 y 1280 px, la de foco y la de `/no-existe` en modo oscuro. No marques la spec como `implementada`: lo hace el orquestador.
