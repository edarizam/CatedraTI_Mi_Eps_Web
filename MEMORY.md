# MEMORY — estado del front

Lo actualiza el orquestador al cerrar cada spec. Máximo ~40 líneas: solo lo que la próxima sesión necesita saber.

## Estado actual (4 de diciembre de 2026)
- `001` a `007` en `main`. Rama `cambio/007-contenido-real` (12 commits, sin fusionar): texto real de Andrés en `/sobre` (cambio a la 007) y cambio de la 002 al contrato real de Render (T10–T19, 327 pruebas, build OK, verificado con back real y apagado; 375 px se probó a 500 px porque `resize_page` no baja de ahí).
- José prefiere el camino mínimo: pocos subagentes, un implementador para todas las tareas, sin revisor salvo que lo pida. Los commits los puede hacer el agente en la rama.
- 009-rediseno implementada en `cambio/009-rediseno` (10 commits, 352 pruebas, build OK): hero tinta `#0F1B2D`, acento ámbar `#F2B84B`, píldoras de EPS (sin barra lateral ni panel inferior), Public Sans, `src/app/icon.svg`. Maqueta: https://claude.ai/artifact/SGsrpWLQ7o4LTEhySFaQnE. El stash "009-rediseno-editorial v2" quedó obsoleto (se puede borrar). Sin probar: teclado/foco y rutas a 1280 px salvo `/?eps=savia,sura`.
- Pendiente: alinear textos de las specs 003, 004, 005 y 007 con el contrato real (nombran `mes`, `tasa`, `niveles`, "Cifras de ejemplo"); códigos visibles "2026-S1" y "datos hasta 2026-06" quedan para la 003. Prototipo aún no aprobado.
- Siguiente: fusionar la rama y hacer 008-despliegue-vercel. Back en `https://catedrati-mi-eps-api.onrender.com` (`NEXT_PUBLIC_API_URL` = `.../api/v1`); avisar a Andrés la URL de Vercel para `CORS_ORIGIN`.
- Pendiente de la 006 (probar a mano): chat con el panel inferior de la 004 y un back que sirva `/panorama/medellin` completo, sin `NEXT_PUBLIC_API_URL`, `sin-conexion` con "Reintentar" en vivo, respuesta >1.000 caracteres, tiempo agotado de 25 s, clic en el fondo para cerrar, `hover`, y celular real. Observaciones menores: `PREGUNTA_AVISO` y `PREGUNTA_MI_RECLAMO` duplicadas; `.substring` en lugar de `.slice`.
- Pendiente de la 004: precisar con `/sdd-change` la frase del caso límite "copia cambia en modo comparación" (dice "se descarta" el semestre y a la vez "sin nueva petición") y RF-41 frente a D-P6. Probar a mano en celular real: panel inferior y enlace "Mi EPS en cifras" desde `/?eps=savia`.
- Pendiente de la 005: probar en celular real `/eps/savia` en modo oscuro, teclado en ficha y "no encontrada", botón "Reintentar" con el back en 500. Registrar en spec/plan la desviación `instant = false` (plan 3.6) y el `aria-label` del enlace del ranking (plan 3.9). Hallazgo bajo: `useFicha` puede mostrar un instante la ficha vieja al reconectar la misma EPS. Si se quieren indicadores clave en la ficha (D-5 los dejó fuera): `/sdd-change` con `TarjetaIndicador`.

## Decisiones vigentes
- Rutas: `/`, `/eps/[epsId]`, `/sobre`. Chat flotante en todas.
- Sin EPS seleccionadas se muestra Medellín (de caché, sin llamar al back).
- Clave de caché: `mieps:medellin`, invalidada cuando cambia `meta.datosHasta` de `/salud` (texto exacto; D-9 de la spec 002).
- Contrato real versionado en `contrato/openapi.json` (descargado de Render); `gen:api` genera desde ahí. Respaldo real: `contrato/respaldo_panorama_medellin.json` → `src/lib/respaldo/medellin.ts`. Ya no hay "ejemplo": respaldo, caché y back se ven igual (D-6).

