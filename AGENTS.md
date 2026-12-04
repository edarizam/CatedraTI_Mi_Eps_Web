# AGENTS.md — CatedraTI_Mi_Eps_Web (front)

Front de "Mi EPS en cifras": panorama de reclamos a EPS en Medellín, comparación, ficha por EPS y chatbot. Lee también `docs/constitution.md` (manda sobre todo), `BRIEF.md` y `docs/diseno.md`.

## Stack
Next.js (App Router), TypeScript estricto, Tailwind CSS. Dependencias con **pnpm** (nunca npm ni yarn). Despliegue en Vercel. Back en [CatedraTI_Mi_Eps_Api](https://github.com/edarizam/CatedraTI_Mi_Eps_Api).

## Comandos
- Instalar: `pnpm install`
- Correr: `pnpm dev` (http://localhost:3000)
- Revisar: `pnpm lint && pnpm typecheck`
- Construir: `pnpm build`
- Tipos del contrato: `pnpm gen:api` (regenera `src/lib/api-types.ts` desde `openapi.json` del back)

## Verificación antes de dar una tarea por hecha
1. `pnpm lint && pnpm typecheck && pnpm build` sin errores.
2. Si la tarea cambia algo visible: abrir la página con el MCP **chrome-devtools** a 375 px y a 1280 px, tomar captura, revisar consola sin errores y que no haya scroll horizontal.
3. Si toca datos: probar con el back apagado (debe verse Medellín desde caché o respaldo).

## Reglas
- El front **no calcula**: no filtra, no suma, no formatea cifras. Muestra los textos que manda el back (`"440,9"`, `"+48,1 %"`).
- Solo `src/lib/api-client.ts` hace `fetch`. Los componentes usan sus funciones y los tipos de `src/lib/api-types.ts` (generado, no se edita a mano).
- `localStorage` siempre dentro de `try/catch` (`src/lib/cache-medellin.ts`).
- Componentes pequeños con una responsabilidad; lógica de datos en hooks (`src/hooks/`), no en la vista.
- Colores fijos por EPS y estados (cargando, vacío, error, sin conexión) en la skill `ui-mi-eps`.
- Accesible: contraste AA, foco visible, botones con texto o `aria-label`, objetivos táctiles ≥ 44 px.
- Nunca leas, imprimas ni subas `.env*`. Solo `NEXT_PUBLIC_API_URL` en el cliente; ninguna clave de IA en el front.
- No agregues dependencias que el plan no nombre.
- Nombres de negocio en español sin tildes (`epsSeleccionadas`, `PanelPanorama`).

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
