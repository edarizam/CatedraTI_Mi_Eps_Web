# Tareas 009 — Rediseño de la interfaz

Cómo trabajar estas tareas:
- Skills en todas: `sdd` y `ui-mi-eps`. Además, `vercel-react-best-practices` en T2 a T7 y `web-design-guidelines` en T10.
- Orden obligatorio: T1 → T10.
- Cada tarea: primero las pruebas (en rojo), después el código y por último las pruebas en verde.
- El código exacto está en `plan.md` (se cita la sección). No improvises nada: si algo no cuadra, responde `BLOQUEADO:` con la salida exacta.
- El comando de verificación de las tareas T1 a T8 es: `pnpm lint && pnpm typecheck && pnpm test && pnpm build`.

- [x] **T1. Tokens, fuente y funciones puras.** RF-1, RF-2, RF-19, RF-25, RF-26, RF-27, RF-30
  - Archivos:
    - `src/app/globals.css`
    - `src/app/layout.tsx`
    - `src/lib/estilo-vista.ts` (crear)
    - `src/lib/panorama-vista.ts`
    - `src/lib/panorama-vista.test.ts`
    - `src/lib/eps-colores.ts`
    - `src/lib/eps-colores.test.ts`
  - Pasos:
    1. Agregar a las pruebas los casos de plan 6.1.
    2. Reemplazar `globals.css` por el contenido de plan 3.1.
    3. En `layout.tsx`, aplicar solo la parte "T1 (fuente)" de plan 3.2. No tocar `<main>`.
    4. Crear `estilo-vista.ts` (plan 3.3).
    5. Cambiar y agregar en `panorama-vista.ts` lo de plan 3.4.
    6. Agregar `fondoSuave` (plan 3.5).
  - Pruebas: plan 6.1.
  - Comando: el de verificación.
  - Hecho cuando: el comando termina en 0 y los casos de 6.1 pasan.

- [x] **T2. Encabezado oscuro, menú, enlace activo y aviso.** RF-3, RF-4, RF-5, RF-6
  - Archivos:
    - `src/components/Encabezado.tsx`
    - `src/components/MenuPrincipal.tsx` (crear)
    - `src/components/EnlaceNav.tsx` (crear)
    - `src/components/MenuPrincipal.test.ts` (crear)
    - `src/components/chat/BotonMiReclamo.tsx`
    - `src/components/AvisoDiscreto.tsx`
    - `src/components/chat/disparadores.test.ts`
  - Pasos:
    1. Escribir `MenuPrincipal.test.ts` y cambiar T-1 de `disparadores.test.ts` (plan 6.2).
    2. Implementar plan 3.6, 3.7, 3.8 y 3.9 tal cual.
  - Pruebas: plan 6.2. Las demás de `disparadores` y `Chat.servidor` S-2 y S-3 siguen en verde sin cambios.
  - Comando: el de verificación.
  - Hecho cuando: el comando termina en 0 y `next build` no muestra errores de `usePathname` ni de `Suspense`.

- [x] **T3. Contenedor por página, tarjetas de bloque y eje por contenedor.** RF-9, RF-10, RF-23, RF-29
  - Archivos:
    - `src/app/layout.tsx`
    - `src/app/sobre/page.tsx`
    - `src/app/eps/[epsId]/page.tsx`
    - `src/app/eps/[epsId]/not-found.tsx`
    - `src/components/panorama/BloquePanorama.tsx`
    - `src/components/panorama/GraficoTendencia.tsx`
    - `src/components/panorama/EjeMeses.tsx`
  - Pasos:
    1. En `layout.tsx`, aplicar la parte "T3 (contenedor)" de plan 3.2.
    2. Cambiar las páginas según plan 3.10.
    3. Reescribir `BloquePanorama` (plan 3.11), con `TEXTO_SIN_DATOS` importado de `@/lib/panorama-vista`.
    4. Cambiar el eje según plan 3.12.
  - Pruebas: no se agregan. `sobre.test`, `PanelFicha.test`, `not-found.test`, `page.test` y `GraficoTendencia.test` siguen en verde sin cambios.
  - Comando: el de verificación.
  - Hecho cuando: el comando termina en 0.

