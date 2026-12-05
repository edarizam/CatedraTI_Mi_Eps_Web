# Diseño acordado

Base del prototipo de Camila y José. Lo que diga el prototipo aprobado manda sobre este archivo; si cambia algo, se actualiza aquí.

## Estructura de la página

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

## Arranque y estados

- Primera pintura inmediata con Medellín desde `localStorage` o desde la copia de respaldo del build.
- Si el back está despertando (Render gratuito, hasta ~1 minuto): aviso pequeño "Conectando con los datos… 12 s" y comparación y chat deshabilitados con explicación.
- Estados por bloque: cargando (esqueleto), vacío ("menos de 5 reclamos" cuando el valor es `null`), error con botón "Reintentar".

## Estilo

- Tipografía Public Sans (una sola familia, `next/font`), cifras con `tabular-nums`, cuerpo de al menos 16 px en celular.
- Fondo de página `#F3F5F8`. Tarjetas blancas con radio de 16 px. Texto tinta `#0F1B2D` y texto suave `#556277`. Enlaces `#1D4ED8`.
- Ámbar `#F2B84B` solo como acento sobre fondos oscuros (también es el color del foco ahí).
- Colores fijos por EPS (skill `ui-mi-eps`) solo en datos: barras, líneas, puntos y píldoras.
- Chips de variación: sube `#FDECEA` / `#9F1D12`, baja `#E6F4EE` / `#11603F`, estable `#EEF1F5` / `#334155`.
- Contraste AA, foco visible y objetivos de al menos 44 px.
