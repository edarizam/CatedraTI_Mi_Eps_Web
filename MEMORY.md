# MEMORY — estado del front

Lo actualiza el orquestador al cerrar cada spec. Máximo ~40 líneas: solo lo que la próxima sesión necesita saber.

## Estado actual (3 de diciembre de 2026)
- `001` y `002` ya en `main` (local; el remoto solo si Camila hace push). `003-panorama-medellin` implementada y validada (revisor: APROBADO), sin commitear en la rama `spec/003-panorama-medellin`. Camila revisa, hace los commits y fusiona a `main`: los agentes NO hacen commits ni push. Flujo acordado: una spec por vez, pausa al terminar cada una; para 003 y 004 solo `plan.md` (sin `tasks.md`) y se implementa de una vez.
- Pendiente: prototipo (aún no aprobado; 001 y 003 se basaron en `docs/diseno.md`, hex de Medellín `#374151` y fondo `#FFFFFF` provisionales). Andrés debe revisar `contrato/openapi.provisional.json` y las notas N-1 a N-4 de la spec 003 (falta cifra de reclamos en tarjetas, series alineadas, formato de `mes`/semestres). Probar a mano: insignia de dev de Next en 375 px.
- Siguiente: `004-comparacion-eps` (Camila): spec, aclaración, `plan.md`, implementación de una vez. 006 y 007 (José) dependen de la 002.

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
- Verificar en dev: `next dev` reescribe `AGENTS.md`; los agentes lo corren desde una copia temporal (scratchpad `dev-copia`), no en el repo.

## Specs cerradas
- 001-base-front (con José) — `specs/001-base-front/`
- 002-cliente-api-y-cache (José) — `specs/002-cliente-api-y-cache/`
- 003-panorama-medellin (Camila) — `specs/003-panorama-medellin/`