- [x] **T4. Botón y ventana del chat.** RF-7, RF-8
  - Archivos:
    - `src/lib/chat-vista.ts`
    - `src/components/chat/BotonChat.tsx`
    - `src/components/EspacioBotonChat.tsx`
    - `src/components/chat/VentanaChat.tsx`
    - `src/components/chat/Chat.test.ts`
    - `src/components/chat/Chat.servidor.test.ts`
  - Pasos:
    1. Cambiar las pruebas según plan 6.3.
    2. Cambiar `ETIQUETA_BOTON_CHAT` a `"Pregúntale a los datos"`.
    3. Implementar plan 3.13 y 3.14.
  - Pruebas: plan 6.3. El resto de las pruebas del chat sigue en verde.
  - Comando: el de verificación.
  - Hecho cuando: el comando termina en 0 y el botón no tiene `aria-label`.

- [x] **T5. Ranking con chips y atenuación.** RF-25, RF-26, RF-27, RF-28
  - Archivos:
    - `src/components/panorama/ChipVariacion.tsx` (crear)
    - `src/components/panorama/ChipVariacion.test.ts` (crear)
    - `src/components/panorama/BarraHorizontal.tsx`
    - `src/components/panorama/GraficoRanking.tsx`
    - `src/components/panorama/GraficoRanking.test.ts`
    - `src/components/panorama/valores-nulos.test.ts`
    - `src/components/panorama/BloquesPanorama.tsx`
  - Pasos:
    1. Cambiar las pruebas según plan 6.4.
    2. Implementar plan 3.15 y 3.16.
    3. En `BloquesPanorama`, aplicar solo "T5 (interino)" de plan 3.17.
    4. No borrar `TextoVariacion` todavía (lo usa `TarjetaIndicador`).
  - Pruebas: plan 6.4.
  - Comando: el de verificación.
  - Hecho cuando: el comando termina en 0.

- [x] **T6. Componentes nuevos: píldoras, tarjeta de controles y hero.** RF-12 a RF-22
  - Archivos:
    - `src/components/panorama/PildorasEps.tsx` (crear)
    - `src/components/panorama/TarjetaControles.tsx` (crear)
    - `src/components/panorama/HeroPanorama.tsx` (crear)
    - `src/components/panorama/Esqueleto.tsx`
    - `src/components/panorama/MuestraColor.tsx`
    - `src/components/panorama/SelectorSemestre.tsx`
    - `src/components/panorama/PildorasEps.test.ts` (crear)
    - `src/components/panorama/HeroPanorama.test.ts` (crear)
  - Pasos:
    1. Escribir las pruebas de plan 6.5.
    2. Implementar plan 3.18 a 3.21. En `Esqueleto.tsx`, solo agregar `EsqueletoHero`.
    3. No tocar `PanelPanorama` todavía.
  - Pruebas: plan 6.5.
  - Comando: el de verificación.
  - Hecho cuando: el comando termina en 0.

