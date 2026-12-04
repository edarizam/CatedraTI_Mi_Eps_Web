# Plan 007 — Sobre el proyecto y aviso recordado
Spec: `specs/007-sobre-y-aviso/spec.md`. Sin `tasks.md`: una sola pasada, pruebas primero (Vitest).

## Archivos
| Archivo | Acción | Responsabilidad | RF |
| --- | --- | --- | --- |
| `src/lib/aviso-almacen.ts` | crea | Almacén de módulo del aviso cerrado: memoria + `localStorage` con `try/catch`; `useSyncExternalStore` | RF-10 a RF-13 |
| `src/lib/aviso-almacen.test.ts` | crea | Pruebas del almacén | ídem |
| `src/components/AvisoDiscreto.tsx` | modifica | Usa el almacén en lugar de `useState` | RF-10 a RF-13 |
| `src/components/chat/disparadores.test.ts` | modifica | Reinicia el almacén del aviso entre pruebas | RF-10 |
| `src/lib/sobre-vista.ts` | crea | Textos fijos (provisionales), repositorios y validador `esMetadatosValido` | RF-1, RF-2, RF-4 a RF-8 |
| `src/lib/sobre-vista.test.ts` | crea | Pruebas puras | ídem |
| `src/hooks/useMetadatos.ts` | crea | Fases `esperando\|sin-conexion\|cargando\|error\|lista` (igual que `useFicha`) | RF-3 a RF-9 |
| `src/hooks/useMetadatos.test.ts` | crea | Pruebas del hook | ídem |
| `src/components/sobre/PanelFuentes.tsx` | crea (`use client`) | Sección "Fuentes y licencias" con sus estados | RF-3 a RF-8 |
| `src/components/sobre/ListaFuentes.tsx` | crea | Territorio, rango y lista de fuentes / vacío | RF-4, RF-5 |
| `src/app/sobre/page.tsx` | modifica | Página de servidor: contenido fijo, repositorios y `<PanelFuentes />` | RF-1, RF-2 |
| `src/app/sobre/sobre.test.ts` | crea | Pruebas de página y panel | RF-1 a RF-8 |

## Decisiones
- Aviso: clave `mieps:aviso-cerrado` = `"1"`. Snapshot de servidor `false` (visible); en cliente lee `localStorage` una vez y lo guarda en memoria. Si escribir falla, la memoria del módulo basta.
- `/sobre` sigue siendo estática; solo `PanelFuentes` es cliente.
- Estados y avisos de conexión reutilizan `AvisoConexion`, `EsqueletoBloques`, `RegionEstado` y `CLASE_BOTON`.

Nota de ejecución: `useMetadatos.test.ts` no se creó; el hook se prueba a través de `sobre.test.ts` (S-1 a S-8).
