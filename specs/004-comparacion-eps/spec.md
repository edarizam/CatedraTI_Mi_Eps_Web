# Spec 004 — Comparación de EPS
Estado: implementada
Responsable: Camila (redacta José) · Repositorio: CatedraTI_Mi_Eps_Web · Depende de: 003-panorama-medellin (y 002-cliente-api-y-cache)

## Contexto y objetivo

Hoy `/` muestra el panorama de Medellín (spec 003) y solo deja cambiar de semestre. Esta spec agrega el selector de EPS de `docs/diseno.md`: barra lateral izquierda en escritorio y botón "Comparar EPS" con panel inferior en celular, con las EPS elegidas como etiquetas con X y sin límite de cantidad. Al cambiar la selección se pide `GET /panorama/comparacion?eps=…` y la respuesta se dibuja con los mismos bloques del panorama. Sin EPS elegidas se vuelve a la copia de Medellín sin llamar al back. La selección vive en la URL (`/?eps=savia,sura`) para poder compartirla.

Lo que ya existe y no se rediseña:
- Cliente (002): `compararEps(eps, semestre?, signal?)` en `src/lib/api-client.ts`, que arma `?eps=savia,sura` en el orden recibido, con coma literal, sin validar ids (RF-9 de la 002) y sin petición si la lista está vacía (RF-10 de la 002). Devuelve `ResultadoApi<PanoramaResponse>` y nunca lanza.
- Estado del back (002): `useEstadoBack()` → `{ estado, contador, reintentar, copiaMedellin }`. La comparación nunca se guarda en `mieps:medellin` (RF-27 de la 002).
- Panorama (003): `<PanelPanorama />`, hook `usePanorama`, bloques en `src/components/panorama/` (`BloquesPanorama`, `TarjetaIndicador`, `GraficoRanking`, `GraficoTendencia`, `ListaMotivos`, `RepartoRiesgo`), avisos, región de estado, selector de semestre, esqueletos y geometría de dibujo. Todos sus RF siguen vigentes salvo lo que esta spec precisa.
- Reemplaza o precisa en modo comparación: RF-2, RF-22, RF-23, RF-24, RF-29 y RF-30 de la 003 (D-7). En modo Medellín siguen tal cual.
- Colores: fuente única `src/lib/eps-colores.ts` (`IDS_COLOR`, `colorSerie`).

Reglas que no se rediscuten:
- El back entrega todo calculado y formateado; el front no calcula, no formatea cifras, no ordena ni filtra datos del back (constitución, principio 3; `AGENTS.md`).
- Forma de la respuesta de comparación: `PanoramaResponse`, la misma que Medellín (`docs/proyecto/arquitectura.md`, "Respuesta del panorama"), con `data.alcance.tipo = "comparacion"`.
- `eps` acepta de 1 a 6 identificadores; vacío o desconocido responde 400 (`arquitectura.md`, Endpoints).
- Las comparaciones se habilitan cuando el back responde (`arquitectura.md`, "Caché en el navegador y arranque", paso 3; `docs/diseno.md`, "Arranque y estados").

**Supuesto S-1.** El prototipo de pantallas aún no está aprobado (igual que en la 001 y la 003). Textos de la interfaz, ubicación de las etiquetas y del botón "Comparar EPS", y el ancho a partir del cual se usa la barra lateral se ajustan con `/sdd-change` si el prototipo aprobado los cambia.

**Supuesto S-2.** El back no está desplegado y no hay `NEXT_PUBLIC_API_URL` (MEMORY). Mientras tanto el estado del back es `sin-conexion` y el selector de EPS queda deshabilitado. Las peticiones de comparación se prueban con un `fetch` falso.

**Supuesto S-3.** Cada cambio de selección reemplaza la entrada actual del historial del navegador (no agrega una nueva), para que "Atrás" salga de la página en lugar de deshacer casilla por casilla. Se cambia con `/sdd-change` si el equipo prefiere lo contrario.

## Usuarios

- **Persona afiliada en Medellín**, sobre todo en celular: quiere comparar su EPS con otras y con el total de la ciudad.
- **Persona que comparte un hallazgo:** quiere mandar un enlace que abra la misma comparación.
- **Equipo del front:** la spec 006 (chat) leerá la selección para enviar `epsSeleccionadas` y aplicará la `accion` `comparar` escribiendo la misma URL; la 005 enlazará "Comparar con otras" a `/?eps={epsId}`.

## Historias de usuario