- [x] **T7. Integrar el panorama y borrar lo viejo.** RF-11, RF-16, RF-21, RF-22, RF-23, RF-24, RNF-5
  - Archivos:
    - `src/components/panorama/PanelPanorama.tsx`
    - `src/components/panorama/BloquesPanorama.tsx`
    - `src/components/panorama/Esqueleto.tsx`
    - Las pruebas de plan 6.6.
    - Borrar: `src/components/panorama/BarraLateralEps.tsx`, `ControlesEpsCelular.tsx`, `PanelInferiorEps.tsx`, `EtiquetasEps.tsx`, `SelectorEps.tsx`, `TarjetaIndicador.tsx` y `TextoVariacion.tsx`.
  - Pasos:
    1. Reescribir las pruebas según plan 6.6.
    2. Reemplazar `PanelPanorama` por plan 3.22.
    3. Reemplazar el retorno de `BloquesPanorama` por "T7 (final)" de plan 3.17.
    4. Borrar `EsqueletoPanorama` y `EsqueletoResumen` de `Esqueleto.tsx` y los siete archivos listados.
    5. Comprobar con `rg -n "BarraLateralEps|ControlesEpsCelular|PanelInferiorEps|EtiquetasEps|SelectorEps|TarjetaIndicador|TextoVariacion|EsqueletoPanorama|EsqueletoResumen" src`.
  - Pruebas: plan 6.6. Las pruebas de `src/hooks/` no se tocan y pasan (RNF-4).
  - Comando: el de verificación.
  - Hecho cuando: el comando termina en 0 y la búsqueda con `rg` no imprime nada.

- [x] **T8. Favicon con la marca nueva.** RF-33
  - Archivos: `src/app/icon.svg` (crear) y `src/app/favicon.ico` (borrar).
  - Pasos:
    1. Confirmar en `node_modules/next/dist/docs/app/getting-started/project-structure.md`, sección "App icons", que `icon` admite `.svg` dentro de `app/`. Si no lo admite, `BLOQUEADO:`.
    2. Crear `src/app/icon.svg` con el contenido exacto de plan 3.23.
    3. `git rm src/app/favicon.ico`.
  - Pruebas: no se agregan.
  - Comando: `pnpm lint && pnpm typecheck && pnpm test && pnpm build && fd -t f "favicon|icon" src/app`
  - Hecho cuando:
    - el comando termina en 0;
    - la tabla de rutas de `next build` lista `/icon.svg`;
    - `fd` imprime solo `src/app/icon.svg`.

- [x] **T9. Actualizar `docs/diseno.md`.** Criterios
  - Archivos: `docs/diseno.md`.
  - Pasos:
    1. Reemplazar las viñetas bajo "## Estructura de la página" por estas, con el mismo formato de lista:
       - **Encabezado (tinta `#0F1B2D`):** marca de tres barras y "Mi EPS en cifras" (enlace a `/`), navegación "Panorama" y "Sobre el proyecto" con la página actual resaltada, y botón "Mi reclamo" en ámbar `#F2B84B` (abre el chat con "¿Cómo reclamo a mi EPS?"). Por debajo de 640 px la navegación va tras el botón "Menú". El favicon es la misma marca sobre un cuadrado tinta.
       - **Aviso discreto** bajo el encabezado, también sobre tinta: "¿Tienes un problema con tu EPS? Te orientamos", con su X (se recuerda cerrado en `localStorage`).
       - **Panorama (`/`):**
         - Hero oscuro con el título y el semestre en ámbar, la cifra principal enorme con su unidad, el resumen y los datos "Variación anual", "Reclamos" y "Afiliados". En comparación, una tarjeta por EPS elegida.
         - Tarjeta blanca superpuesta con "Comparar EPS" (píldoras con `aria-pressed`, color de cada EPS; en celular se desplazan en horizontal) y el selector de semestre.
         - Bloques en tarjetas, en una rejilla de 12 columnas desde 1024 px: "¿Qué EPS recibe más reclamos?" (7, con chips ▲ ▼ ●) y "Mes a mes" (5); "¿Por qué reclama la gente?" (7) y "¿Qué tan urgentes son?" (5). En celular, una sola columna.
       - **Selector de EPS:** fila de píldoras sin límite de cantidad, sin barra lateral ni panel inferior. Sin ninguna EPS elegida, vuelve a Medellín.
       - **Ficha (`/eps/[epsId]`):** frase resumen, tendencia, motivos generales y específicos, riesgo y "Comparar con otras", en tarjetas.
       - **Sobre el proyecto (`/sobre`):** el mismo contenido de antes, en una tarjeta.
       - **Chat:** botón flotante "Pregúntale a los datos" (tinta, ícono ámbar) abajo a la derecha. La ventana tiene barra de título tinta y su contenido no cambia.
    2. Reemplazar las viñetas bajo "## Estilo" por estas:
       - Tipografía Public Sans (una sola familia, `next/font`), cifras con `tabular-nums`, cuerpo de al menos 16 px en celular.
       - Fondo de página `#F3F5F8`. Tarjetas blancas con radio de 16 px. Texto tinta `#0F1B2D` y texto suave `#556277`. Enlaces `#1D4ED8`.
       - Ámbar `#F2B84B` solo como acento sobre fondos oscuros (también es el color del foco ahí).
       - Colores fijos por EPS (skill `ui-mi-eps`) solo en datos: barras, líneas, puntos y píldoras.
       - Chips de variación: sube `#FDECEA` / `#9F1D12`, baja `#E6F4EE` / `#11603F`, estable `#EEF1F5` / `#334155`.
       - Contraste AA, foco visible y objetivos de al menos 44 px.
  - Comando: `rg -n "barra lateral|bottom sheet" docs/diseno.md`
  - Hecho cuando: `rg` solo encuentra la frase "sin barra lateral ni panel inferior".

