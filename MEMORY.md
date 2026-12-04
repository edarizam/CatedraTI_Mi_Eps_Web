# MEMORY — estado del front

Lo actualiza el orquestador al cerrar cada spec. Máximo ~40 líneas: solo lo que la próxima sesión necesita saber.

## Estado actual (3 de diciembre de 2026)
- `001`, `002` y `003` ya en `main`. `004-comparacion-eps` implementada y validada (revisor: APROBADO, 210 pruebas) con Jose, sin commitear en la rama `spec/004-comparacion-eps`. Jose o Camila revisan, hacen los commits y fusionan a `main`: los agentes NO hacen commits ni push. Flujo acordado: una spec por vez, pausa al terminar cada una; para 003 y 004 solo `plan.md` (sin `tasks.md`) y se implementa de una vez.
- Pendiente: prototipo (aún no aprobado; 001 y 003 se basaron en `docs/diseno.md`, hex de Medellín `#374151` y fondo `#FFFFFF` provisionales). Andrés debe revisar `contrato/openapi.provisional.json` y las notas N-1 a N-4 de la spec 003 (falta cifra de reclamos en tarjetas, series alineadas, formato de `mes`/semestres). Probar a mano: insignia de dev de Next en 375 px.
- Siguiente: `005-ficha-eps` (Camila, depende de 003). 006 y 007 (José) dependen de la 002 y ya están desbloqueadas.
- Pendiente de la 004: precisar con `/sdd-change` la frase del caso límite "copia cambia en modo comparación" (dice "se descarta" el semestre y a la vez "sin nueva petición") y RF-41 frente a D-P6. Probar a mano en celular real: panel inferior y enlace "Mi EPS en cifras" desde `/?eps=savia`.

## Decisiones vigentes
- Rutas: `/`, `/eps/[epsId]`, `/sobre`. Chat flotante en todas.
- Sin EPS seleccionadas se muestra Medellín (de caché, sin llamar al back).
- Clave de caché: `mieps:medellin`, invalidada cuando cambia `data.datosHasta` de `/salud` (texto exacto; decisión D-2 de la spec 002).
- El back aún no está desplegado: usar respuestas de ejemplo de `docs/proyecto/arquitectura.md` hasta que exista la URL de Render.

- Stack real (001): Next 16.5.0, React 19, Tailwind 4.3.3 (`@tailwindcss/turbopack`, sin `postcss.config.mjs`), ESLint 10, `openapi-typescript` (dev). No usar `--webpack`. `next dev` reescribe `AGENTS.md`.
- Colores EPS: fuente única `src/lib/eps-colores.ts`; marco con `html body` sin capas en `globals.css` (la 404 de Next en modo oscuro lo exige). 404 por defecto de Next, en inglés (decisión H-5).
- "Mi reclamo" y botón del chat ocultos hasta la 006; aviso cerrable solo en memoria hasta la 007.
- `gen:api` sale con 1 mientras el back no publique `openapi.json` en `main` (aceptado). Mientras tanto: `OPENAPI_PATH=contrato/openapi.provisional.json pnpm gen:api`; al publicarse, regenerar desde `main` y borrar el provisional.
- Cliente (002): solo `src/lib/api-client.ts` hace `fetch`; nunca lanza, devuelve `ResultadoApi<T>` (errores `tiempo-agotado`, `sin-red`, `problema`, `respuesta-invalida`, `peticion-invalida`, `sin-configuracion`, `cancelada`). 10 s GET, 25 s chat, ventana de 90 s para `/salud`. Respaldo en `src/lib/respaldo/medellin.ts` (TS tipado, `datosHasta: "ejemplo"`): cambiar por datos reales antes de publicar.
- Estado del back: almacén `src/lib/estado-back.ts` + hook `useEstadoBack()` → `{ estado, contador, reintentar, copiaMedellin }`; sin Provider.
- Pruebas: Vitest 3.2.4 + jsdom 26.1.0 (`pnpm test`, 117 pruebas). `vitest.preparar-jsdom.ts` repone el `localStorage` de jsdom frente al experimental de Node 25; no usar `NODE_OPTIONS`.
- Panorama (003): `/` dibuja `<PanelPanorama />` (único `use client`), componentes en `src/components/panorama/`, hooks `usePanorama`, `useCopiaLeida`, `useAnuncioEstado`. Único cálculo del front: `src/lib/geometria-dibujo.ts` (solo para dibujar); textos fijos en `src/lib/panorama-vista.ts`. Cifra nula siempre "menos de 5 reclamos". Aviso "Cifras de ejemplo" mientras `datosHasta` sea "ejemplo". `color-scheme: light` fijo. Sin librería de gráficos (HTML y SVG propios).
- Comparación (004): la selección vive en `?eps=` (almacén propio sobre `history`, sin `useSearchParams`, `/` sigue estática). `src/lib/url-navegador.ts` envuelve una sola vez `history.pushState/replaceState` y avisa en microtarea porque Next no emite eventos al navegar (hay que mantener ese parche). Lista de EPS fija en `src/lib/catalogo-eps.ts`; lectura y limpieza de `?eps=` en `src/lib/seleccion-url.ts`. `usePanorama` tiene una sola petición viva (un `AbortController`) para Medellín y comparación; `reintentarSemestre` pasó a `reintentarPeticion`. Barra lateral desde 1024 px (`lg`, provisional hasta aprobar el prototipo); panel inferior con `<dialog>` nativo.
- Verificar en dev: `next dev` reescribe `AGENTS.md`; los agentes lo corren desde una copia temporal (scratchpad `dev-copia`), no en el repo.

## Specs cerradas
- 001-base-front (con José) — `specs/001-base-front/`
- 002-cliente-api-y-cache (José) — `specs/002-cliente-api-y-cache/`
- 003-panorama-medellin (Camila) — `specs/003-panorama-medellin/`
- 004-comparacion-eps (Jose, tarea de Camila) — `specs/004-comparacion-eps/`
