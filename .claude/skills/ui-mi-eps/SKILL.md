---
name: ui-mi-eps
description: Reglas de interfaz de Mi EPS en cifras (colores fijos por EPS, estructura de pantallas, estados, caché de Medellín, no calcular en el front, verificación a 375 px con Chrome DevTools). Úsala en toda spec o tarea que cambie algo visible o la forma de pedir datos.
---

# UI de Mi EPS en cifras

Diseño completo en `docs/diseno.md`. Para dirección visual general usa `frontend-design`; para revisar usabilidad y accesibilidad, `web-design-guidelines`.

## Colores fijos por EPS
Se usan en barras, líneas, casillas y etiquetas. Definirlos una sola vez en `src/lib/eps-colores.ts` (y como variables de Tailwind):

| epsId | Color |
| --- | --- |
| `coosalud` | `#D85A30` |
| `nueva-eps` | `#378ADD` |
| `savia` | `#7F77DD` |
| `sanitas` | `#D4537E` |
| `salud-total` | `#BA7517` |
| `sura` | `#1D9E75` |

Medellín (todas juntas) en un gris oscuro neutro. Nunca transmitir información solo con color: siempre nombre o etiqueta al lado.

## El front no calcula
- Mostrar `texto` que manda el back; nunca `toFixed`, sumas, promedios ni ordenamientos de cifras.
- `null` se muestra como "menos de 5", nunca como 0.
- Si falta algo para pintar, se pide al back (cambio de contrato), no se calcula aquí.

## Datos y caché
- Solo `src/lib/api-client.ts` hace `fetch`, con tiempo límite y errores tipados.
- `src/lib/cache-medellin.ts`: lee y escribe `mieps:medellin` con `datosHasta`; todo en `try/catch`.
- Orden de arranque: caché → respaldo del build → `/salud` → si cambió la versión, `/panorama/medellin`.

## Estados obligatorios por bloque
Cargando (esqueleto del mismo tamaño), vacío, error con "Reintentar" y "conectando" mientras despierta el back.

## Verificación con Chrome DevTools MCP
1. `pnpm dev` en segundo plano.
2. Abrir la página, emular 375 × 812 y tomar captura; luego 1280 × 800.
3. Revisar consola (sin errores ni advertencias de hidratación) y que no haya scroll horizontal.
4. Para caché: borrar `localStorage`, recargar con red bloqueada hacia la API y confirmar que se ve Medellín.
Adjunta las capturas o su descripción en el informe de la tarea.
