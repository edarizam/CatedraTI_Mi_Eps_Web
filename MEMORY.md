# MEMORY — estado del front

Lo actualiza el orquestador al cerrar cada spec. Máximo ~40 líneas: solo lo que la próxima sesión necesita saber.

## Estado actual (3 de diciembre de 2026)
- `001-base-front` ya en `main`. `002-cliente-api-y-cache` implementada y validada (revisor: APROBADO), sin commitear en la rama `spec/002-cliente-api-y-cache`. Camila revisa, hace los commits y fusiona a `main`: los agentes NO hacen commits ni push. Flujo acordado: una spec por vez, pausa al terminar cada una.
- Pendiente: prototipo (aún no aprobado; 001 se basó en `docs/diseno.md`, hex de Medellín `#374151` y fondo `#FFFFFF` provisionales). Andrés debe revisar `contrato/openapi.provisional.json`.
- Siguiente: `003-panorama-medellin` (Camila): spec, aclaración y `plan.md` sin `tasks.md`, implementado de una vez. Luego 004. 006 y 007 (José) dependen de la 002.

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
- Pruebas: Vitest 3.2.4 + jsdom 26.1.0 (`pnpm test`, 53 pruebas). `vitest.preparar-jsdom.ts` repone el `localStorage` de jsdom frente al experimental de Node 25; no usar `NODE_OPTIONS`.

## Specs cerradas
- 001-base-front (con José) — `specs/001-base-front/`
- 002-cliente-api-y-cache (José) — `specs/002-cliente-api-y-cache/`
