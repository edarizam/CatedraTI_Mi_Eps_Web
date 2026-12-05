# Spec 009 — Rediseño de la interfaz
Estado: implementada
Responsable: José · Repositorio: CatedraTI_Mi_Eps_Web · Depende de: 003-panorama-medellin, 004-comparacion-eps, 005-ficha-eps, 006-chat, 007-sobre-y-aviso

## Contexto y objetivo

José considera que la interfaz actual es muy simple. Aprobó una maqueta de escritorio y de celular ("me gusta, dale con eso"), con un cambio: la fuente es **Public Sans**, una sola familia, con cifras de ancho fijo (`tabular-nums`). Maqueta: https://claude.ai/artifact/SGsrpWLQ7o4LTEhySFaQnE. Esta spec lleva esa maqueta a todas las páginas sin cambiar los datos, el contrato ni el comportamiento de los hooks.

Qué cambia, en resumen:
- Encabezado oscuro (tinta) con marca, navegación y "Mi reclamo" en ámbar. Favicon con la misma marca.
- En el panorama, una franja oscura ("hero") con la cifra principal enorme y, superpuesta a su borde inferior, una tarjeta blanca con el selector de EPS en forma de **píldoras** y el selector de semestre. **Se eliminan la barra lateral y el panel inferior (`<dialog>`) de la 004**, y también las etiquetas con X.
- Los bloques se convierten en tarjetas blancas en una rejilla de 12 columnas, con títulos en forma de pregunta.
- En el ranking, la variación de cada EPS se muestra como chip de color suave, y en modo comparación se atenúan las barras de las EPS no elegidas.
- El botón del chat muestra el texto "Pregúntale a los datos".
- La ficha, `/sobre`, la "no encontrada" y la ventana del chat toman el encabezado, la fuente, el fondo y el estilo de tarjetas, sin cambiar su estructura funcional.

Lo que no cambia (constitución y `AGENTS.md`):
- El front no calcula. Muestra los textos del back tal cual. La única geometría está en `src/lib/geometria-dibujo.ts`.
- Solo `src/lib/api-client.ts` hace `fetch`.
- Hay estados por bloque (cargando, vacío, error, conectando) y caché de Medellín.
- La selección de EPS sigue en `?eps=` con las mismas reglas de la 004.
- No se agregan dependencias. La fuente se carga con `next/font`, que ya viene con Next.

Requisitos de specs anteriores que esta spec reemplaza o precisa (en lo demás siguen vigentes):
- **003:**
  - RF-1 (orden): lo reemplaza RF-11.
  - RF-2 (títulos de los bloques): lo reemplaza RF-23. El encabezado de nivel 1 sigue siendo `data.titulo`.
  - RF-34 (solo para `indicadores`): lo reemplaza RF-15.
  - RF-35 (tarjetas de indicadores): lo reemplazan RF-12 a RF-14.
  - RF-36 (formato y color neutro de la variación): lo reemplazan RF-25 y RF-26.
  - RF-45: lo precisa RF-29.
  - RF-52: lo precisa RNF-7.
  - RNF-8: lo precisa RNF-6.
- **004:**
  - RF-1, RF-4 y RF-35: los reemplaza RF-17.
  - RF-5 y RF-36: ya no hay etiquetas con X (RF-21).
  - RF-7 y RF-8: los reemplaza RF-18, con la misma escritura de la URL.
  - RF-18 a RF-20: los precisa RF-20 (ubicación y controles).
  - RF-2, RF-3 y RF-22 a RF-26: los reemplaza RF-21 (ni barra lateral ni panel inferior).
  - RF-39 (las etiquetas pasan de línea): lo reemplaza RF-21.
  - D-9 y D-10 dejan de aplicar.
- **006:** el nombre accesible del botón flotante deja de ser "Abrir el chat" (RF-7).
- **007:** el aspecto del aviso discreto (RF-6). Sus textos y su comportamiento no cambian.

## Usuarios

