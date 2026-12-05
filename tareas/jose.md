# José — cliente de API, caché, chat y despliegue

## Antes de las specs (con Camila)

- [ ] Prototipo con Camila (ver `camila.md`).

## Specs

- [x] **001-base-front** (con Camila) · Ver `camila.md`.

- [x] **002-cliente-api-y-cache** · Depende de: 001
  `pnpm gen:api` genera `src/lib/api-types.ts` desde el `openapi.json` del back. `src/lib/api-client.ts` con funciones tipadas (`obtenerSalud`, `obtenerPanoramaMedellin`, `compararEps`, `obtenerFicha`, `obtenerMetadatos`, `enviarChat`), tiempo límite y errores `problem+json` tipados. `src/lib/cache-medellin.ts` (clave `mieps:medellin`, `try/catch`) y respaldo en `src/lib/respaldo/medellin.json`. Hook `useEstadoBack` con estados `conectando` / `listo` / `sin-conexion` y contador. Mientras no exista Render, usar los ejemplos de la arquitectura.

- [x] **006-chat** · Depende de: 002
  Botón flotante abajo a la derecha y ventana única sin pestañas (pantalla completa en celular). Aviso de que el texto va a Google Gemini. Preguntas sugeridas, historial en memoria (máx. 12 mensajes, ≤1.000 caracteres), respuestas con fuentes, botón de `accion` que navega a la ficha o la comparación, indicador si `generadoPor` es `respaldo`. "Mi reclamo" y el aviso abren el chat con una pregunta inicial. 429 y errores con mensaje amable. Nada del chat va a `localStorage`.

- [x] **007-sobre-y-aviso** · Depende de: 002
  Página `/sobre` con el texto de Andrés y fuentes y licencias desde `/metadatos`. Aviso discreto cerrable (recordado en `localStorage` con `try/catch`).

- [ ] **008-despliegue-vercel** · Depende de: 003, 006
  Proyecto en Vercel desde `main`, `NEXT_PUBLIC_API_URL` con la URL de Render, dominio público. Avisar a Andrés la URL para `CORS_ORIGIN`. Verificar en celular, con back dormido y sin `localStorage`.

- [x] **009-rediseno** · Depende de: 003, 004, 005, 006, 007
  Rediseño visual: encabezado y hero oscuros, píldoras de EPS, tarjetas con títulos en pregunta, Public Sans, favicon nuevo.

## Otras tareas

- [ ] 5 preguntas de prueba del chat (en `tests/preguntas_chat.md` del back).