- HU-1. Como persona afiliada, quiero marcar una o varias EPS, para ver sus cifras junto a las de Medellín.
- HU-2. Como persona afiliada en celular, quiero abrir la lista de EPS en un panel inferior y ver las elegidas como etiquetas, para comparar sin perder el panorama de vista.
- HU-3. Como persona afiliada, quiero quitar una EPS con su X o desmarcarla, y volver a Medellín al quitarlas todas, sin esperar al servidor.
- HU-4. Como persona que comparte, quiero que la comparación quede en la dirección de la página, para mandarla por enlace y que la otra persona vea lo mismo.
- HU-5. Como persona afiliada, quiero entender por qué no puedo comparar mientras la app conecta, para saber que no es un error mío.
- HU-6. Como persona que usa teclado o lector de pantalla, quiero usar el selector, las etiquetas y el panel inferior sin ratón.

## Definiciones

- **Catálogo de EPS:** la lista fija de las seis EPS que ofrece el selector, cada una con su `epsId` y su nombre visible, en este orden: `coosalud` "Coosalud", `nueva-eps` "Nueva EPS", `savia` "Savia Salud", `sanitas` "Sanitas", `salud-total` "Salud Total", `sura` "EPS Sura" (ids de `IDS_COLOR` sin `medellin`; nombres de `docs/proyecto/datos.md`). Es fijo en el front y no depende de la copia en uso ni del back (D-1).
- **Selección:** la lista ordenada de `epsId` elegidos, sin repetidos, en el orden en que se eligieron. Su única fuente es el parámetro `eps` de la URL de `/`.
- **Selección leída de la URL:** el resultado de tomar el valor ya decodificado de la primera aparición del parámetro `eps` (las demás apariciones se ignoran; `%2C` llega como coma), partirlo por comas, quitar los espacios alrededor de cada trozo, pasarlo a minúsculas y descartar los trozos vacíos, los ids que no están en el catálogo (incluido `medellin`) y las repeticiones de un id ya leído (se queda la primera aparición), conservando el orden de los que quedan (D-3, D-12).
- **URL limpia:** la URL de `/` escrita con la selección leída como en RF-15, con una sola aparición de `eps` y conservando los demás parámetros y el fragmento (`#…`) tal cual. Una URL es "no limpia" si su parte `eps` no es exactamente igual a la de la URL limpia (incluidos `?eps=` vacío, mayúsculas, espacios, `%2C` y apariciones repetidas de `eps`).
- **Petición en curso:** la única petición viva de la página, de Medellín con semestre (RF-22 de la 003) o de comparación, con un solo `AbortController` (D-8).
- **Modo comparación:** la página tiene una selección no vacía. **Modo Medellín:** la selección está vacía (comportamiento de la 003).
- **Comparación habilitada:** el estado del back es `listo` y la página ya está montada (RF-7 de la 003). No depende de que la copia en uso sea de ejemplo, porque la comparación llega siempre del back.
- **Petición de comparación:** `compararEps(seleccion, semestreElegido, signal)`, donde `semestreElegido` es el semestre elegido de la 003 si existe y se omite si no (el back usa el último).
- **Panorama mostrado, copia de ejemplo, cifra nula, bloque, región de estado, geometría de dibujo:** como en la 003.

## Requisitos funcionales (EARS)

### Selector, ubicación y orden

- RF-1: EL SISTEMA muestra en `/` un selector de EPS con el encabezado visible "Comparar EPS" y una casilla por cada EPS del catálogo, en el orden del catálogo, cada una con una muestra de su color (`colorSerie(epsId)`) y su nombre visible como etiqueta de la casilla.
- RF-2: MIENTRAS el ancho de la ventana es de al menos 1024 px (breakpoint `lg` de Tailwind, provisional hasta aprobar el prototipo, S-1), EL SISTEMA muestra el selector de EPS como barra lateral a la izquierda del panorama, siempre visible, y el panorama a su derecha (D-9).
- RF-3: MIENTRAS el ancho de la ventana es menor de 1024 px, EL SISTEMA no muestra la barra lateral y muestra, después del selector de semestre y antes de los bloques, un botón "Comparar EPS" que abre el panel inferior con la misma lista de casillas.
- RF-4: EL SISTEMA marca cada casilla cuyo `epsId` está en la selección y desmarca las demás, en la barra lateral y en el panel inferior.
- RF-5: EL SISTEMA muestra las EPS de la selección como etiquetas, en el orden de la selección, cada una con la muestra de su color, su nombre y un botón X con nombre accesible "Quitar {nombre}". En celular las etiquetas se ven sin abrir el panel inferior (junto al botón "Comparar EPS"); en escritorio, en la barra lateral sobre las casillas.
- RF-6: EL SISTEMA permite elegir las seis EPS a la vez; no impone límite de cantidad.

