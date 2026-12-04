# Spec 003 — Panorama de Medellín
Estado: implementada
Responsable: Camila · Repositorio: CatedraTI_Mi_Eps_Web · Depende de: 002-cliente-api-y-cache (y 001-base-front)

## Contexto y objetivo

Hoy `/` muestra una línea provisional y el muestrario de colores de la spec 001. Esta spec la reemplaza por lo primero que debe ver la persona al entrar (`docs/diseno.md`: "lo primero que se ve es la funcionalidad"): el panorama de Medellín con título, resumen, indicadores clave, ranking de EPS, tendencia mensual, motivos principales, reparto por riesgo y selector de semestre.

La capa de datos ya existe (spec 002): el estado del back (`conectando`, `listo`, `sin-conexion`), su contador, `reintentar()` y la copia de Medellín en uso (`copiaMedellin`, con la forma `PanoramaResponse` del contrato). Esta spec la dibuja, agrega el aviso "Conectando…" y el botón "Reintentar" que la 002 dejó para aquí, y pide al back los otros semestres. No cambia la capa de datos de la 002.

Reglas que no se rediscuten:
- El back entrega todo calculado y formateado; el front no calcula, no formatea cifras, no ordena ni filtra (constitución, principio 3; `AGENTS.md`; skill `ui-mi-eps`).
- Toda cifra que ve la persona viene del back o de la copia de respaldo, lleva su semestre y no se presenta como real si no lo es (principios 3 y 4).
- `null` en una cifra significa un conteo entre 1 y 4 y se muestra como "menos de 5 reclamos", nunca como 0 (principio 5; `docs/diseno.md`).
- Forma de la respuesta: `PanoramaResponse` del contrato provisional `contrato/openapi.provisional.json` (`data.alcance`, `titulo`, `resumen`, `semestre`, `semestreBase`, `semestresDisponibles`, `indicadores`, `ranking`, `series`, `motivos`, `riesgo`; `meta.datosHasta`, `meta.unidad`).
- Sin EPS elegidas se usa la copia de Medellín sin llamar al back (MEMORY). La comparación es de la spec 004, que reutilizará los mismos bloques.

Los nombres de los componentes del panorama ya están fijados en `tareas/camila.md` (`TarjetaIndicador`, `GraficoRanking`, `GraficoTendencia`, `ListaMotivos`); el plan los usa y nombra el resto.

**Supuesto S-1.** El prototipo de pantallas aún no está aprobado. Como en la 001, esta spec se basa en `docs/diseno.md` y en la skill `ui-mi-eps`. Textos de la interfaz, orden de los bloques y distribución en escritorio se ajustan con `/sdd-change` si el prototipo aprobado los cambia.

**Supuesto S-2.** El back no está desplegado y no hay `NEXT_PUBLIC_API_URL` (MEMORY). Mientras tanto la página se ve con la copia de respaldo de ejemplo (`meta.datosHasta = "ejemplo"`), que hoy trae un solo indicador, una sola EPS en el ranking y `series`, `motivos` y `riesgo` vacíos. Las peticiones de semestre se prueban con un `fetch` falso.

## Usuarios

- **Persona afiliada en Medellín** (o quien cuida a un familiar), sobre todo en celular: quiere ver de un vistazo cuántos reclamos hay, qué EPS tiene más y en qué se concentran.
- **Equipo del front:** la spec 004 reutiliza estos bloques para la comparación y la 005 parte de ellos para la ficha.

## Historias de usuario

- HU-1. Como persona afiliada, quiero ver al abrir la app las cifras de Medellín sin esperar al servidor, para entender el panorama aunque el back esté dormido.
- HU-2. Como persona afiliada, quiero ver qué EPS tiene la tasa más alta de reclamos y cómo cambió frente al año anterior, para saber si mi caso es común.
- HU-3. Como persona afiliada, quiero ver la tendencia mes a mes y los motivos más frecuentes, para entender en qué se concentran los reclamos.
- HU-4. Como persona afiliada, quiero elegir otro semestre, para comparar con lo que pasaba antes.
- HU-5. Como persona afiliada, quiero saber si la app está conectando, si no pudo conectar y si las cifras que veo son de ejemplo, para no tomar decisiones con datos que no son reales.
- HU-6. Como persona que usa lector de pantalla o teclado, quiero recorrer y entender cada gráfico con texto, para no depender de los colores ni de la vista.

## Definiciones

