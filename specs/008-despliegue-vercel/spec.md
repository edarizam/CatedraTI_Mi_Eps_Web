# Spec 008 — Despliegue en Vercel
Estado: aprobada
Responsable: José · Repositorio: CatedraTI_Mi_Eps_Web · Depende de: 003-panorama-medellin, 006-chat

URL pública: _pendiente (se escribe en T3)_

## Contexto y objetivo
La entrega pide una URL pública que funcione en celular y escritorio, con el back apagado y sin `localStorage` (`docs/proyecto/entrega.md`). Hoy el front solo corre en local. Esta spec publica `main` en Vercel apuntando al back de Render y verifica el comportamiento en producción. No cambia el comportamiento de la app.

Datos fijos:
- Repositorio: `edarizam/CatedraTI_Mi_Eps_Web`, rama de producción `main`, integración Git del panel de Vercel (sin CLI).
- `NEXT_PUBLIC_API_URL` = `https://catedrati-mi-eps-api.onrender.com/api/v1`. Se incrusta en el build: cambiarla exige redesplegar.
- Dominio: el `*.vercel.app` que asigne Vercel.
- Instalación con pnpm (`"packageManager": "pnpm@10.25.0"` y `pnpm-lock.yaml`); build `next build` con Turbopack.

## Historias de usuario
- HU-1. Como persona afiliada, quiero abrir la herramienta desde un enlace público en mi celular.
- HU-2. Como equipo, queremos que cada cambio en `main` quede publicado sin pasos manuales.

## Requisitos funcionales (EARS)
- RF-1: CUANDO se hace push a `main`, EL SISTEMA (Vercel) construye y publica esa versión en la URL pública.
- RF-2: EL SISTEMA responde 200 en la URL pública para `/`, `/eps/savia` y `/sobre`, y muestra su contenido.
- RF-3: CUANDO se pide una ruta inexistente (`/no-existe`), EL SISTEMA responde 404 y muestra la página 404. `/eps/no-existe` muestra la página "no encontrada" en español de la 005.
- RF-4: EL SISTEMA envía todas las peticiones a `https://catedrati-mi-eps-api.onrender.com/api/v1/...`; ninguna va a `localhost` ni a otro origen.
- RF-5: MIENTRAS el back de Render está dormido o no responde, EL SISTEMA muestra el panorama de Medellín desde la caché `mieps:medellin` o, en la primera visita, desde el respaldo, con el aviso "conectando" y su contador.
- RF-6: CUANDO `/salud` responde dentro de la ventana de 90 s, EL SISTEMA habilita el chat y las comparaciones (RF-36 de la 002).
- RF-7: SI `localStorage` no está disponible (navegación privada o bloqueado), ENTONCES EL SISTEMA funciona igual: muestra el panorama de Medellín, habilita el chat cuando `/salud` responde y no hay errores en consola.
- RF-8: CUANDO `CORS_ORIGIN` del back vale la URL pública, EL SISTEMA no muestra errores de CORS en la consola en `/`, `/eps/savia` y `/sobre`.
- RF-9: EL SISTEMA no tiene en Vercel ninguna variable secreta: la única variable de la app es `NEXT_PUBLIC_API_URL` (se admite `ENABLE_EXPERIMENTAL_COREPACK=1`, que no es secreta, solo si el build la necesita).

## Requisitos no funcionales
- RNF-1: Sin errores en consola y sin scroll horizontal a 500 px (límite de `resize_page`) y a 1280 px, y en un celular real.
- RNF-2: Sin dependencias nuevas, sin `vercel.json` y sin cambios en el código de la app.
- RNF-3: El repositorio tiene `.env.example` con `NEXT_PUBLIC_API_URL` y sin valores secretos (lista de entrega).

## Casos límite
- **Render tarda más de 90 s en despertar:** el estado pasa a `sin-conexion` con "Reintentar"; al reintentar con el back ya despierto, se habilita el chat (RF-38 a RF-40 de la 002). Medellín sigue visible.
- **URL de despliegue distinta del alias de producción** (`<proyecto>-<hash>.vercel.app` o `<proyecto>-git-main-...`): tiene otro origen, el back la rechaza por CORS y la app queda en `sin-conexion`. Solo cuenta el alias de producción.
- **Cambiar `NEXT_PUBLIC_API_URL`:** no tiene efecto hasta redesplegar.
- **Sin acceso de José al repositorio en Vercel:** el dueño (`edarizam`) autoriza la app de Vercel en GitHub o invita a José; sin eso no hay despliegue.

## Fuera de alcance
Dominio propio; analítica; CORS para despliegues de vista previa (las ramas distintas de `main` generan previews con otro origen que el back rechaza; no llevan `NEXT_PUBLIC_API_URL`); configurar Render (lo hace Andrés); README y video de la entrega.

## Criterios de finalización
- RF-1 a RF-9 verificados en la URL pública (T5 con Chrome DevTools y T6 en celular real).
- URL pública escrita arriba en esta spec y enviada a Andrés.

## Dudas abiertas
Ninguna.