- **Persona afiliada en Medellín**, sobre todo en celular: necesita ver de un vistazo la cifra de la ciudad y comparar EPS sin menús escondidos.
- **Equipo y jurado de la entrega:** juzgan la calidad visual y la accesibilidad.

## Historias de usuario

- HU-1. Como persona afiliada, quiero ver primero la cifra principal en grande, con su unidad y su resumen, para entender el panorama sin leer todo.
- HU-2. Como persona afiliada en celular, quiero elegir EPS con botones visibles en una fila, sin abrir un panel, para comparar más rápido.
- HU-3. Como persona afiliada, quiero ver en el ranking si cada EPS sube o baja con un chip de color y una flecha, para notar los cambios sin leer cifras.
- HU-4. Como persona que usa teclado o lector de pantalla, quiero que los controles nuevos se anuncien con su estado (presionado, expandido, página actual) y tengan foco visible, también sobre fondos oscuros.
- HU-5. Como persona que tiene varias pestañas abiertas, quiero reconocer la de Mi EPS en cifras por su ícono.

## Definiciones

- **Tinta:** `#0F1B2D`. Se usa en el fondo del encabezado, del hero, del aviso discreto y de la barra de título del chat, y en el texto principal.
- **Ámbar:** `#F2B84B`. Es el acento de interfaz sobre fondos oscuros: botón "Mi reclamo", línea superior del hero y foco sobre fondos oscuros.
- **Fondo de página:** `#F3F5F8`.
- **Enlace de texto:** `#1D4ED8`.
- **Texto suave:** `#556277`.
- **Tarjeta:** contenedor blanco (`#FFFFFF`) con radio de 16 px.
- **Hero:** franja de fondo tinta, a todo el ancho, al inicio de `/`.
- **Indicador principal:** el primer elemento de `data.indicadores`, en el orden recibido. En Medellín y en comparación es Medellín (`docs/proyecto/arquitectura.md`, "Respuesta del panorama"). El front no elige ni ordena.
- **Etiqueta del semestre:** la `etiqueta` del elemento de `semestresDisponibles` cuyo `codigo` coincide con el código buscado. Si ninguno coincide, se usa el código tal cual.
- **Píldora de EPS:** botón con forma de cápsula que lleva un punto con el color de la EPS y su nombre, y marca su estado con `aria-pressed`.
- **Marca:** ícono de tres barras verticales que suben de izquierda a derecha. La izquierda es ámbar, la central blanca y la derecha blanca al 60 %.
- **Fondo oscuro, Medellín, cifra nula, esqueleto, región de estado, comparación habilitada:** como en la 003 y la 004.

## Requisitos funcionales (EARS)

### Marco común

- RF-1: EL SISTEMA muestra todas las páginas con una sola familia tipográfica, Public Sans, servida desde el propio sitio: el navegador no hace peticiones a `fonts.googleapis.com` ni a `fonts.gstatic.com`. Las cifras se muestran con números de ancho fijo (`font-variant-numeric: tabular-nums`).
- RF-2: EL SISTEMA muestra todas las páginas con fondo `#F3F5F8` y texto principal tinta. MIENTRAS el sistema prefiere el modo oscuro, también.
- RF-3: EL SISTEMA muestra en todas las páginas un encabezado con fondo tinta que contiene, en este orden:
  1. La marca (oculta a las tecnologías de apoyo) con el texto "Mi EPS en cifras", como enlace a `/`.
  2. Una navegación con nombre accesible "Principal" que contiene los enlaces "Panorama" (`/`) y "Sobre el proyecto" (`/sobre`), y el botón "Mi reclamo" con fondo ámbar y texto tinta. El botón conserva su comportamiento de la 006.