- **Panorama mostrado:** la respuesta `PanoramaResponse` que la página dibuja en cada momento: la copia en uso (`copiaMedellin` de la 002) o la respuesta de un semestre elegido.
- **Copia de ejemplo:** una copia cuyo `meta.datosHasta` es exactamente el texto `"ejemplo"` (RF-22 de la 002). Es la única forma de saber que las cifras no son reales. **Copia real:** cualquier otra.
- **Semestre elegido:** el semestre que la persona eligió en el selector cuando es distinto de `data.semestre` de la copia en uso. Si no hay semestre elegido, se muestra la copia en uso.
- **Bloque:** cada una de las cinco secciones con datos: indicadores, ranking, tendencia, motivos y riesgo.
- **Cifra nula:** `valor` de un indicador o de un punto de la serie, `tasa` del ranking o `porcentaje` de un motivo o de un nivel de riesgo que llega como `null`.
- **Línea de fuente:** texto pequeño al pie de cada bloque con la fuente y el semestre del panorama mostrado.
- **Geometría de dibujo:** el único módulo del front que opera con números (decisión D-4 y hallazgo H-1). Es puro (sin React, sin estado, sin efectos) y entrega valores listos para `style` o para atributos del SVG: largo de las barras del ranking (proporción frente a la mayor `tasa` no nula), largo de las barras de motivos y riesgo (`porcentaje` recortado a 0–100), posición horizontal de cada punto por su índice, posición vertical por la proporción frente al mayor `valor` no nulo, y los segmentos de cada línea cortados donde `valor` es nulo. Si el mayor valor es ≤ 0 o todos son nulos, no hay barras ni puntos. Nunca devuelve `NaN` ni `Infinity`. Sus resultados no se muestran como texto ni se anuncian.
- **Series alineadas:** todas las series de `data.series` tienen el mismo número de puntos; el punto de índice *i* de cada serie corresponde al mismo mes (nota N-4).
- **Región de estado:** una zona de anuncios para tecnologías de apoyo (`role="status"`), presente siempre en la página y separada del aviso visible de conexión.
- **Color de una serie o EPS:** el de la fuente única `src/lib/eps-colores.ts` para su `epsId` o `serieId` (`medellin` en gris oscuro).

## Requisitos funcionales (EARS)

### Página y orden

- RF-1: EL SISTEMA muestra en `/`, dentro del marco común de la 001, el panorama en este orden: título, resumen, aviso de ejemplo (RF-10, si aplica), aviso de conexión (RF-12, RF-16, RF-17, si aplica), selector de semestre, indicadores, ranking, tendencia mensual, motivos principales y reparto por riesgo.
- RF-2: EL SISTEMA muestra `data.titulo` como único encabezado de nivel 1 de la página y `data.resumen` como párrafo debajo; cada bloque lleva un encabezado de nivel 2 con texto fijo: "Indicadores clave", "Ranking de EPS por tasa de reclamos", "Tendencia mensual", "Motivos más frecuentes" y "Reclamos por nivel de riesgo".
- RF-3: EL SISTEMA ya no muestra en `/` la línea "El panorama de Medellín estará aquí pronto" ni el muestrario de colores de la 001 (sus RF-20 y RF-21 quedan reemplazados). Los colores de EPS siguen saliendo solo de la fuente única (RF-9 de la 001 sigue vigente).
- RF-4: EL SISTEMA muestra cada texto y cifra del panorama mostrado exactamente como llega (`titulo`, `resumen`, `texto`, `etiqueta`, `nombre`, `semestre`, `semestreBase`, `mes`, `meta.unidad`, `posicion`), salvo las cifras nulas (RF-32), y los elementos de cada lista en el orden en que llegan, sin recalcular, redondear, formatear, ordenar, filtrar, recortar ni sumar.
- RF-5: EL SISTEMA muestra al pie de cada bloque la línea de fuente "Fuente: Supersalud y ADRES · Semestre {data.semestre}".

### Primera pintura y copia en uso

- RF-6: MIENTRAS la página se renderiza en el servidor y en el primer render del cliente (hidratación), EL SISTEMA muestra el esqueleto del panorama (título, resumen y los cinco bloques) sin ninguna cifra, marcado como ocupado para tecnologías de apoyo, de modo que el HTML del servidor y el primer render del cliente coinciden.
- RF-7: CUANDO la página se monta en el navegador, EL SISTEMA reemplaza el esqueleto por el panorama dibujado con la copia en uso (copia guardada si tiene forma válida, si no el respaldo), sin hacer peticiones propias.
- RF-8: CUANDO la página se monta con una copia guardada real, EL SISTEMA dibuja directamente esa copia: ni el aviso de ejemplo (RF-10) ni la leyenda de ejemplo de las líneas de fuente se insertan en el DOM en ningún render, y no se dibuja ninguna cifra del respaldo.
- RF-9: MIENTRAS no hay semestre elegido, EL SISTEMA dibuja la copia en uso y, CUANDO la copia en uso cambia (actualización de RF-41 de la 002), la vuelve a dibujar sin recargar la página.

### Cifras de ejemplo

- RF-10: MIENTRAS el panorama mostrado es una copia de ejemplo, EL SISTEMA muestra bajo el resumen un aviso visible con el texto "Estas cifras son de ejemplo, no son datos reales. Las reales aparecen cuando conectemos con los datos." y reemplaza la línea de fuente de cada bloque por "Cifras de ejemplo, no son datos reales".
- RF-11: CUANDO el panorama mostrado deja de ser una copia de ejemplo, EL SISTEMA quita el aviso de RF-10 y vuelve a la línea de fuente de RF-5.

### Estado del back