### Cambiar la selección

- RF-7: CUANDO la persona marca una casilla, EL SISTEMA agrega su `epsId` al final de la selección y actualiza la URL (RF-15).
- RF-8: CUANDO la persona desmarca una casilla o activa la X de una etiqueta, EL SISTEMA quita ese `epsId` de la selección conservando el orden de los demás y actualiza la URL (RF-15).
- RF-9: CUANDO la selección cambia y queda no vacía, MIENTRAS la comparación está habilitada, EL SISTEMA cancela la petición en curso si la hay (sea de comparación o de Medellín con semestre) y hace una nueva petición de comparación con la selección completa, en su orden, y con el semestre elegido si lo hay (D-2, D-8).
- RF-10: CUANDO la petición de comparación responde con forma válida de copia (definición de la 002), EL SISTEMA la dibuja como panorama mostrado con los mismos componentes de la 003 (título `data.titulo`, resumen, aviso de ejemplo si aplica y los cinco bloques), sin cambiar su interfaz.
- RF-11: CUANDO la selección queda vacía, EL SISTEMA cancela la petición en curso si la hay, descarta el semestre elegido si lo hay y vuelve al modo Medellín sin llamar al back: dibuja la copia en uso como en la 003, con su `data.semestre` seleccionado en el selector de semestre (D-2).
- RF-12: EL SISTEMA solo dibuja la respuesta de la última petición hecha; CUANDO cambian el modo, la selección o el semestre, cancela la petición en curso y descarta cualquier respuesta que llegue de una petición anterior, sea de comparación o de Medellín con semestre (D-8).

### URL

- RF-13: CUANDO la página se monta, EL SISTEMA toma la selección leída de la URL. MIENTRAS se muestra el esqueleto (RF-6 de la 003), el selector se muestra deshabilitado, sin casillas marcadas ni etiquetas, igual en el HTML del servidor y en el primer render del cliente.
- RF-14: SI al montar o al cambiar la URL (RF-16) la URL de `/` no es limpia, ENTONCES EL SISTEMA usa la selección leída (sin repetidos, ids fuera del catálogo ni trozos vacíos, en su orden) y reescribe la URL limpia sin recargar la página y reemplazando la entrada del historial; si la selección leída queda vacía, la URL queda `/` sin parámetro `eps` (D-3).
- RF-15: CUANDO la selección cambia por una acción de la persona, EL SISTEMA reescribe la URL de `/` sin recargar la página: con selección no vacía, `eps=` y los `epsId` en minúsculas y en el orden de la selección unidos por una coma literal (por ejemplo `/?eps=savia,sura`); con selección vacía, sin parámetro `eps`. Conserva los demás parámetros y el fragmento tal cual y reemplaza la entrada actual del historial (S-3, D-12).
- RF-16: CUANDO la URL de `/` cambia sin acción del selector (navegación del navegador o un enlace interno como el de la 005 o la acción del chat de la 006), EL SISTEMA toma la nueva selección leída de la URL y actúa como en RF-9 a RF-11.
- RF-17: EL SISTEMA no guarda la selección ni la comparación en `localStorage` ni en otro almacenamiento del navegador; la URL es su única memoria.

### Habilitación mientras el back despierta

- RF-18: MIENTRAS la comparación no está habilitada, EL SISTEMA muestra deshabilitados las casillas, los botones X de las etiquetas y el botón "Comparar EPS".
- RF-19: MIENTRAS la comparación no está habilitada y la selección está vacía, EL SISTEMA muestra junto al selector (en la barra lateral y junto al botón en celular), como texto visible en el flujo de la página, "Podrás comparar EPS cuando conectemos con los datos." (D-13).
- RF-20: MIENTRAS la comparación no está habilitada y la selección no está vacía, EL SISTEMA muestra sus etiquetas (deshabilitadas), dibuja la copia en uso de Medellín y, en el mismo lugar y en lugar del texto de RF-19, muestra como texto visible en el flujo "La comparación aparecerá cuando conectemos con los datos." (D-4, D-13).
- RF-21: CUANDO la comparación pasa a estar habilitada y la selección no está vacía, EL SISTEMA hace la petición de comparación sin que la persona tenga que volver a elegir ni pulsar ningún botón (D-4).
- RF-21a: MIENTRAS la comparación está habilitada, EL SISTEMA no muestra el texto de RF-19 ni el de RF-20; nunca muestra los dos a la vez (D-13).

### Panel inferior (celular)