- RF-4: MIENTRAS la ruta es `/` (con o sin `?eps=`) o `/sobre`, EL SISTEMA marca el enlace de esa ruta con `aria-current="page"` y fondo resaltado. En cualquier otra ruta, ningún enlace lleva `aria-current`.
- RF-5: MIENTRAS el ancho de la ventana es menor de 640 px, EL SISTEMA oculta la navegación y muestra un botón con el texto visible "Menú", `aria-expanded` y `aria-controls` apuntando a la navegación.
  - CUANDO la persona activa "Menú", EL SISTEMA muestra la navegación debajo de la marca y pone `aria-expanded="true"`.
  - CUANDO la persona lo activa de nuevo o sigue uno de sus enlaces, EL SISTEMA la oculta.
  - MIENTRAS el ancho es de 640 px o más, la navegación está siempre visible y "Menú" no se muestra.
- RF-6: EL SISTEMA muestra el aviso discreto de la 007 debajo del encabezado, con fondo tinta, texto `#DCE3EC`, el botón "Te orientamos" en ámbar y la X en blanco. Sus textos y su comportamiento no cambian.
- RF-7: EL SISTEMA muestra el botón flotante del chat abajo a la derecha. Lleva fondo tinta, un ícono de globo de conversación en ámbar (oculto a las tecnologías de apoyo) y el texto visible "Pregúntale a los datos" en blanco. Su alto es de al menos 52 px y su nombre accesible es igual al texto visible. Conserva `id="boton-chat"`, `aria-haspopup="dialog"` y el comportamiento de la 006.
- RF-8: EL SISTEMA muestra la ventana del chat con una barra de título de fondo tinta, título y botón de cerrar en blanco y, desde 640 px, esquinas de 16 px. Su contenido, sus textos y su comportamiento (006) no cambian.
- RF-9: EL SISTEMA muestra el contenido de `/sobre`, de la ficha (`/eps/[epsId]`) y de la "no encontrada" de la ficha dentro de un contenedor centrado de ancho máximo 1200 px. Cada bloque de la ficha, el contenido de `/sobre` y el de la "no encontrada" se muestran como tarjetas, sin cambiar textos, orden ni comportamiento.
- RF-10: EL SISTEMA muestra los enlaces de texto de `/sobre` (repositorios) y de la "no encontrada" en `#1D4ED8` y subrayados.
- RF-33: EL SISTEMA declara como ícono del sitio la marca dibujada sobre un cuadrado tinta con esquinas redondeadas, en un solo archivo SVG, para que se distinga en pestañas claras y oscuras. El `<head>` de cada página enlaza ese ícono (`<link rel="icon" … type="image/svg+xml">`) y ya no se sirve el `favicon.ico` anterior de Next.

### Panorama (`/`)

- RF-11: EL SISTEMA muestra `/` en este orden: región de estado, hero, tarjeta de controles (superpuesta al borde inferior del hero), aviso de conexión (RF-12 a RF-19 de la 003), mensaje de error si lo hay, y rejilla de bloques (ranking, mes a mes, motivos y riesgo).
- RF-12: CUANDO hay un panorama mostrado, EL SISTEMA muestra en el hero, sobre fondo tinta:
  1. Una línea superior en ámbar y mayúsculas con el encabezado de nivel 1 (el título que fijan la 003 y la 004, cuyo contenido de texto es exactamente ese título), seguido de "·" y de la etiqueta del semestre seleccionado.
  2. El `texto` del indicador principal como cifra grande: 76 px por debajo de 640 px y 120 px desde 640 px.
  3. `meta.unidad` al lado de la cifra.
  4. `data.resumen` debajo.
  5. Tres datos del indicador principal: "Variación anual" (flecha y `variacion.texto`), "Reclamos" (`reclamosTexto`) y "Afiliados" (`afiliadosTexto`).