- RF-12: MIENTRAS el estado del back es `conectando` y el panorama ya está dibujado (RF-7), EL SISTEMA muestra un aviso visible pequeño "Conectando con los datos… {contador} s", con el `contador` de la 002 actualizado cada vez que cambia. El aviso visible no es una región de anuncios.
- RF-13: EL SISTEMA incluye en la página, desde el primer render y en todo momento, la región de estado, vacía mientras se muestra el esqueleto (RF-6) y vacía tras montar hasta el primer cambio de estado.
- RF-14: CUANDO el estado del back cambia después de montar la página, EL SISTEMA escribe en la región de estado solo el texto fijo del nuevo estado: "Conectando con los datos" (`conectando`), "Conectado con los datos" (`listo`) o "No pudimos conectar" (`sin-conexion`). No escribe el contador ni anuncia el estado que ya tenía la página al montarse.
- RF-15: CUANDO el estado del back pasa a `listo`, EL SISTEMA quita el aviso visible de conexión.
- RF-16: MIENTRAS el estado del back es `sin-conexion` y la copia en uso es de ejemplo, EL SISTEMA muestra el aviso visible "No pudimos conectar con los datos." y, si hay URL base configurada (`tieneUrlBase()` de la 002), un botón "Reintentar".
- RF-17: MIENTRAS el estado del back es `sin-conexion` y la copia en uso es real, EL SISTEMA muestra el aviso visible "No pudimos conectar con los datos. Ves la última copia guardada (datos hasta {meta.datosHasta})." y, si hay URL base configurada, un botón "Reintentar".
- RF-18: CUANDO la persona activa el "Reintentar" del aviso de conexión, EL SISTEMA llama a `reintentar()` del estado del back (RF-40 de la 002).
- RF-19: MIENTRAS el estado del back es `conectando` o `sin-conexion`, EL SISTEMA sigue mostrando el panorama de la copia en uso; el aviso de conexión nunca lo reemplaza.

### Selector de semestre

- RF-20: EL SISTEMA muestra un selector con la etiqueta visible "Semestre", con una opción por cada elemento de `data.semestresDisponibles` de la copia en uso, en el orden recibido y con el texto tal cual. La opción seleccionada es el semestre elegido si lo hay (también mientras carga o falla) o, si no, `data.semestre` de la copia en uso. SI el semestre seleccionado no está entre las opciones recibidas, ENTONCES EL SISTEMA lo muestra igual como opción, seleccionada, al inicio de la lista.
- RF-21: MIENTRAS el estado del back no es `listo` o la copia en uso es de ejemplo, EL SISTEMA muestra el selector deshabilitado y, junto a él, como texto visible en el flujo de la página (legible con el cursor virtual de un lector de pantalla y no solo como descripción accesible), "Podrás cambiar de semestre cuando conectemos con los datos."
- RF-22: CUANDO la persona elige un semestre distinto de `data.semestre` de la copia en uso, EL SISTEMA pide `GET /panorama/medellin?semestre={elegido}` y, si la respuesta llega con forma válida de copia (definición de la 002), la dibuja como panorama mostrado (título, resumen y bloques).
- RF-23: CUANDO la persona elige el semestre igual a `data.semestre` de la copia en uso, EL SISTEMA descarta el semestre elegido, cancela la petición de semestre en curso si la hay, y vuelve a dibujar la copia en uso sin llamar al back.
- RF-24: CUANDO la persona elige otro semestre con una petición de semestre en curso, EL SISTEMA cancela la anterior y solo dibuja la respuesta del último semestre elegido.
- RF-25: EL SISTEMA no guarda en el navegador los panoramas pedidos con semestre (RF-27 de la 002) ni el semestre elegido, y no lo refleja en la URL; al recargar, la página vuelve a la copia en uso.
- RF-26: MIENTRAS hay un semestre elegido, CUANDO la copia en uso cambia y su `data.semestre` es igual al semestre elegido, EL SISTEMA descarta el semestre elegido, cancela la petición de semestre en curso si la hay, y dibuja la nueva copia en uso sin llamar al back (como RF-23).
- RF-27: MIENTRAS hay un semestre elegido, CUANDO la copia en uso cambia y su `data.semestre` es distinto del semestre elegido, EL SISTEMA conserva el semestre elegido con lo que tenga en pantalla (panorama, carga o error), actualiza las opciones del selector con las de la nueva copia y mantiene seleccionado el semestre elegido aunque ya no esté entre ellas (RF-20).

### Estados de carga, error y vacío

