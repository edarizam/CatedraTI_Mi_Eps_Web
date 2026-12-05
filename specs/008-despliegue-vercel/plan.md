# Plan 008 — Despliegue en Vercel

## 1. Resumen
Se importa el repositorio en Vercel desde el panel (integración Git, producción = `main`) con una sola variable, `NEXT_PUBLIC_API_URL`. Andrés pone la URL pública en `CORS_ORIGIN` de Render. Se verifica con Chrome DevTools (500 px y 1280 px) y en un celular real, con back dormido y sin `localStorage`.

Skills: `sdd` en todas las tareas; `ui-mi-eps` en T5 (estados conectando, sin conexión y 404). Ninguna tarea toca código de `src/`.

## 2. Archivos
| Archivo | Acción | Responsabilidad | RF |
| --- | --- | --- | --- |
| `.env.example` | Crear (manual, José) | Documentar la única variable del front | RNF-3 |
| `specs/008-despliegue-vercel/spec.md` | Modificar | Escribir la URL pública | Criterios |

No se crea `vercel.json`: Vercel detecta Next.js y pnpm (`pnpm-lock.yaml` y `packageManager`), y los valores por defecto (raíz `./`, `pnpm install`, `pnpm build` → `next build`, salida `.next`) ya son los correctos.

## 3. Configuración en Vercel (no hay interfaces de código)
| Campo | Valor |
| --- | --- |
| Repositorio | `edarizam/CatedraTI_Mi_Eps_Web` |
| Nombre del proyecto | `mi-eps-en-cifras` (si está tomado, el que Vercel proponga) |
| Framework Preset | Next.js |
| Root Directory | `./` |
| Build / Install / Output | Por defecto, sin sobrescribir |
| Production Branch | `main` |
| Variable | `NEXT_PUBLIC_API_URL` = `https://catedrati-mi-eps-api.onrender.com/api/v1`, entorno **Production** |

Valor de `CORS_ORIGIN` para Andrés: el alias de producción exacto, con `https://` y sin `/` final (p. ej. `https://mi-eps-en-cifras.vercel.app`).

## 4. Algoritmo
No aplica.

## 5. Decisiones
- **D-1. Integración Git del panel** (descartada la CLI): cada push a `main` publica solo (RF-1) y no hay token en ninguna máquina.
- **D-2. Variable solo en Production** (descartado Production + Preview): las previews tienen otro origen y el back las rechaza por CORS; sin la variable quedan en "sin conexión" sin despertar Render ni llenar la consola de errores.
- **D-3. Sin `vercel.json`** (descartado fijar comandos): los valores por defecto coinciden con `package.json`; un archivo más es algo que mantener.
- **D-4. Versión de pnpm:** se confía en la detección por lockfile. Solo si el log del build muestra pnpm distinto de 10.x o falla `pnpm install`, se agrega `ENABLE_EXPERIMENTAL_COREPACK=1` (Production) para que use `pnpm@10.25.0` de `packageManager`.

## 6. Pruebas
| RF | Caso | Esperado | Dónde |
| --- | --- | --- | --- |
| RF-1 | Push a `main` | Despliegue nuevo en estado Ready en Deployments | T3 |
| RF-2 | Abrir `/`, `/eps/savia`, `/sobre` | 200 y contenido visible | T5 |
| RF-3 | Abrir `/no-existe` y `/eps/no-existe` | 404; la segunda con "no encontrada" en español | T5 |
| RF-4 | Panel de red | Todas las peticiones a `catedrati-mi-eps-api.onrender.com/api/v1`; ninguna a `localhost` | T5 |
| RF-5 | Back dormido (≥ 15 min sin uso) | Medellín visible al instante, "conectando" con contador | T6 |
| RF-6 | Esperar a que `/salud` responda | Chat habilitado; si pasan 90 s, "Reintentar" lo habilita | T5, T6 |
| RF-7 | `localStorage.clear()` y recarga; ventana privada en celular | Medellín visible, chat se habilita, sin errores | T5, T6 |
| RF-8 | Consola tras configurar `CORS_ORIGIN` | Sin "blocked by CORS policy" | T4, T5 |
| RF-9 | Settings → Environment Variables | Solo `NEXT_PUBLIC_API_URL` (y `ENABLE_EXPERIMENTAL_COREPACK` si D-4) | T6 |

Chrome DevTools (T5): a 500 px y 1280 px, captura, consola y red de cada ruta; sin scroll horizontal (`document.documentElement.scrollWidth <= window.innerWidth`).

## 7. Riesgos
- **José sin permisos sobre el repositorio:** Vercel no lista el repo al importar. Se resuelve en T2 pidiendo a `edarizam` que autorice la app de Vercel o invite a José.
- **CORS sin configurar o con `/` final:** la consola muestra "blocked by CORS policy" y la app queda en "sin conexión". Se comprueba con `curl` en T4.
- **Render despierta en más de 90 s:** se ve "sin conexión"; es el comportamiento esperado (caso límite), no un fallo.
- **Build distinto al local** (versión de Node o pnpm): se nota en el log del build; T1 lo reproduce antes con `--frozen-lockfile` y D-4 cubre pnpm.
