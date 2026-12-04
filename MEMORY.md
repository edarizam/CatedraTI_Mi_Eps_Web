# MEMORY — estado del front

Lo actualiza el orquestador al cerrar cada spec. Máximo ~40 líneas: solo lo que la próxima sesión necesita saber.

## Estado actual (3 de diciembre de 2026)
- `001-base-front` implementada y validada (revisor: APROBADO), en la rama `spec/001-base-front`. Camila revisa y hace los commits ella misma: los agentes NO hacen commits ni push.
- Pendiente: prototipo (aún no aprobado; la 001 se basó en `docs/diseno.md`, hex de Medellín `#374151` y fondo `#FFFFFF` son provisionales) y verlo en su Mac (404 en modo oscuro, 375 px reales).
- Siguiente: `002-cliente-api-y-cache` (José). Después 003, 006 y 007.

## Decisiones vigentes
- Rutas: `/`, `/eps/[epsId]`, `/sobre`. Chat flotante en todas.
- Sin EPS seleccionadas se muestra Medellín (de caché, sin llamar al back).
- Clave de caché: `mieps:medellin`, invalidada cuando cambia `data.datosHasta` de `/salud` (texto exacto; decisión D-2 de la spec 002).
- El back aún no está desplegado: usar respuestas de ejemplo de `docs/proyecto/arquitectura.md` hasta que exista la URL de Render.

- Stack real (001): Next 16.5.0, React 19, Tailwind 4.3.3 (`@tailwindcss/turbopack`, sin `postcss.config.mjs`), ESLint 10, `openapi-typescript` (dev). No usar `--webpack`. `next dev` reescribe `AGENTS.md`.
- Colores EPS: fuente única `src/lib/eps-colores.ts`; marco con `html body` sin capas en `globals.css` (la 404 de Next en modo oscuro lo exige). 404 por defecto de Next, en inglés (decisión H-5).
- "Mi reclamo" y botón del chat ocultos hasta la 006; aviso cerrable solo en memoria hasta la 007.
- `gen:api` sale con 1 mientras el back no publique `openapi.json` en `main` (aceptado).

## Specs cerradas
- 001-base-front (con José) — `specs/001-base-front/`