- RF-28: MIENTRAS la petición del semestre elegido está en curso, EL SISTEMA muestra el título, el selector y, en lugar del resumen y de cada bloque, un esqueleto de alto parecido al del contenido, marcado como ocupado para tecnologías de apoyo y sin cifras del semestre anterior.
- RF-29: SI la petición del semestre elegido termina con un error tipado distinto de `cancelada` (`tiempo-agotado`, `sin-red`, `problema`, `respuesta-invalida`, `sin-configuracion`, `peticion-invalida`) o con una respuesta sin forma válida de copia, ENTONCES EL SISTEMA muestra, en lugar del resumen y de los bloques, el mensaje "No pudimos cargar el semestre {elegido}." con un botón "Reintentar", y deja el selector habilitado.
- RF-30: CUANDO la persona activa el "Reintentar" del mensaje de RF-29, EL SISTEMA repite la petición del mismo semestre y vuelve al estado de RF-28.
- RF-31: SI la petición del semestre elegido termina en `cancelada`, ENTONCES EL SISTEMA no muestra ningún error por ella.
- RF-32: CUANDO una cifra es nula, EL SISTEMA muestra en su lugar siempre el texto fijo "menos de 5 reclamos" e ignora el `texto` que mande el back para esa cifra, en los cinco bloques y en la tabla de RF-44; nunca muestra 0 ni un espacio vacío, y no dibuja barra ni punto para ella.
- RF-33: CUANDO una `variacion` llega como `null`, EL SISTEMA muestra "Sin dato para comparar con {semestreBase}", sin flecha.
- RF-34: SI la lista de un bloque (`indicadores`, `ranking`, `series`, `motivos` o `riesgo`) está vacía, falta o no es una lista, ENTONCES EL SISTEMA muestra en ese bloque "No hay datos para este semestre." y dibuja los demás bloques con normalidad.

### Indicadores

- RF-35: EL SISTEMA muestra una tarjeta por cada elemento de `data.indicadores` con su `etiqueta`, su `texto` como cifra grande, `meta.unidad` debajo de la cifra y su variación.
- RF-36: EL SISTEMA muestra cada variación (de indicadores y de ranking) como una flecha según `tendencia` (`sube` ↑, `baja` ↓, `estable` →), seguida de `variacion.texto` y de "frente a {semestreBase}". La flecha tiene un equivalente en texto para tecnologías de apoyo ("sube", "baja", "se mantiene") y el color de la variación es neutro, no rojo ni verde.

### Ranking

- RF-37: EL SISTEMA muestra el ranking como lista ordenada con un elemento por cada elemento de `data.ranking`, en el orden recibido, cada uno con su `posicion`, su `nombre`, el `texto` de su tasa (o RF-32), su variación (RF-36) y una barra horizontal con el color de su `epsId`.
- RF-38: EL SISTEMA dibuja el largo de cada barra del ranking con la geometría de dibujo: proporción de su `tasa` frente a la mayor `tasa` no nula del bloque, de modo que la mayor ocupa todo el ancho disponible. Esa proporción solo se usa como largo de la barra y nunca se muestra como texto ni se anuncia (RNF-1).
- RF-39: SI un `epsId` o `serieId` no tiene color en la fuente única, ENTONCES EL SISTEMA usa el gris de `medellin` para su barra o línea y muestra igual su nombre.

### Tendencia mensual

- RF-40: MIENTRAS las series están alineadas, EL SISTEMA dibuja un gráfico de líneas con una línea por cada elemento de `data.series`, con el color de su `serieId`; ubica cada punto en horizontal por su índice dentro de `puntos`, toma las etiquetas del eje horizontal del `mes` de los puntos de la primera serie, tal cual llegan, y no dibuja eje vertical con cifras escritas por el front.
- RF-41: EL SISTEMA ubica cada punto en vertical con la geometría de dibujo, entre 0 y el mayor `valor` no nulo de todas las series del bloque; un punto con `valor` nulo deja un hueco en su línea (la línea se corta en dos segmentos).
- RF-42: SI las series del bloque no están alineadas (distinto número de puntos), ENTONCES EL SISTEMA no dibuja el gráfico ni su leyenda, muestra el texto "No podemos dibujar el gráfico de estos datos; aquí están en tabla." y muestra directamente las tablas de RF-44, sin el botón.
- RF-43: EL SISTEMA muestra junto al gráfico una leyenda con una muestra del color y la `etiqueta` de cada serie, también cuando hay una sola.
- RF-44: EL SISTEMA ofrece bajo el gráfico un botón "Ver datos en tabla" (con estado expandido o contraído anunciado) que muestra, por cada serie, una tabla con título `etiqueta` y columnas "Mes" y "Valor", una fila por punto con `mes` y su `texto` (o RF-32).
- RF-45: MIENTRAS el ancho de la ventana es de 375 px, EL SISTEMA muestra las etiquetas de mes del gráfico sin que se encimen; puede mostrar solo algunas, porque todas están en la tabla de RF-44.

### Motivos y riesgo

- RF-46: EL SISTEMA muestra, por cada elemento de `data.motivos`, una lista ordenada con título `etiqueta` de la serie y, por cada motivo en el orden recibido y sin recortar, su `etiqueta`, su `texto` (o RF-32) y una barra horizontal del color de la serie cuyo largo es su `porcentaje` sobre 100 del ancho disponible, recortado a 0–100 por la geometría de dibujo.
- RF-47: EL SISTEMA muestra, por cada elemento de `data.riesgo`, una lista con título `etiqueta` de la serie y, por cada nivel en el orden recibido, su nombre ("Simple", "Priorizado" o "Vital", según `nivel`), su `texto` (o RF-32) y una barra horizontal en un neutro oscuro cuyo largo es su `porcentaje` sobre 100 del ancho disponible, recortado a 0–100 por la geometría de dibujo.