- RF-22: CUANDO la persona activa "Comparar EPS", EL SISTEMA abre el panel inferior como diálogo modal con el título "Comparar EPS", la lista de casillas y un botón "Cerrar", y lleva el foco a la primera casilla.
- RF-22a: MIENTRAS el panel inferior está abierto, EL SISTEMA lo muestra pegado al borde inferior, con fondo `#FFFFFF`, un alto máximo del 60 % del alto de la ventana y desplazamiento interno si su contenido no cabe, y detrás un fondo oscuro translúcido que cubre la página (D-10).
- RF-23: CUANDO la persona marca o desmarca una casilla en el panel inferior, EL SISTEMA aplica el cambio de inmediato como en RF-7 a RF-9, sin cerrar el panel. El panel no tiene botón para confirmar ni para descartar cambios: "Cerrar" solo lo cierra y conserva la selección (D-5).
- RF-24: CUANDO la persona activa "Cerrar", pulsa Escape o toca fuera del panel, EL SISTEMA cierra el panel y devuelve el foco al botón "Comparar EPS".
- RF-25: MIENTRAS el panel inferior está abierto, EL SISTEMA mantiene el foco del teclado dentro del panel y no deja desplazar la página que queda detrás.
- RF-26: CUANDO el ancho de la ventana pasa a ser de al menos 1024 px con el panel abierto, EL SISTEMA cierra el panel, quita el fondo oscuro y el bloqueo de desplazamiento, y muestra la barra lateral con la misma selección (D-9).

### Semestre en modo comparación

- RF-27: MIENTRAS la página está en modo comparación, EL SISTEMA mantiene el selector de semestre de la 003 con sus mismas opciones y reglas de habilitación (RF-20 y RF-21 de la 003), y CUANDO la persona elige un semestre, cancela la petición en curso y hace la petición de comparación con la selección y ese semestre en lugar de `GET /panorama/medellin` (D-2, D-8; reemplaza RF-22 y RF-24 de la 003 en este modo).
- RF-28: CUANDO la persona elige en modo comparación el semestre igual a `data.semestre` de la copia en uso, EL SISTEMA descarta el semestre elegido y hace la petición de comparación sin `semestre` (reemplaza RF-23 de la 003 en este modo).
- RF-28a: MIENTRAS la página está en modo comparación con una comparación dibujada, EL SISTEMA muestra seleccionado en el selector de semestre el `data.semestre` de la comparación mostrada; MIENTRAS la comparación carga o falló, muestra seleccionado el semestre elegido o, si no hay, el `data.semestre` de la copia en uso. SI el semestre seleccionado no está entre las opciones, ENTONCES lo muestra igual al inicio de la lista (RF-20 de la 003) (D-6).

### Carga, error y vacío

- RF-29: MIENTRAS la petición de comparación está en curso, EL SISTEMA muestra como encabezado de nivel 1 el texto fijo "Comparación de EPS", el selector de EPS, el selector de semestre y, en lugar del resumen y de cada bloque, el esqueleto de la 003 (RF-28 de la 003), marcado como ocupado y sin cifras del panorama anterior. CUANDO la comparación llega y se dibuja (RF-10), el encabezado de nivel 1 pasa a ser `data.titulo` de la respuesta (precisa RF-2 y RF-28 de la 003 en este modo).
- RF-30: SI la petición de comparación termina con un error tipado distinto de `cancelada` o con una respuesta sin forma válida de copia, ENTONCES EL SISTEMA muestra como encabezado "Comparación de EPS" y, en lugar del resumen y de los bloques, el mensaje "No pudimos cargar la comparación." con un botón "Reintentar"; el selector de EPS y el de semestre siguen habilitados (reemplaza RF-29 de la 003 en este modo).
- RF-31: CUANDO la persona activa "Reintentar" en modo comparación, EL SISTEMA repite la petición de comparación con la misma selección y el mismo semestre elegido (o sin `semestre` si no hay), y vuelve al estado de RF-29; CUANDO lo activa en modo Medellín, repite `GET /panorama/medellin?semestre={elegido}` como en RF-30 de la 003 (reemplaza RF-30 de la 003 en modo comparación) (D-8).
- RF-32: SI la petición de comparación termina en `cancelada`, ENTONCES EL SISTEMA no muestra ningún error por ella.
- RF-33: EL SISTEMA aplica a la respuesta de comparación los mismos estados de la 003 por bloque: cifra nula como "menos de 5 reclamos" (RF-32 de la 003), `variacion` nula (RF-33), lista vacía con "No hay datos para este semestre." (RF-34), series no alineadas en tabla (RF-42) y `epsId` sin color en gris de Medellín (RF-39).
- RF-34: MIENTRAS la página está en modo comparación, EL SISTEMA sigue mostrando el aviso de conexión de la 003 según el estado del back y la copia en uso (RF-12 a RF-19 de la 003), sin cambiar sus textos.

