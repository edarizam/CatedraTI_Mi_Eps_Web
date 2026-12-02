# Diseño acordado

Base del prototipo de Camila y José. Lo que diga el prototipo aprobado manda sobre este archivo; si cambia algo, se actualiza aquí.

## Estructura de la página

- **Encabezado:** nombre "Mi EPS en cifras", enlace "Sobre el proyecto" (`/sobre`) y botón "Mi reclamo" (abre el chat con la pregunta "¿Cómo reclamo a mi EPS?").
- **Aviso discreto** bajo el encabezado: "¿Tienes un problema con tu EPS? Te orientamos" con botón que abre el chat y una X para cerrarlo (se recuerda cerrado en `localStorage`).
- **Panorama (`/`):** lo primero que se ve es la funcionalidad, no un texto de bienvenida.
  - Título y resumen en una frase que manda el back.
  - Indicadores clave (tarjetas): reclamos, tasa por 10.000, variación con flecha y texto.
  - Ranking de EPS por tasa (barras horizontales con el color de cada EPS).
  - Tendencia mensual (líneas, una por EPS elegida o una de Medellín).
  - Top 5 motivos y reparto por riesgo.
  - Selector de semestre.
- **Selector de EPS:**
  - Escritorio: barra lateral izquierda con las seis EPS (casillas con su color y nombre).
  - Celular: botón "Comparar EPS" que abre un panel inferior (bottom sheet) con la misma lista.
  - Las EPS elegidas aparecen como etiquetas con X para quitarlas. Sin límite de cantidad. Sin ninguna, vuelve a Medellín.
- **Ficha (`/eps/[epsId]`):** frase resumen, tendencia mensual, motivos generales y específicos, riesgo y botón "Comparar con otras".
- **Sobre el proyecto (`/sobre`):** quiénes somos, objetivo, método, fuentes y licencias (de `/metadatos`), límites y enlace a los repositorios.
- **Chat:** botón flotante abajo a la derecha en todas las pantallas. Ventana única sin pestañas: aviso "tu texto se envía a Google Gemini; no escribas datos personales", preguntas sugeridas como botones, respuestas con fuentes y, si hay `accion`, un botón ("Ver ficha de Savia Salud"). En celular ocupa toda la pantalla.

## Arranque y estados

- Primera pintura inmediata con Medellín desde `localStorage` o desde la copia de respaldo del build.
- Si el back está despertando (Render gratuito, hasta ~1 minuto): aviso pequeño "Conectando con los datos… 12 s" y comparación y chat deshabilitados con explicación.
- Estados por bloque: cargando (esqueleto), vacío ("menos de 5 reclamos" cuando el valor es `null`), error con botón "Reintentar".

## Estilo

- Sobrio y confiable, tipo informe público: fondo claro, mucho espacio, tipografía legible (≥ 16 px en celular).
- Cifras grandes con su texto ya formateado. Fuente de datos y semestre visibles cerca de cada gráfico.
- Colores fijos por EPS (ver skill `ui-mi-eps`); el resto de la interfaz en neutros para que las EPS resalten.