- RF-13: MIENTRAS `data.indicadores` tiene más de un elemento, EL SISTEMA muestra la `etiqueta` del indicador principal sobre la cifra grande. Debajo de los tres datos muestra una tarjeta por cada uno de los demás indicadores, en el orden recibido, con el punto de color de su `serieId`, su `etiqueta`, su `texto` y su variación.
- RF-14: SI una cifra del hero es nula, ENTONCES EL SISTEMA muestra "menos de 5 reclamos" (RF-32 de la 003); en la cifra principal lo muestra en tamaño de 30 px en lugar de la cifra grande. SI la `variacion` es nula, ENTONCES muestra "Sin dato para comparar", sin flecha.
- RF-15: SI `data.indicadores` está vacía, falta o no es una lista, ENTONCES EL SISTEMA muestra en el hero la línea superior, el texto "No hay datos para este semestre." y el resumen, sin cifra grande ni datos.
- RF-16: MIENTRAS se muestra el esqueleto (RF-6 de la 003) o carga una petición de semestre o de comparación, EL SISTEMA muestra en el hero, en lugar de la cifra, el resumen y los datos, rectángulos de carga translúcidos marcados como ocupados (`aria-busy="true"`) y sin cifras.
  - MIENTRAS se muestra el esqueleto, el hero no tiene encabezado de nivel 1.
  - MIENTRAS carga una comparación, el encabezado de nivel 1 es "Comparación de EPS" (RF-29 de la 004).
- RF-17: EL SISTEMA muestra la tarjeta de controles: blanca, con sombra suave, superpuesta 44 px al hero desde 640 px y 36 px por debajo. Contiene un grupo (`role="group"`) con nombre accesible "Comparar EPS" y el título visible "Comparar EPS", con una píldora por cada EPS del catálogo de la 004, en su orden. Cada píldora es un `<button>` con `aria-pressed`, un punto del color de la EPS (fuente única, oculto a las tecnologías de apoyo) y el nombre de la EPS como único texto.
- RF-18: CUANDO la persona activa una píldora con `aria-pressed="false"`, EL SISTEMA agrega esa EPS al final de la selección. CUANDO activa una con `aria-pressed="true"`, la quita. En ambos casos actualiza la URL y pide los datos como en RF-7 a RF-17 de la 004.
- RF-19: MIENTRAS una EPS está en la selección, EL SISTEMA muestra su píldora con `aria-pressed="true"`, borde de 2 px del color de la EPS, fondo de ese color al 12 % de opacidad y nombre en negrita. Las demás píldoras llevan `aria-pressed="false"`, borde neutro de 1 px y fondo blanco.
- RF-20: MIENTRAS la comparación no está habilitada, EL SISTEMA muestra las seis píldoras deshabilitadas. Dentro de la tarjeta de controles, bajo las píldoras, muestra el texto de RF-19 o el de RF-20 de la 004, con sus mismas reglas (RF-21a de la 004).
- RF-21: EL SISTEMA no muestra barra lateral, panel inferior ni etiquetas con X para la selección.
  - MIENTRAS el ancho es menor de 1024 px, la fila de píldoras se desplaza en horizontal dentro de la tarjeta sin desplazar la página.
  - MIENTRAS el ancho es de 1024 px o más, las píldoras pasan a la línea siguiente cuando no caben.
- RF-22: MIENTRAS la página está montada (RF-7 de la 003), EL SISTEMA muestra el selector de semestre de la 003 dentro de la tarjeta de controles, después del grupo de píldoras, con la etiqueta visible "Semestre" y sus mismas opciones, reglas de habilitación y texto de ayuda. MIENTRAS se muestra el esqueleto, la tarjeta solo contiene las píldoras deshabilitadas y el texto de RF-19 de la 004.
- RF-23: EL SISTEMA muestra cuatro bloques como tarjetas, cada una con un encabezado de nivel 2, un subtítulo y, al pie, la línea de fuente de RF-5 de la 003. Ya no hay bloque "Indicadores clave". Los cuatro bloques son:

  | Bloque | Encabezado | Subtítulo |
  | --- | --- | --- |
  | Ranking | "¿Qué EPS recibe más reclamos?" | `meta.unidad` |
  | Tendencia | "Mes a mes" | `meta.unidad` |
  | Motivos | "¿Por qué reclama la gente?" | "Motivos principales del semestre" |
  | Riesgo | "¿Qué tan urgentes son?" | "Reparto por riesgo para la salud" |