### Accesibilidad y adaptación

- RF-35: EL SISTEMA agrupa las casillas en un grupo con nombre accesible "Comparar EPS" (`fieldset` y `legend` o equivalente) y oculta a las tecnologías de apoyo las muestras de color, porque el nombre de la EPS ya está en el texto.
- RF-36: CUANDO la persona quita una EPS con la X de su etiqueta, EL SISTEMA lleva el foco a la X de la etiqueta siguiente, o a la anterior si era la última, o, si ya no quedan etiquetas, al primer control del selector (primera casilla en escritorio, botón "Comparar EPS" en celular).
- RF-37: EL SISTEMA da a cada control nuevo (casillas, X de etiquetas, "Comparar EPS", "Cerrar", "Reintentar" de RF-30) un indicador de foco visible, un objetivo táctil de al menos 44 × 44 px y uso completo con teclado.
- RF-38: EL SISTEMA escribe los textos del selector, las etiquetas y el panel en neutros con contraste de al menos 4,5:1; los colores de EPS solo aparecen en las muestras, nunca en texto, y las muestras tienen contraste de al menos 3:1 con su fondo, que es `#FFFFFF` en la barra lateral, las etiquetas y el panel inferior (D-10).
- RF-39: MIENTRAS el ancho de la ventana es de 375 px, 768 px o 1280 px, con cero, una o las seis EPS elegidas, EL SISTEMA muestra `/` sin desplazamiento horizontal y con texto de cuerpo de al menos 16 px en celular; las etiquetas pasan a la línea siguiente cuando no caben.
- RF-40: MIENTRAS el sistema o el navegador prefieren el modo oscuro, EL SISTEMA muestra el selector, las etiquetas y el panel inferior con los mismos fondos claros y textos oscuros que en modo claro (RF-53 de la 003).
- RF-41: CUANDO empieza una petición de comparación (incluido "Reintentar"), EL SISTEMA escribe en la región de estado de la 003 el texto fijo "Cargando comparación"; CUANDO la comparación se dibuja, "Comparación lista"; CUANDO falla (RF-30), "No pudimos cargar la comparación". No escribe cifras, nombres de EPS ni el título, y no escribe nada por una petición `cancelada` (D-11).

## Requisitos no funcionales

- RNF-1: El front no calcula ni formatea cifras (principio 3; RNF-1 de la 003). Las búsquedas de RNF-1 de la 003 siguen valiendo sin coincidencias nuevas, con una sola excepción: el módulo que lee y escribe `?eps=` puede usar `.filter(` o equivalentes porque opera con identificadores de la URL, no con cifras del back; el revisor acepta coincidencias solo ahí.
- RNF-2: Solo `src/lib/api-client.ts` hace `fetch` y solo `src/lib/cache-medellin.ts` toca `localStorage` (RNF-2 de la 003). La página usa `compararEps` sin cambiar su firma ni la de `obtenerPanoramaMedellin`; no cambia `api-client.ts`, `cache-medellin.ts`, `estado-back.ts`, `useEstadoBack.ts` ni el respaldo.
- RNF-3: La lógica de la selección (lectura y escritura de la URL, limpieza de D-3 y D-12, habilitación, petición, un solo estado y un solo `AbortController` compartidos con el semestre de Medellín (D-8), cancelación, descarte de respuestas viejas, relación con el semestre elegido, cargando y error) vive en hooks o módulos puros en `src/hooks/` y `src/lib/` y se prueba con Vitest. Los componentes del selector solo dibujan lo que reciben.
- RNF-4: Los componentes de bloques de la 003 (`BloquesPanorama`, `TarjetaIndicador`, `GraficoRanking`, `GraficoTendencia`, `ListaMotivos`, `RepartoRiesgo`) se reutilizan sin cambiar sus props (RNF-5 de la 003).
- RNF-5: La URL se lee solo después de montar, de modo que el HTML del servidor y el primer render del cliente coinciden (RF-13). `pnpm build` termina sin errores y la consola queda sin errores ni advertencias de hidratación al cargar `/` y `/?eps=savia,sura` a 375 × 812, 768 × 1024 y 1280 × 800.
- RNF-6: Sin dependencias nuevas: el panel inferior y la barra lateral se hacen con HTML, `<dialog>` o equivalente propio y Tailwind.
- RNF-7: TypeScript estricto, sin `any`, `as` para forzar tipos de la respuesta ni `@ts-ignore`; los tipos salen de `src/lib/tipos-api.ts`.
- RNF-8: Identificadores de negocio en español sin tildes (`seleccionEps`, `SelectorEps`); textos de interfaz en español.