- [x] **T10. Verificación visual con Chrome DevTools.** RF-1 a RF-33, RNF-8
  - Archivos: ninguno (no se modifica el repo).
  - Pasos:
    1. Copiar el repo a `/tmp/claude-1000/s/240145324434/scratchpad/dev-copia` (MEMORY: `next dev` reescribe `AGENTS.md`).
    2. En la copia, correr `pnpm install && pnpm dev` en segundo plano. Abrir siempre `http://localhost:3000`, nunca `127.0.0.1`.
    3. Con el MCP `chrome-devtools`, hacer `resize_page` a 500×900 y luego a 1280×800. En cada ancho, revisar `/`, `/?eps=savia,sura`, `/?eps=coosalud,nueva-eps,savia,sanitas,salud-total,sura`, `/eps/savia`, `/sobre` y `/eps/no-existe`. En cada página:
       - `take_screenshot`.
       - `evaluate_script` con `() => document.documentElement.scrollWidth <= window.innerWidth`, que debe dar `true`.
       - `list_console_messages`: sin errores ni advertencias de hidratación.
       - `list_network_requests`: ninguna petición a `fonts.googleapis.com` ni a `fonts.gstatic.com`.
       - `evaluate_script` con `() => document.querySelector('link[rel="icon"][type="image/svg+xml"]') !== null`, que debe dar `true`.
    4. A 500 px, recorrer con el teclado (`press_key` Tab):
       - "Menú" (comprobar que `aria-expanded` cambia), los enlaces, "Mi reclamo", las píldoras, "Semestre" y "Pregúntale a los datos";
       - el foco se ve en ámbar dentro del encabezado y del aviso.
    5. A 1280 px:
       - en `/`, ranking y "Mes a mes" en la misma fila, y motivos y riesgo en la siguiente;
       - en `/?eps=savia,sura`, las barras de las demás EPS se ven atenuadas.
    6. Back apagado: hacer `evaluate_script` con `() => { localStorage.clear(); return localStorage.length }` (debe dar `0`) y recargar `/` con la red hacia la API bloqueada:
       - se ve Medellín en el hero;
       - las píldoras están deshabilitadas, con "Podrás comparar EPS cuando conectemos con los datos.".
    7. `emulate` con `prefers-color-scheme: dark`, recargar `/` y tomar una captura: debe verse igual que en modo claro.
  - Comando: ninguno (solo MCP).
  - Hecho cuando: todo da lo esperado. El informe incluye capturas o su descripción por ruta y ancho, y anota que 375 px se cubrió con 500 px.
