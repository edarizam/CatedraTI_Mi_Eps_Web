# Tareas 008 — Despliegue en Vercel

Skills: `sdd` en todas; `ui-mi-eps` también en T5. Ninguna tarea modifica `src/`. Orden obligatorio: T1 → T6.

- [ ] **T1. (agente) Reproducir en local el build de Vercel sobre `main`.** RF-1, RNF-2
  - Archivos: ninguno (solo lectura).
  - Pasos:
    1. `git switch main && git fetch origin && git status -sb`. Si la primera línea no es `## main...origin/main` sin `[ahead`/`[behind`, informar la línea y parar.
    2. Correr el comando de abajo en la raíz del repo. No correr `pnpm dev`.
  - Comando: `pnpm install --frozen-lockfile && pnpm lint && pnpm typecheck && pnpm test && pnpm build`
  - Hecho cuando: el comando termina con código 0 y la tabla de rutas de `next build` lista `/`, `/eps/[epsId]`, `/sobre` y `/_not-found`. Informar la versión que imprime `pnpm --version`.

- [ ] **T2. (manual, José) Acceso al repositorio y `.env.example`.** RNF-3
  - Archivos: `.env.example` (crear).
  - Pasos:
    1. En vercel.com → Add New → Project → Import Git Repository, comprobar que aparece `edarizam/CatedraTI_Mi_Eps_Web`. Si no aparece: pedir a `edarizam` que, en GitHub → Settings → Applications → Vercel → Configure, dé acceso a ese repositorio (o que invite a José al equipo de Vercel). No seguir hasta verlo listado.
    2. Crear `.env.example` en la raíz con exactamente esta línea: `NEXT_PUBLIC_API_URL=https://catedrati-mi-eps-api.onrender.com/api/v1`
    3. `git add .env.example && git commit -m "chore: add .env.example with NEXT_PUBLIC_API_URL" && git push origin main`
  - Comando: `git ls-files | rg '^\.env'`
  - Hecho cuando: el repo aparece en la lista de importación de Vercel y el comando imprime solo `.env.example`.

- [ ] **T3. (manual, José) Crear el proyecto en Vercel.** RF-1, RF-9
  - Archivos: `specs/008-despliegue-vercel/spec.md` (línea "URL pública").
  - Pasos:
    1. Importar `edarizam/CatedraTI_Mi_Eps_Web`. Project Name `mi-eps-en-cifras`; Framework Preset Next.js; Root Directory `./`; Build, Install y Output sin tocar.
    2. Environment Variables: `NEXT_PUBLIC_API_URL` = `https://catedrati-mi-eps-api.onrender.com/api/v1`, solo entorno **Production**. Ninguna otra.
    3. Deploy. En el log del build comprobar: `pnpm install` con pnpm 10.x y `next build` sin errores.
    4. Si el log muestra pnpm 9.x o falla `pnpm install`: agregar `ENABLE_EXPERIMENTAL_COREPACK` = `1` (Production) y Deployments → último → Redeploy.
    5. Settings → Git: Production Branch = `main`.
    6. Copiar el dominio de producción (Settings → Domains, termina en `.vercel.app`) y escribirlo en `spec.md` en lugar de `_pendiente (se escribe en T3)_`.
  - Comando: `curl -s -o /dev/null -w "%{http_code}\n" https://<dominio>/sobre`
  - Hecho cuando: el despliegue está en Ready, el comando imprime `200` y la URL está en la spec.

- [ ] **T4. (manual, José con Andrés) Configurar `CORS_ORIGIN` en Render.** RF-8
  - Archivos: ninguno.
  - Pasos:
    1. Enviar a Andrés: "La URL del front es `https://<dominio>`. Ponla tal cual en `CORS_ORIGIN` de Render (con https y sin / al final) y redespliega."
    2. Esperar su confirmación de que Render terminó de redesplegar.
  - Comando: `curl -s -D - -o /dev/null -H "Origin: https://<dominio>" https://catedrati-mi-eps-api.onrender.com/api/v1/salud | rg -i access-control-allow-origin`
  - Hecho cuando: imprime `access-control-allow-origin: https://<dominio>` (la primera llamada puede tardar ~1 min si Render dormía).

- [ ] **T5. (agente) Verificar la URL pública con Chrome DevTools.** RF-2, RF-3, RF-4, RF-6, RF-7, RF-8, RNF-1
  - Archivos: ninguno. Tomar la URL de la línea "URL pública" de `spec.md`.
  - Pasos (MCP `chrome-devtools`; repetir 1 a 4 con `resize_page` a 500×900 y a 1280×800):
    1. `navigate_page` a `<url>/`. `wait_for` "Conectando con los datos" o el título del panorama; luego `take_screenshot`.
    2. `evaluate_script`: `() => document.documentElement.scrollWidth <= window.innerWidth` → debe ser `true`.
    3. `list_network_requests`: toda petición `fetch` va a `https://catedrati-mi-eps-api.onrender.com/api/v1/`; ninguna a `localhost`. `/salud` termina en 200.
    4. `list_console_messages`: sin errores (en especial ninguno con "CORS").
    5. Repetir 1 a 4 en `<url>/eps/savia` y `<url>/sobre`.
    6. `navigate_page` a `<url>/no-existe` y a `<url>/eps/no-existe`: el documento responde 404 en `list_network_requests`; la segunda muestra "no encontrada".
    7. En `/`, hacer clic en "Abrir el chat": la caja "Escribe tu pregunta" está habilitada y no aparece "Podrás preguntar cuando conectemos con los datos." (si aparece "Reintentar" tras 90 s, pulsarlo y volver a comprobar).
    8. `evaluate_script`: `() => { localStorage.clear(); return localStorage.length }` → `0`; recargar `/`; repetir 1, 3, 4 y 7.
  - Comando: ninguno (solo MCP; no se modifica el repo).
  - Hecho cuando: todos los pasos dan lo esperado; informar capturas, peticiones a Render y consola por ruta y ancho. Si falla algo de CORS, parar e informar (vuelve a T4).

- [ ] **T6. (manual, José) Celular real, back dormido, sin `localStorage` y variables.** RF-1, RF-5, RF-6, RF-7, RF-9, RNF-1
  - Archivos: `docs/proyecto/entrega.md` (marcar una casilla).
  - Pasos:
    1. No abrir la app ni el back durante 15 min o más (Render free se duerme).
    2. En el celular, abrir la URL pública: Medellín visible de inmediato y aviso "Conectando con los datos" con contador. Esperar: el chat se habilita al responder `/salud`; si pasan 90 s, aparece "Reintentar" y al pulsarlo se habilita.
    3. En ventana privada del celular: abrir `/`, `/eps/savia` y `/sobre`; todo se ve, sin scroll horizontal, y el chat se habilita.
    4. Vercel → Settings → Environment Variables: solo `NEXT_PUBLIC_API_URL` (y `ENABLE_EXPERIMENTAL_COREPACK` si se usó en T3).
    5. Hacer un push cualquiera a `main` (p. ej. el commit de la URL de T3) y ver en Deployments un despliegue nuevo en Ready.
  - Comando: ninguno.
  - Hecho cuando: los cinco pasos se cumplen; marcar en `docs/proyecto/entrega.md` "La URL pública de Vercel funciona en celular y en escritorio".