### Accesibilidad y adaptación

- RF-48: EL SISTEMA da a cada control nuevo (selector de semestre, cada "Reintentar", "Ver datos en tabla") un indicador de foco visible, un objetivo táctil de al menos 44 × 44 px y uso completo con teclado.
- RF-49: EL SISTEMA escribe todo texto y cifra en neutros con contraste de al menos 4,5:1 sobre su fondo; los colores de EPS solo aparecen en barras, líneas, puntos y muestras de leyenda, nunca en texto, y cada elemento coloreado tiene su nombre en texto al lado o en la leyenda.
- RF-50: EL SISTEMA da al SVG de la tendencia `role="img"` y el `aria-label` fijo "Gráfico de líneas de la tendencia mensual; los valores están en la tabla", sin cifras, y oculta a las tecnologías de apoyo todo su contenido interno (líneas, puntos y etiquetas de mes).
- RF-51: EL SISTEMA oculta a las tecnologías de apoyo (`aria-hidden="true"`) cada barra del ranking, de motivos y de riesgo, porque su cifra ya está en el texto que la acompaña.
- RF-52: MIENTRAS el ancho de la ventana es de 375 px o de 1280 px, EL SISTEMA muestra `/` sin desplazamiento horizontal y con texto de cuerpo de al menos 16 px en celular.
- RF-53: MIENTRAS el sistema o el navegador prefieren el modo oscuro (`prefers-color-scheme: dark`), EL SISTEMA muestra el selector de semestre, los botones, las tablas, el esqueleto y los avisos con los mismos fondos claros y textos neutros oscuros que en modo claro, con contraste de al menos 4,5:1 (amplía RF-28 de la 001 a los controles de esta spec; el plan decide cómo, por ejemplo con `color-scheme: light`).

## Requisitos no funcionales

- RNF-1: El front no calcula ni formatea ninguna cifra que se muestra (principio 3). Toda cifra visible o anunciada es un texto del back o el texto fijo "menos de 5 reclamos" (RF-32). El único código que opera con números es la geometría de dibujo: sus resultados solo llegan a `style` o a atributos del SVG, nunca a un texto ni a un atributo accesible, y los componentes no hacen aritmética. Fuera de eso solo se permite la comparación de texto exacto con `"ejemplo"`. Criterios, todos excluyendo pruebas (`':!*.test.*'`):
  - `git grep -nE "toFixed|toLocaleString|Intl\.|\.sort\(|\.toSorted\(|\.reverse\(|\.reduce\(|\.filter\(|\.slice\(|parseFloat|parseInt|Number\(" -- src ':!*.test.*'` no da coincidencias.
  - `git grep -nE "Math\." -- src ':!*.test.*'` solo da coincidencias en el módulo de geometría de dibujo y en `src/lib/estado-back.ts` (contador de la 002, línea 60, que es tiempo de interfaz y no una cifra del back).
  - `git grep -nE "(valor|tasa|porcentaje)[[:space:]]*[-+*/]|[-+*/][[:space:]]*[a-zA-Z.]*(valor|tasa|porcentaje)\b" -- src ':!*.test.*'`: el revisor revisa las coincidencias una por una y solo acepta las del módulo de geometría de dibujo.
  - Una prueba de componente dibuja el ranking y la tendencia con valores sentinela (cifras numéricas que no coinciden con ningún `texto` de la prueba) y comprueba que ni el texto visible ni los atributos accesibles contienen esos valores ni las proporciones que salen de ellos.
- RNF-2: Solo `src/lib/api-client.ts` hace `fetch` y solo `src/lib/cache-medellin.ts` toca `localStorage` (RNF-2 y RNF-3 de la 002 siguen valiendo, con las mismas búsquedas). La página usa `obtenerPanoramaMedellin(semestre, signal)`, `tieneUrlBase()` y `useEstadoBack()`; no cambia `api-client.ts`, `cache-medellin.ts`, `estado-back.ts`, `useEstadoBack.ts` ni el respaldo.
- RNF-3: La lógica de datos de la página (qué panorama se muestra, selección y cancelación de semestre, cambio de la copia con semestre elegido, estados cargando y error) vive en un hook en `src/hooks/` y se prueba con Vitest. La geometría de dibujo se prueba con Vitest como funciones puras. Los componentes solo dibujan lo que reciben.
- RNF-4: El indicador de "página montada" que separa el esqueleto (RF-6) del panorama (RF-7) se lee con `useSyncExternalStore` (con `getServerSnapshot` fijo en "no montada"), no con `useEffect` + `useState`, de modo que el primer render con cifras ocurre en el mismo ciclo en que el efecto de `useEstadoBack` ya puso la copia guardada (RF-8). Se verifica con una prueba de hook o de componente y con Chrome DevTools.
- RNF-5: Componentes pequeños con una responsabilidad, con los nombres fijados en `tareas/camila.md` (`TarjetaIndicador`, `GraficoRanking`, `GraficoTendencia`, `ListaMotivos`), reutilizables por la 004 con un `PanoramaResponse` de comparación sin cambiar su interfaz.
- RNF-6: Sin dependencias nuevas, salvo que el plan nombre una librería de gráficos con su versión exacta y explique por qué SVG y HTML propios no bastan.
- RNF-7: La consola queda sin errores ni advertencias de hidratación al cargar `/` a 375 × 812 y a 1280 × 800, con y sin copia guardada.
- RNF-8: Las barras y líneas de color tienen un contraste de al menos 3:1 con el fondo (WCAG 1.4.11). Los seis colores de EPS y el gris de Medellín lo cumplen sobre `#FFFFFF`, así que las barras y líneas se dibujan directamente sobre `#FFFFFF`, sin pista gris detrás; se admite un borde fino neutro alrededor del área de la barra.
- RNF-9: TypeScript estricto, sin `any`, `as` para forzar tipos de la respuesta ni `@ts-ignore`; los tipos salen de `src/lib/tipos-api.ts`.
- RNF-10: Identificadores de negocio en español sin tildes; textos de interfaz en español.