## Casos límite

- **Hoy, sin back ni variable (S-2):** estado `sin-conexion`, selector y botón deshabilitados (RF-18) con el texto de RF-19. Con `/?eps=savia` se ven la etiqueta deshabilitada, la copia de Medellín y solo el texto de RF-20, sin el de RF-19; no hay petición.
- **Enlace compartido con el back dormido:** se ve Medellín con las etiquetas y el texto de RF-20; al pasar a `listo`, se pide la comparación sola (RF-21, D-4).
- **Medellín con semestre elegido cargando y la persona marca una EPS:** se cancela la petición de Medellín y se pide la comparación con ese semestre; si la respuesta de Medellín llega tarde, se descarta y no se dibuja (RF-9, RF-12, D-8).
- **"Reintentar" tras un error:** en modo comparación repite la comparación; en modo Medellín, el semestre de Medellín (RF-31).
- **Estado `listo` con copia de ejemplo (falló la actualización de Medellín):** la comparación sí se habilita (definición de comparación habilitada); el selector de semestre sigue deshabilitado (RF-21 de la 003), así que la petición va sin `semestre`.
- **Marcar varias casillas rápido:** cada cambio cancela la petición anterior y solo se dibuja la última selección (RF-9, RF-12); las cancelaciones no muestran error (RF-32).
- **Quitar la última EPS con una petición en curso:** se cancela y se dibuja la copia de Medellín sin llamar al back (RF-11).
- **`/?eps=` vacío, `/?eps=,,`, `/?eps=savia,savia`, `/?eps=foo,sura` o `/?eps=sura,,savia`:** la URL se reescribe como `/`, `/`, `/?eps=savia`, `/?eps=sura` y `/?eps=sura,savia` (RF-14, D-3).
- **`/?eps=Savia`, `/?eps=savia, sura`, `/?eps=savia%2Csura`, `/?eps=savia&eps=sura` y `/?eps=medellin`:** la URL se reescribe como `/?eps=savia`, `/?eps=savia,sura`, `/?eps=savia,sura`, `/?eps=savia` y `/` (RF-14, D-12).
- **`/?eps=sura&x=1#ranking`:** la URL ya está limpia; al marcar `savia` pasa a `/?eps=sura,savia&x=1#ranking`, conservando `x` y el fragmento (RF-15, D-12).
- **`/?eps=foo` con el back dormido:** la selección leída queda vacía, la URL pasa a `/` y se ve Medellín con el texto de RF-19, no el de RF-20.
- **Quitar la última EPS con un semestre elegido:** se descarta el semestre elegido y se dibuja la copia en uso sin llamar al back (RF-11, D-2).
- **Cerrar el panel inferior:** la selección hecha dentro del panel se conserva; no hay forma de deshacerla salvo desmarcar (RF-23, D-5).
- **Las seis EPS elegidas:** seis etiquetas que pasan de línea a 375 px sin scroll horizontal (RF-39); la petición lleva los seis ids (el back acepta de 1 a 6).
- **El back responde 400 (id desconocido que se coló) o 404 (semestre que ya no publica):** mensaje de RF-30 con "Reintentar".
- **La copia en uso cambia en modo comparación (actualización de la 002):** la comparación mostrada no cambia; solo se actualizan las opciones del selector de semestre (RF-27 de la 003). Si la nueva copia trae como `data.semestre` el semestre elegido, este se descarta (RF-26 de la 003) sin nueva petición, porque la comparación mostrada ya es de ese semestre.
- **Respuesta de comparación con `meta.datosHasta = "ejemplo"`:** se muestra el aviso de ejemplo (RF-10 de la 003), porque se evalúa sobre el panorama mostrado.
- **Navegar a `/sobre` y volver con "Atrás":** la URL trae `?eps=` y la selección se restaura (RF-16).
- **Pasar de menos de 1024 px a 1024 px o más con el panel abierto:** el panel y el fondo oscuro se cierran, la página vuelve a desplazarse y la barra lateral muestra la misma selección (RF-26, D-9).
- **Tableta a 768 px:** se usa el botón "Comparar EPS" y el panel inferior, sin desplazamiento horizontal (RF-3, RF-39, D-9).
- **Panel inferior en una pantalla baja (por ejemplo 375 × 600):** el panel ocupa como máximo el 60 % del alto y las casillas se desplazan dentro (RF-22a, D-10).
- **Comparación cuyo `data.semestre` no está entre las opciones de la copia:** el selector de semestre lo muestra seleccionado al inicio de la lista (RF-28a, D-6).
- **Cambios rápidos de selección:** la región de estado puede anunciar "Cargando comparación" varias veces, pero solo anuncia "Comparación lista" o el error de la última petición (RF-12, RF-41).
- **JavaScript desactivado:** solo el esqueleto de la 003 con el selector deshabilitado (RF-13).