- RF-24: MIENTRAS el ancho es de 1024 px o más, EL SISTEMA ubica los bloques en una rejilla de 12 columnas: en la primera fila, ranking (7 columnas) y mes a mes (5); en la segunda, motivos (7) y riesgo (5). Por debajo de 1024 px, los muestra en una sola columna en ese orden.
- RF-25: EL SISTEMA muestra cada fila del ranking con:
  - la posición;
  - el nombre, como enlace a la ficha con el mismo nombre accesible de la 005 ("{posición}. {nombre}, ver ficha");
  - la barra (RF-38 de la 003);
  - el `texto` de la tasa, o RF-32 de la 003;
  - un chip con la flecha y `variacion.texto`. La flecha tiene su equivalente en texto para las tecnologías de apoyo ("sube", "baja", "se mantiene"). Si la `variacion` es nula, el chip dice "Sin dato" con los colores de `estable`. Colores del chip según `tendencia`:

    | `tendencia` | Flecha | Fondo | Texto |
    | --- | --- | --- | --- |
    | `sube` | ▲ | `#FDECEA` | `#9F1D12` |
    | `baja` | ▼ | `#E6F4EE` | `#11603F` |
    | `estable` | ● | `#EEF1F5` | `#334155` |
- RF-26: EL SISTEMA muestra bajo el ranking la nota "Toca una EPS para ver su ficha. Variación frente al semestre base: {etiqueta del semestre `data.semestreBase`}.". SI `data.semestreBase` es nulo, ENTONCES muestra "Toca una EPS para ver su ficha. Sin dato para comparar.".
- RF-27: MIENTRAS el panorama mostrado es una comparación (`data.alcance.tipo = "comparacion"`), EL SISTEMA dibuja al 30 % de opacidad la barra de cada fila del ranking cuyo campo `elegida` del back es `false`. Los textos de esas filas no cambian. En modo Medellín no atenúa ninguna barra.
- RF-28: MIENTRAS el ancho es menor de 640 px, EL SISTEMA muestra cada fila del ranking en dos líneas: arriba la posición, el nombre, la tasa y el chip; abajo la barra. Desde 640 px la muestra en una sola línea.
- RF-29: MIENTRAS el ancho de la tarjeta de la tendencia es menor de 672 px, EL SISTEMA dibuja el eje de meses reducido (el de celular de la 003); desde 672 px dibuja el completo. Aplica también a la ficha.

### Accesibilidad

- RF-30: EL SISTEMA muestra el foco de teclado de todo control con un contorno de 2 px separado 2 px. Sobre fondos claros, el contorno es del color del texto del control. Dentro del encabezado, del aviso discreto, del hero y de la barra de título del chat, es ámbar.
- RF-31: EL SISTEMA escribe todo texto con un contraste de al menos 4,5:1 sobre su fondo, incluidos los del hero (`#FFFFFF`, `#DCE3EC`, `#C9D3E1`, `#AEBBCD` y ámbar sobre tinta), los chips de RF-25 y las píldoras. Todo control nuevo (píldoras, "Menú", enlaces de la navegación y botón del chat) mide al menos 44 × 44 px.
- RF-32: MIENTRAS el ancho de la ventana es de 500 px (mínimo de la verificación con DevTools), 768 px o 1280 px, EL SISTEMA muestra sin desplazamiento horizontal de la página:
  - `/` con cero, una y seis EPS elegidas;
  - `/eps/savia`;
  - `/sobre`;
  - `/eps/no-existe`.

## Requisitos no funcionales

- RNF-1: El front no calcula (principio 3).
  - El hero, los chips y la nota muestran textos del back tal cual.
  - Lo único nuevo es buscar la etiqueta de un semestre por su código, recorriendo la lista sin ordenarla, filtrarla ni recortarla.
  - La atenuación usa el campo `elegida` del back.
  - Los indicadores se muestran todos y en el orden recibido; el principal es el primero.