## Casos límite

- **Hoy, sin back ni variable (S-2):** estado `sin-conexion` desde el inicio, aviso de RF-16 sin botón "Reintentar" (no hay URL base), aviso de ejemplo (RF-10), selector deshabilitado con su texto (RF-21). Tendencia, motivos y riesgo muestran "No hay datos para este semestre." porque el respaldo los trae vacíos (RF-34). La región de estado no anuncia nada, porque el estado no cambia después de montar (RF-14).
- **Persona que vuelve con copia guardada real y back dormido:** ve el esqueleto un instante y luego directamente su copia guardada, sin que el aviso de ejemplo llegue a aparecer en el DOM (RF-8). Ve el aviso "Conectando… N s" y, si no conecta en 90 s, el de RF-17 con "Reintentar"; la región de estado anuncia "No pudimos conectar".
- **El back responde y trae datos nuevos mientras se mira la página:** la copia en uso cambia y la página se redibuja (RF-9); la región anuncia "Conectado con los datos" al pasar a `listo` (RF-14).
- **Llega una copia nueva cuyo semestre es el que la persona había elegido:** se descarta el elegido, se cancela su petición si seguía en curso y se dibuja la copia (RF-26).
- **Llega una copia nueva y el semestre elegido ya no está en `semestresDisponibles`:** se conserva el elegido y su opción sigue seleccionada al inicio de la lista (RF-20, RF-27).
- **Estado `listo` pero la actualización falló y la copia sigue de ejemplo (RF-43 de la 002):** el selector sigue deshabilitado (RF-21) para no mezclar semestres de ejemplo con datos reales.
- **Elegir rápido varios semestres:** solo se dibuja el último (RF-24); las cancelaciones no muestran error (RF-31).
- **Elegir un semestre y volver al más reciente con la petición en curso:** se cancela y se dibuja la copia sin llamar al back (RF-23).
- **El back responde 404 o 400 al semestre elegido (por ejemplo, un semestre que ya no publica):** mensaje de RF-29 con "Reintentar"; la persona puede elegir otro semestre.
- **`data.semestre` no está en `semestresDisponibles`:** se muestra como opción seleccionada al inicio (RF-20); la lista recibida no se ordena.
- **`semestresDisponibles` con un solo elemento:** el selector muestra solo ese y no hay nada que elegir.
- **Cifra nula en el ranking:** la EPS aparece en su posición con "menos de 5 reclamos" y sin barra (RF-32), aunque el back mande otro `texto`; no cuenta para la mayor tasa (RF-38).
- **Todas las tasas o valores del bloque son nulos, o el mayor es ≤ 0:** ninguna barra ni línea, sin `NaN` ni `Infinity` en estilos ni atributos; cada elemento muestra su texto (geometría de dibujo).
- **`variacion.porcentaje` nulo con `variacion.texto` presente:** se muestra el `texto` del back (RF-4); solo `variacion: null` muestra RF-33.
- **Series no alineadas (posible en la 004 o por error del back):** no se dibuja el gráfico y se muestran las tablas (RF-42, nota N-4).
- **Muchos meses (18) a 375 px:** algunas etiquetas de mes pueden ocultarse; todas están en la tabla (RF-45).
- **`epsId` desconocido en la respuesta:** gris de Medellín y su nombre (RF-39).
- **`porcentaje` mayor que 100 o negativo por error del back:** la barra se recorta a 0–100 (RF-46, RF-47) y el texto se muestra como llega.
- **JavaScript desactivado:** solo se ve el esqueleto (RF-6, decisión D-2).
- **Modo oscuro del sistema:** página, controles, tablas, esqueleto y avisos siguen claros (RF-53; RF-28 de la 001).

## Fuera de alcance