- Stack real (001): Next 16.5.0, React 19, Tailwind 4.3.3 (`@tailwindcss/turbopack`, sin `postcss.config.mjs`), ESLint 10, `openapi-typescript` (dev). No usar `--webpack`. `next dev` reescribe `AGENTS.md`.
- Colores EPS: fuente única `src/lib/eps-colores.ts`; marco con `html body` sin capas en `globals.css` (la 404 de Next en modo oscuro lo exige). 404 por defecto de Next, en inglés (decisión H-5).
- Chat (006): `<Chat />` en el layout (`src/components/chat/`), ventana `<dialog>` modal (pantalla completa bajo 640 px, panel de 384 px desde `sm`), conversación en almacén de módulo `src/lib/chat-almacen.ts` (se pierde al recargar; muestra todo, envía los 12 últimos), textos y etiquetas fijas en `src/lib/chat-vista.ts`, hook `useChat`. Se habilita solo con el back `listo`; sin `localStorage`. "Mi reclamo" (encabezado) y "Te orientamos" (aviso) abren el chat con "¿Cómo reclamo a mi EPS?". `/sobre` y la 404 ahora también piden `GET /salud`. El aviso cerrable sigue solo en memoria hasta la 007. Dev server con `localhost`, no `127.0.0.1` (no hidrata).
- Cliente (002): solo `src/lib/api-client.ts` hace `fetch`; nunca lanza, devuelve `ResultadoApi<T>` (errores `tiempo-agotado`, `sin-red`, `problema`, `respuesta-invalida`, `peticion-invalida`, `sin-configuracion`, `cancelada`). 10 s GET, 25 s chat, ventana de 90 s para `/salud`. Respaldo en `src/lib/respaldo/medellin.ts` (datos reales, `datosHasta: "2026-06"`).
- Estado del back: almacén `src/lib/estado-back.ts` + hook `useEstadoBack()` → `{ estado, contador, reintentar, copiaMedellin }`; sin Provider.
- Pruebas: Vitest 3.2.4 + jsdom 26.1.0 (`pnpm test`, 117 pruebas). `vitest.preparar-jsdom.ts` repone el `localStorage` de jsdom frente al experimental de Node 25; no usar `NODE_OPTIONS`.
- Panorama (003): `/` dibuja `<PanelPanorama />` (único `use client`), componentes en `src/components/panorama/`, hooks `usePanorama`, `useCopiaLeida`, `useAnuncioEstado`. Único cálculo del front: `src/lib/geometria-dibujo.ts` (solo para dibujar); textos fijos en `src/lib/panorama-vista.ts`. Cifra nula siempre "menos de 5 reclamos". `color-scheme: light` fijo. Sin librería de gráficos (HTML y SVG propios).
- Comparación (004): la selección vive en `?eps=` (almacén propio sobre `history`, sin `useSearchParams`, `/` sigue estática). `src/lib/url-navegador.ts` envuelve una sola vez `history.pushState/replaceState` y avisa en microtarea porque Next no emite eventos al navegar (hay que mantener ese parche). Lista de EPS fija en `src/lib/catalogo-eps.ts`; lectura y limpieza de `?eps=` en `src/lib/seleccion-url.ts`. `usePanorama` tiene una sola petición viva (un `AbortController`) para Medellín y comparación; `reintentarSemestre` pasó a `reintentarPeticion`. Barra lateral desde 1024 px (`lg`, provisional hasta aprobar el prototipo); panel inferior con `<dialog>` nativo.
- Ficha (005): `/eps/[epsId]` con `page.tsx` de servidor (`generateStaticParams` de las seis EPS de `catalogo-eps.ts`, `notFound()`, `not-found.tsx` propio en español) y `PanelFicha` cliente; hook `useFicha` (fases `esperando|sin-conexion|cargando|error|lista`, sin caché ni semestre); adaptadores puros en `src/lib/ficha-vista.ts`. `export const instant = false` en `page.tsx` silencia el error de dev de Next sobre `params` (con `cacheComponents`). Nombres del ranking son enlaces a la ficha; "Comparar con otras" → `/?eps=<id>` (reemplaza la selección).
- Verificar en dev: `next dev` reescribe `AGENTS.md`; los agentes lo corren desde una copia temporal (scratchpad `dev-copia`), no en el repo.

## Specs cerradas
- 001-base-front (con José) — `specs/001-base-front/`
- 002-cliente-api-y-cache (José) — `specs/002-cliente-api-y-cache/`
- 003-panorama-medellin (Camila) — `specs/003-panorama-medellin/`
- 004-comparacion-eps (Jose, tarea de Camila) — `specs/004-comparacion-eps/`
- 005-ficha-eps (Jose, tarea de Camila) — `specs/005-ficha-eps/`
- 006-chat (José, lanza Camila) — `specs/006-chat/`
- 007-sobre-y-aviso (José) — `specs/007-sobre-y-aviso/`