- RNF-2: Sin dependencias nuevas. Public Sans se carga con `next/font/google`, que viene con Next. El ícono del sitio es un SVG escrito a mano con la convención de archivos de metadatos del App Router.
- RNF-3: Los colores de EPS salen solo de `src/lib/eps-colores.ts`. Los colores nuevos de interfaz se definen una sola vez como tokens del tema de Tailwind en `src/app/globals.css`. Los únicos valores hexadecimales escritos fuera de esos dos archivos son los de los chips y las variaciones del hero (en `src/lib/panorama-vista.ts`), los de la marca en el SVG del encabezado y del ícono, y el globo del chat.
- RNF-4: No cambian `api-client.ts`, `cache-medellin.ts`, `estado-back.ts`, el respaldo, el contrato ni los hooks de datos (`usePanorama`, `useSeleccionEps`, `useEstadoBack`, `useFicha`, `useChat`, `useAnuncioEstado`). Sus pruebas pasan sin modificarse.
- RNF-5: Las pruebas que dependían de la barra lateral, las casillas, el panel inferior, las etiquetas con X, las tarjetas de indicadores o el texto "Abrir el chat" se reescriben y cubren los mismos comportamientos: habilitación, textos de ayuda, alternar, URL, carga, error, reintento, cifra nula y variación nula. Ninguna se borra sin reemplazo.
- RNF-6: Las barras de color se dibujan sobre `#FFFFFF`, sin pista gris detrás (RNF-8 de la 003). La única excepción son las barras atenuadas de RF-27: no cumplen 3:1 a propósito, porque su cifra está escrita al lado y siguen ocultas a las tecnologías de apoyo.
- RNF-7: En celular, el texto de cuerpo mide al menos 16 px. Subtítulos de bloque, líneas de fuente, notas, chips y la etiqueta del semestre en el hero miden al menos 14 px.
- RNF-8: `pnpm lint && pnpm typecheck && pnpm test && pnpm build` terminan sin errores. La consola queda sin errores ni advertencias de hidratación en `/`, `/?eps=savia,sura`, `/eps/savia`, `/sobre` y `/eps/no-existe`.

## Casos límite

- **Back apagado o dormido:** el hero muestra Medellín desde la caché o el respaldo. Las píldoras están deshabilitadas, con el texto de RF-19 de la 004, y el aviso de conexión aparece bajo la tarjeta de controles.
- **`/?eps=savia` con el back apagado:** la píldora de Savia aparece presionada y deshabilitada, se ve el texto de RF-20 de la 004 y el hero muestra Medellín.
- **Seis EPS elegidas a 500 px:** la fila de píldoras se desplaza dentro de la tarjeta y la página no tiene desplazamiento horizontal. En el hero aparecen la cifra de Medellín y seis tarjetas de EPS.
- **Indicador principal con `valor` nulo:** se muestra "menos de 5 reclamos" a 30 px, sin desbordar a 500 px.
- **Tasa nula en el ranking:** "menos de 5 reclamos" ocupa la columna de la tasa; el nombre puede pasar de línea, pero no hay desplazamiento horizontal.
- **Semestre seleccionado que no está en `semestresDisponibles`:** la línea superior del hero muestra el código tal cual.
- **`semestreBase` nulo:** todas las variaciones dicen "Sin dato" en los chips y "Sin dato para comparar" en el hero, y la nota del ranking usa su texto alterno (RF-26).
- **Menú abierto y la ventana pasa a 640 px o más:** la navegación se ve en línea. El estado abierto no tiene efecto visible en ese ancho.
- **JavaScript desactivado:** se ven el esqueleto del hero y las píldoras deshabilitadas. Por debajo de 640 px la navegación queda oculta tras "Menú", que no funciona sin JavaScript (se acepta, porque toda la app lo necesita).
- **`/eps/no-existe`:** la ruta no está en `generateStaticParams`. El enlace activo del encabezado no debe romper el prerender (se cubre en el plan).
- **Modo oscuro del sistema:** todo sigue igual que en modo claro (RF-2).
- **Cambio rápido de semestre o de selección:** el hero vuelve al esqueleto de RF-16 en cada petición y solo dibuja la última respuesta (RF-12 de la 004).
- **Pestaña con fondo oscuro o claro:** el ícono se distingue igual en los dos, porque trae su propio cuadrado tinta (RF-33).