- Selector de EPS, comparación y `?eps=` en la URL (spec 004), incluida la deshabilitación de la comparación mientras conecta.
- Ficha `/eps/[epsId]`, enlaces a la ficha desde el ranking y su 404 amable (spec 005).
- Chat, botón "Mi reclamo", botón del aviso que abre el chat y su deshabilitación mientras conecta (spec 006).
- `/sobre`, fuentes y licencias de `/metadatos` y recordar el aviso cerrado en `localStorage` (spec 007).
- Despliegue y valor real de `NEXT_PUBLIC_API_URL` (spec 008).
- Cambiar la capa de datos de la 002 (cliente, caché, respaldo, estado del back y su hook) o el contrato. Si el contrato necesita cambios (ver Notas para el contrato), van por acuerdo con Andrés y `/sdd-change`.
- Reemplazar el respaldo de ejemplo por datos reales (tarea pendiente antes de publicar, 002 S-2).
- Ajustes del prototipo aprobado (S-1).

## Criterios de finalización

- `pnpm lint && pnpm typecheck && pnpm test && pnpm build` termina sin errores, con el back apagado y sin `NEXT_PUBLIC_API_URL`.
- `pnpm test` cubre el hook de la página: copia en uso sin peticiones (RF-7, RF-9); semestre distinto pide con `semestre` (RF-22); volver al semestre de la copia no pide y cancela (RF-23); dos elecciones seguidas solo dibujan la última (RF-24); copia nueva con el semestre elegido descarta y cancela (RF-26); copia nueva con otro semestre conserva el elegido aunque no esté en las opciones (RF-27); cargando, error por cada categoría, forma inválida, reintento y `cancelada` sin error (RF-28 a RF-31); selector deshabilitado por estado y por copia de ejemplo (RF-21).
- `pnpm test` cubre la geometría de dibujo: mayor tasa da 1; tasa nula sin barra; todas nulas y mayor ≤ 0 sin barras y sin `NaN` ni `Infinity`; `porcentaje` de 120 y de -5 recortados a 100 y 0; posición horizontal por índice; segmentos cortados en un `valor` nulo (RF-38, RF-41, RF-46, RF-47).
- `pnpm test` incluye la prueba de componente con valores sentinela de RNF-1, una prueba de que con una copia guardada real el aviso de ejemplo nunca está en el DOM tras montar (RF-8, RNF-4), una de la región de estado (vacía al montar; un cambio a `listo` escribe "Conectado con los datos"; el contador no se escribe) (RF-13, RF-14) y una de series no alineadas (RF-42).
- Las búsquedas de RNF-1 dan lo indicado (la primera, ninguna coincidencia; la de `Math.`, solo el módulo de geometría de dibujo y `src/lib/estado-back.ts`; la de operadores, revisada una por una), y las de RNF-2 y RNF-3 de la 002 siguen dando solo sus archivos.
- Con `pnpm dev` y Chrome DevTools a 375 × 812 y 1280 × 800: captura de `/` con el respaldo (aviso de ejemplo, aviso de sin conexión sin "Reintentar", selector deshabilitado con su texto, bloques vacíos con su mensaje), consola sin errores ni advertencias de hidratación y `document.documentElement.scrollWidth <= innerWidth` en `true` (RF-10, RF-16, RF-21, RF-34, RF-52, RNF-7).
- Con una copia guardada de prueba en `mieps:medellin` (seis EPS, una tasa nula, series alineadas, motivos y riesgo; `datosHasta` distinto de `"ejemplo"`): al recargar, un `MutationObserver` instalado antes de cargar no registra el aviso de ejemplo en ningún momento (RF-8), y la captura a ambos anchos muestra las barras con el color de cada EPS sobre blanco, "menos de 5 reclamos" sin barra, la tendencia con leyenda, la tabla abierta, motivos y riesgo (RF-32, RF-37 a RF-47, RNF-8).
- Recorrido con teclado por selector, "Reintentar" y "Ver datos en tabla" con foco visible y objetivos de 44 × 44 px (RF-48), y revisión del árbol de accesibilidad: SVG con su `aria-label` fijo y sin hijos expuestos, barras ocultas, cifras en los textos y en la tabla, y texto del selector deshabilitado presente como texto (RF-21, RF-50, RF-51).
- Emulando `prefers-color-scheme: dark` con Chrome DevTools a 375 y 1280 px: selector, botones, tabla, esqueleto y avisos con fondo claro y texto oscuro con contraste de al menos 4,5:1 (RF-53).
- Con temporizadores reales y `NEXT_PUBLIC_API_URL` apuntando a un puerto sin servidor: se ve "Conectando con los datos… N s" subiendo y, a los 90 s, el aviso de RF-16 con "Reintentar"; activarlo vuelve a "Conectando… 0 s"; la región de estado contiene "No pudimos conectar" y luego "Conectando con los datos", nunca el contador (RF-12, RF-14, RF-16, RF-18).

## Notas para el contrato (para Andrés, no bloquean)