## Fuera de alcance

- Resaltar en el ranking las EPS elegidas con el campo `elegida` de `PosicionRanking` (se puede pedir con `/sdd-change`).
- Botón "Quitar todas" o "Ver Medellín".
- Guardar el semestre elegido en la URL (`?semestre=`); sigue en memoria como decidió la 003 (D-5 de la 003).
- Enlaces del ranking a la ficha y botón "Comparar con otras" de la ficha (spec 005).
- Enviar la selección al chat (`epsSeleccionadas`) y aplicar la `accion` `comparar` (spec 006).
- Cambiar la capa de datos de la 002, el contrato o los componentes de bloques de la 003.
- Ajustes del prototipo aprobado (S-1).

## Criterios de finalización

- `pnpm lint && pnpm typecheck && pnpm test && pnpm build` sin errores, con el back apagado y sin `NEXT_PUBLIC_API_URL`.
- `pnpm test` cubre la lectura y escritura de `?eps=`: orden, coma literal, vacío, cada URL no limpia de los casos límite y, como mínimo, `?eps=Savia` → `savia`, `?eps=savia, sura` → `savia,sura`, `?eps=savia%2Csura` → `savia,sura`, `?eps=savia&eps=sura` → `savia`, `?eps=medellin` → vacía, y conservación de otros parámetros y del fragmento (RF-14, RF-15, D-12).
- `pnpm test` cubre la habilitación y sus textos: selección vacía muestra solo el texto de RF-19; selección no vacía muestra solo el de RF-20; habilitada no muestra ninguno (RF-18 a RF-21a, D-13).
- `pnpm test` cubre la petición con la selección en orden (RF-9), volver a Medellín sin petición y sin semestre elegido (RF-11), la petición automática al pasar a `listo` (RF-21), y cargando, error y reintento (RF-29 a RF-31).
- `pnpm test` cubre el estado único (RF-12, D-8): dos cambios de selección seguidos solo dibujan la última respuesta; Medellín con semestre elegido en curso, marcar una EPS y resolver después la respuesta de Medellín no la dibuja, y la comparación se pide con ese semestre; quitar la última EPS con una comparación en curso no dibuja su respuesta; "Reintentar" en modo comparación llama a `compararEps` y en modo Medellín a `obtenerPanoramaMedellin` con el semestre elegido (RF-31).
- `pnpm test` cubre el semestre en modo comparación: elegir un semestre pide `compararEps` con él (RF-27); elegir el de la copia lo descarta y pide sin `semestre` (RF-28); con la comparación dibujada el selector muestra su `data.semestre`, y mientras carga, el elegido o el de la copia (RF-28a, D-6).
- `pnpm test` cubre la región de estado: "Cargando comparación" al pedir, "Comparación lista" al dibujar, "No pudimos cargar la comparación" al fallar y nada por `cancelada` (RF-41, D-11).
- Las búsquedas de RNF-1 y RNF-2 dan lo indicado.
- Con `pnpm dev` y Chrome DevTools a 375 × 812, 768 × 1024 y 1280 × 800, con un `fetch` falso o un back local: capturas de `/` sin selección, con `/?eps=savia,sura` y con las seis EPS; barra lateral a 1280 px, botón y panel inferior abierto a 375 y 768 px (alto máximo del 60 %, fondo oscuro detrás, panel blanco); consola sin errores ni advertencias de hidratación; `document.documentElement.scrollWidth <= innerWidth` en `true` (RF-2, RF-3, RF-5, RF-22a, RF-39, RNF-5).
- Con el panel abierto a 1023 px, cambiar el ancho a 1024 px: el panel y el fondo oscuro desaparecen, la página se desplaza y la barra lateral muestra la misma selección (RF-26, D-9).
- Contraste de cada muestra de color sobre `#FFFFFF` de al menos 3:1, medido en la barra lateral y en el panel inferior (RF-38, D-10).
- Con el back apagado: `/?eps=savia` muestra Medellín, la etiqueta deshabilitada y solo el texto de RF-20, sin petición en la pestaña Red; `/` muestra solo el texto de RF-19.
- Recorrido con teclado: casillas, X de etiquetas con el foco de RF-36, panel inferior con foco atrapado, Escape y retorno del foco (RF-22 a RF-25, RF-36, RF-37); revisión del árbol de accesibilidad (RF-35) y de la región de estado tras cargar una comparación (RF-41).
- Emulando `prefers-color-scheme: dark`: selector, etiquetas y panel siguen claros (RF-40).