## Fuera de alcance

Elementos de la maqueta que no entran:
- El pie de página "Datos hasta junio de 2026…": habría que formatear `datosHasta` en el front.
- La zona sombreada del semestre base y la etiqueta del pico en "Mes a mes": la segunda obliga a calcular el máximo.
- La barra apilada de colores en el riesgo: el bloque conserva su estructura de la 003.
- La pista gris detrás de las barras: rompe el 3:1 de EPS Sura (RNF-6).
- El enlace "Ver los 5 motivos" del celular: se muestran todos.

Otros cambios que no se hacen:
- Ícono para Apple (`apple-icon`): exige un PNG o generarlo con código; se deja para otra spec si se pide.
- Cambiar textos de datos.
- Traducir la 404 global de Next, que sigue en inglés (H-5).
- Modo oscuro.
- Animaciones.
- Cambiar la estructura de la ficha, de `/sobre` o del chat.
- Alinear los textos de las specs 003 a 007 con el contrato (pendiente de MEMORY).

## Criterios de finalización

- `pnpm lint && pnpm typecheck && pnpm test && pnpm build` sin errores. Las pruebas reescritas cubren RF-4, RF-5, RF-7, RF-12 a RF-20, RF-25 a RF-27 y RNF-5.
- La tabla de rutas de `pnpm build` incluye `/icon.svg` y el repositorio ya no tiene `src/app/favicon.ico` (RF-33).
- Verificación con Chrome DevTools a 500 × 900 y 1280 × 800 en:
  - `/` sin selección, `/?eps=savia,sura` y con las seis EPS;
  - `/eps/savia`, `/sobre` y `/eps/no-existe`.

  En cada caso:
  - hay captura;
  - la consola queda sin errores;
  - `document.documentElement.scrollWidth <= window.innerWidth` da `true`;
  - en la pestaña Red no hay peticiones a `fonts.googleapis.com` ni a `fonts.gstatic.com`;
  - existe `link[rel="icon"][type="image/svg+xml"]`.
- Recorrido con teclado: menú (a 500 px), enlaces, "Mi reclamo", píldoras, semestre y botón del chat, con el foco visible en ámbar sobre fondos oscuros.
- Con el back apagado y `localStorage` vacío: se ve Medellín en el hero y las píldoras están deshabilitadas con su texto.
- `docs/diseno.md` describe la nueva estructura y el nuevo estilo.

## Dudas abiertas

Ninguna. Supuestos tomados por defecto (José puede cambiarlos al aprobar):

- **S-1.** El encabezado de nivel 1 es el título que manda el back, en la línea superior del hero, y no la cifra grande. Así se conservan RF-2 de la 003, RF-29 de la 004 y sus pruebas.
- **S-2.** En comparación, la cifra grande es el primer indicador (Medellín) y las EPS elegidas aparecen como tarjetas dentro del hero (RF-13).
- **S-3.** Por debajo de 640 px la navegación va tras un botón con el texto visible "Menú" (la maqueta del celular usa un ícono). En celular, el hero usa los mismos tres datos que en escritorio, en lugar de las dos cápsulas de la maqueta.
- **S-4.** El nombre accesible del botón del chat pasa a ser su texto visible, "Pregúntale a los datos" (WCAG 2.5.3), en lugar de "Abrir el chat".
- **S-5.** Se dejan fuera de la maqueta el pie de página, la zona sombreada y el pico de la tendencia, la barra apilada del riesgo, la pista gris de las barras y "Ver los 5 motivos" (ver Fuera de alcance).