- N-1. `docs/diseno.md` pide en las tarjetas "reclamos, tasa por 10.000 y variación", pero `Indicador` trae un solo `valor`/`texto` por serie. Por la decisión D-3 las tarjetas muestran solo lo del contrato; si Andrés agrega el campo, se aplica con `/sdd-change`.
- N-2. Con una cifra nula, el front siempre muestra "menos de 5 reclamos" e ignora `texto` (RF-32, hallazgo H-4), así que no depende de lo que mande el back. Se sugiere que el back mande ese mismo texto para que el chat y otras pantallas coincidan.
- N-3. `PuntoSerie.mes` y los semestres llegan como código (`"2026-01"`, `"2026-S1"`); si se quieren etiquetas legibles ("ene 2026", "1.er semestre 2026"), las debe mandar el back.
- N-4. El back debe entregar las series de un panorama alineadas: mismo número de puntos, mismos meses y en el mismo orden, con `valor: null` donde falte el dato. Si no, el front no dibuja el gráfico y solo ofrece la tabla (RF-42).

## Decisiones tomadas

Camila resolvió las dudas D-1 a D-5 el 3 de diciembre de 2026, todas con la opción recomendada:

- **D-1.** Mientras `meta.datosHasta` sea `"ejemplo"`, aviso visible bajo el resumen y la línea de fuente de cada bloque cambia por "Cifras de ejemplo, no son datos reales" (RF-10, RF-11). Descartadas: solo el aviso, o no mostrar cifras de ejemplo.
- **D-2.** El servidor y el primer render del cliente pintan un esqueleto; las cifras aparecen al montar, desde la copia guardada o el respaldo (RF-6, RF-7). Descartado: pintar el respaldo en el servidor, porque las cifras cambiarían a la vista justo después de cargar.
- **D-3.** Las tarjetas muestran lo que trae el contrato: tasa (`texto`), `meta.unidad` y variación (RF-35). La falta de la cifra de reclamos queda como nota N-1 para Andrés y no bloquea.
- **D-4.** El front calcula proporciones solo para dibujar barras y alturas, sin mostrarlas como cifra; motivos y riesgo usan `porcentaje` directo. Es el único cálculo permitido y se comprueba como dice RNF-1 (precisado por H-1 y H-2). Descartados: un campo de proporción del back (cambio de contrato) o no tener gráficos.
- **D-5.** El selector de semestre solo se habilita con el back `listo` y una copia real. El semestre elegido vive en memoria, sin URL ni `localStorage`, y el semestre de la copia se muestra sin llamar al back (RF-21 a RF-25). Descartados: `?semestre=` en la URL, o habilitarlo mientras conecta.

Camila resolvió los hallazgos H-1 a H-9 del revisor el 3 de diciembre de 2026, todos con la opción recomendada:

- **H-1.** Un único módulo puro de geometría de dibujo cubre proporciones, posición por índice, segmentos con huecos, recorte de `porcentaje` a 0–100 y el caso de mayor ≤ 0, sin `NaN` ni `Infinity`; los componentes no operan. `Math.` solo ahí y en `src/lib/estado-back.ts`; se prueba con Vitest (Definiciones, RF-38, RF-41, RF-46, RF-47, RNF-1, RNF-3).
- **H-2.** Las búsquedas de RNF-1 incluyen `.filter(`, `.slice(`, `.toSorted(` y `.reverse(`; las coincidencias de operadores se revisan una por una; la proporción nunca como texto se verifica con una prueba de componente con valores sentinela (RNF-1).
- **H-3.** Si cambia la copia en uso con un semestre elegido: si el elegido pasa a ser el de la copia, se descarta y se dibuja la copia; si no, se conserva aunque ya no esté en las opciones (RF-20, RF-26, RF-27).
- **H-4.** Con cifra nula se muestra siempre "menos de 5 reclamos" y se ignora `texto`, en los cinco bloques y en la tabla (RF-4, RF-32, N-2).
- **H-5.** Región de estado persistente y separada del aviso visible, con textos fijos por estado; solo se anuncian los cambios posteriores al montaje, nunca el contador ni durante el esqueleto (RF-12 a RF-15).
- **H-6.** Con copia guardada real, el aviso de ejemplo nunca aparece en el DOM; el indicador de montado usa `useSyncExternalStore` y el primer render con cifras coincide con el efecto de `useEstadoBack`, sin cambiar la 002 (RF-6, RF-8, RNF-2, RNF-4).
- **H-7.** Etiquetas del eje horizontal de la primera serie y puntos por índice; series no alineadas solo en tabla; nota N-4 para Andrés (RF-40, RF-42).
- **H-8.** SVG de la tendencia con `role="img"` y `aria-label` fijo sin cifras; barras con `aria-hidden`; sin pista gris detrás de las barras (RF-50, RF-51, RNF-8).
- **H-9.** Modo oscuro emulado: controles, tablas, esqueleto y avisos siguen claros con contraste 4,5:1 (RF-53).
- **Menores.** "Reintentar" del aviso de conexión se oculta sin URL base (`tieneUrlBase()`) (RF-16, RF-17); el texto del selector deshabilitado es texto visible en el flujo, no solo `aria-describedby` (RF-21).

## Dudas abiertas

(ninguna)