## Decisiones tomadas

José, por Camila, resolvió las dudas P-1 a P-5 el 3 de diciembre de 2026, todas con la opción recomendada:

- **D-1.** La lista de EPS del selector es un catálogo fijo en el front con los seis `epsId` de `eps-colores.ts` y sus nombres; funciona sin back y con el respaldo (Definiciones, RF-1). Descartados: tomarla de `data.ranking` de la copia en uso, o mezclar catálogo fijo y nombres del ranking.
- **D-2.** La comparación usa el semestre elegido si lo hay; elegir un semestre en modo comparación pide la comparación de ese semestre; al quitar la última EPS se descarta el semestre elegido y se dibuja la copia de Medellín sin llamar al back (RF-11, RF-27, RF-28). Descartados: conservar el semestre y pedir `/panorama/medellin?semestre=`, o comparar siempre el último semestre con el selector deshabilitado.
- **D-3.** En `?eps=` se descartan los trozos vacíos, los ids fuera del catálogo y los repetidos; se usa el resto en su orden y se reescribe la URL limpia (Definiciones, RF-14). Descartados: enviar los ids desconocidos al back y mostrar su error 400, o ignorar todo el parámetro.
- **D-4.** Con `?eps=` en el enlace mientras el back despierta o no conecta: Medellín, etiquetas deshabilitadas y el aviso "La comparación aparecerá cuando conectemos con los datos."; la comparación se pide sola al pasar a `listo` (RF-20, RF-21). Descartados: exigir volver a elegir o pulsar un botón, o mostrar el esqueleto hasta conectar.
- **D-5.** En el panel inferior del celular cada casilla aplica al instante; no hay botón "Ver comparación" y "Cerrar" solo cierra (RF-23, RF-24). Descartado: aplicar los cambios al confirmar.

Hallazgos del revisor resueltos el 3 de diciembre de 2026, todos con la opción recomendada (H-1 y H-2 por José; el resto, delegado por José en el orquestador):

- **D-6 (H-1).** En modo comparación el selector de semestre muestra el `data.semestre` de la comparación dibujada; mientras carga o falla, el semestre elegido o el de la copia; elegir el de la copia sigue descartando el elegido (RF-28, RF-28a).
- **D-7 (H-2).** La spec declara qué RF de la 003 reemplaza o precisa en modo comparación: RF-2, RF-22, RF-23, RF-24, RF-29 y RF-30 (Contexto, RF-27 a RF-31).
- **D-8 (H-3).** Un solo estado y un solo `AbortController` para la petición de Medellín con semestre y la de comparación; cambiar de modo, de selección o de semestre cancela lo anterior y se descarta toda respuesta que no sea la última pedida. "Reintentar" repite la comparación en modo comparación y el semestre de Medellín en modo Medellín (Definiciones, RF-9, RF-11, RF-12, RF-27, RF-31, RNF-3).
- **D-9 (H-4).** Umbral provisional en el breakpoint `lg` de Tailwind (1024 px): barra lateral desde ahí, botón y panel inferior por debajo; la verificación visual incluye 768 px y RF-26 se prueba cruzando 1024 px. Se revisa al aprobar el prototipo (S-1) (RF-2, RF-3, RF-26, RF-39).
- **D-10 (H-5).** Panel inferior con fondo `#FFFFFF`, alto máximo del 60 % de la ventana, desplazamiento interno y fondo oscuro translúcido detrás; el contraste de las muestras se mide sobre `#FFFFFF` (RF-22a, RF-25, RF-38).
- **D-11 (H-6).** La región de estado de la 003 anuncia textos fijos sin cifras: "Cargando comparación", "Comparación lista" y "No pudimos cargar la comparación" (RF-41).
- **D-12 (H-7).** Normalización de `?eps=`: solo la primera aparición de `eps`, `%2C` como coma, sin espacios alrededor, en minúsculas, sin `medellin` ni otros ids fuera del catálogo; se conservan los demás parámetros y el fragmento (Definiciones, RF-14, RF-15).
- **D-13 (H-8).** Con la comparación no habilitada, el texto "Podrás comparar EPS cuando conectemos con los datos." solo aparece con selección vacía; con selección no vacía lo reemplaza "La comparación aparecerá cuando conectemos con los datos."; nunca los dos a la vez (RF-18 a RF-21a).
- **Menor.** Con la comparación dibujada el encabezado de nivel 1 pasa de "Comparación de EPS" a `data.titulo` (RF-29, RF-10).

## Dudas abiertas

(ninguna)
