# Spec 005 — Ficha de EPS
Estado: implementada
Responsable: Camila (redacta José) · Repositorio: CatedraTI_Mi_Eps_Web · Depende de: 003-panorama-medellin (y 002; usa el catálogo y `?eps=` de la 004)

## Contexto y objetivo

Hoy no existe `/eps/[epsId]` (ruta acordada en `MEMORY.md` y `docs/proyecto/arquitectura.md`). Esta spec crea la ficha de una EPS como dice `docs/diseno.md`: frase resumen, tendencia mensual, motivos generales y específicos, riesgo y un enlace "Comparar con otras". Un `epsId` que no está en el catálogo muestra una página "no encontrada" en español con salidas útiles. El nombre de cada EPS en el ranking de `/` pasa a ser un enlace a su ficha.

Lo que ya existe y no se rediseña:
- Cliente (002): `obtenerFicha(epsId, semestre?, signal?)` en `src/lib/api-client.ts` → `ResultadoApi<FichaEpsResponse>`; nunca lanza.
- Estado del back (002): `useEstadoBack()` y `useCopiaLeida()` (página montada). La ficha no se guarda en ningún almacenamiento.
- Panorama (003): `BloquePanorama`, `GraficoTendencia`, `ListaMotivos`, `RepartoRiesgo`, `AvisoConexion`, `AvisoEjemplo`, `RegionEstado`, `useAnuncioEstado`, esqueletos y `src/lib/panorama-vista.ts`.
- Comparación (004): catálogo fijo `src/lib/catalogo-eps.ts` (`CATALOGO_EPS`, `esIdEps`, `nombreEps`) y la selección en `?eps=` de `/` (RF-14 a RF-16 de la 004).

Reglas que no se rediscuten:
- `GET /eps/{epsId}?semestre=` → `FichaEpsResponse` con `data.epsId`, `nombre`, `resumen`, `semestre`, `semestreBase`, `semestresDisponibles`, `indicadores`, `serie`, `motivos`, `motivosEspecificos` y `riesgo`, y `meta`; errores 400 y 404 (`arquitectura.md`, Endpoints; `contrato/openapi.provisional.json`).
- El back entrega todo calculado y formateado; el front no calcula, no filtra, no ordena ni formatea cifras (constitución, principio 3).
- Las peticiones que dependen del back esperan a que responda (`arquitectura.md`, "Caché en el navegador y arranque", paso 3; D-4 de la 004).

**Supuesto S-1.** El prototipo aún no está aprobado; textos, orden de los bloques y la página "no encontrada" se ajustan con `/sdd-change` si cambia.

**Supuesto S-2.** El back no está desplegado (MEMORY): hoy el estado es `sin-conexion` y la ficha muestra el texto de espera (RF-8). Las respuestas se prueban con un `fetch` falso o un servidor falso.

## Usuarios

- **Persona afiliada en Medellín**, sobre todo en celular: quiere ver en detalle por qué reclaman a su EPS y compararla con otras.
- **Persona que comparte un enlace** a la ficha (`/eps/savia`) o lo escribe mal (`/eps/savi`).
- **Equipo del front:** la 006 usará `/eps/{epsId}` para la `accion` `ver-ficha` del chat.

## Historias de usuario

- HU-1. Como persona afiliada, quiero abrir la ficha de mi EPS desde el ranking, para ver su resumen, tendencia, motivos y riesgo.
- HU-2. Como persona afiliada, quiero pasar de la ficha a comparar esa EPS con otras con un solo toque.
- HU-3. Como persona con un enlace equivocado, quiero una página clara que me lleve a una ficha válida o al panorama.
- HU-4. Como persona afiliada, quiero entender qué pasa si la app aún no conecta con los datos.

## Definiciones

- **EPS de la ficha:** el `epsId` del segmento de la URL, válido si coincide exactamente (mismas minúsculas y guiones) con un `epsId` del catálogo de la 004. `medellin` no es válido.
- **Ficha habilitada:** la página está montada (`useCopiaLeida()` en `true`) y el estado del back es `listo`.
- **Petición de la ficha:** `obtenerFicha(epsId, undefined, signal)`, siempre sin `semestre` (el back usa el último; D-5).
- **Ficha válida:** respuesta que es un objeto con `data` objeto (con `resumen` y `semestre` de tipo texto) y `meta` objeto (con `datosHasta` de tipo texto).
- **Cifra nula, bloque, línea de fuente, región de estado, copia de ejemplo:** como en la 003.

## Requisitos funcionales (EARS)

### Ruta y página no encontrada

- RF-1: EL SISTEMA prerenderiza en el build una página `/eps/{epsId}` por cada EPS del catálogo (seis).
- RF-2: SI la EPS de la ficha no es válida, ENTONCES EL SISTEMA muestra, dentro del encabezado común y sin llamar al back, la página "no encontrada" de la ficha: encabezado de nivel 1 "No encontramos esa EPS", el texto "Revisa el enlace o elige una de estas EPS:", una lista de seis enlaces a `/eps/{epsId}` con el nombre del catálogo, en el orden del catálogo, y un enlace "Ver el panorama de Medellín" a `/` (D-2).
- RF-3: EL SISTEMA pone como título del documento de cada ficha válida "{nombre del catálogo} · Mi EPS en cifras".

### Encabezado de la ficha

- RF-4: EL SISTEMA muestra como encabezado de nivel 1 el nombre del catálogo de la EPS, igual en el HTML del servidor, en la hidratación y en todos los estados.
- RF-5: EL SISTEMA muestra después del encabezado de nivel 1 un enlace "Comparar con otras" a `/?eps={epsId}`, disponible en todos los estados. Al seguirlo, `/` toma esa selección como en RF-16 de la 004 y reemplaza la que hubiera (D-4).

### Carga y estados

- RF-6: MIENTRAS la página no está montada o el estado del back es `conectando`, EL SISTEMA muestra en lugar del contenido de la ficha el esqueleto de bloques de la 003, marcado como ocupado y con el texto para lectores "Cargando la ficha…".
- RF-7: MIENTRAS la página está montada y el estado del back no es `listo`, EL SISTEMA muestra el aviso de conexión de la 003: con `conectando`, "Conectando con los datos… {contador} s"; con `sin-conexion`, "No pudimos conectar con los datos." y "Reintentar" si hay URL base, sin mencionar ninguna copia guardada.
- RF-8: MIENTRAS la página está montada y el estado del back es `sin-conexion`, EL SISTEMA muestra el texto "La ficha aparecerá cuando conectemos con los datos." en lugar del esqueleto y no hace la petición de la ficha.
- RF-9: CUANDO la ficha pasa a estar habilitada, EL SISTEMA hace la petición de la ficha sin que la persona pulse nada (D-1).
- RF-10: MIENTRAS la petición de la ficha está en curso, EL SISTEMA muestra el esqueleto de RF-6.
- RF-11: CUANDO la petición responde con una ficha válida, EL SISTEMA muestra `data.resumen` como párrafo bajo el encabezado de nivel 1 y los bloques de RF-14.
- RF-12: SI la petición termina con un error tipado distinto de `cancelada` (incluidos 400 y 404 del back) o con una respuesta que no es una ficha válida, ENTONCES EL SISTEMA muestra "No pudimos cargar la ficha." con un botón "Reintentar"; CUANDO la persona lo activa, repite la petición y vuelve a RF-10.
- RF-13: CUANDO la página se desmonta o cambia la EPS de la ficha con una petición en curso, EL SISTEMA la cancela y descarta su respuesta; una petición `cancelada` no muestra error.

### Bloques

- RF-14: CUANDO la ficha válida se dibuja, EL SISTEMA muestra, en este orden, cuatro bloques de la 003 (`BloquePanorama`) con encabezado de nivel 2: "Tendencia mensual" (`GraficoTendencia` con `data.serie` como única serie), "Motivos generales" (`ListaMotivos` con `data.motivos`), "Motivos específicos" (`ListaMotivos` con `data.motivosEspecificos`) y "Reclamos por nivel de riesgo" (`RepartoRiesgo` con `data.riesgo`). En motivos y riesgo, el subtítulo de la serie es `data.nombre`.
- RF-15: EL SISTEMA muestra bajo cada bloque la línea de fuente de la 003 con `data.semestre` de la ficha ("Fuente: Supersalud y ADRES · Semestre {semestre}"), o "Cifras de ejemplo, no son datos reales" si `meta.datosHasta` es "ejemplo".
- RF-16: EL SISTEMA aplica a la ficha los estados por bloque de la 003: cifra nula como "menos de 5 reclamos"; lista vacía o ausente, y `serie` ausente o sin puntos, como "No hay datos para este semestre."; serie no alineada como tabla.
- RF-17: SI `meta.datosHasta` de la ficha es "ejemplo", ENTONCES EL SISTEMA muestra el aviso de ejemplo de la 003 (`AvisoEjemplo`).

### Enlaces desde el ranking

- RF-18: EL SISTEMA muestra en el ranking de `/` (modo Medellín y modo comparación) "{posicion}. {nombre}" de cada EPS cuyo `epsId` está en el catálogo como enlace a `/eps/{epsId}`, con nombre accesible que empieza por ese mismo texto y termina en ", ver ficha"; un `epsId` fuera del catálogo se muestra como texto sin enlace (D-3).
- RF-19: CUANDO la persona sigue un enlace del ranking, EL SISTEMA no cambia la selección de `?eps=`; CUANDO vuelve con "Atrás", `/` muestra la misma selección (RF-16 de la 004).

### Accesibilidad y adaptación

- RF-20: EL SISTEMA anuncia en una región de estado los cambios del estado del back como en la 003 (`useAnuncioEstado`), sin cifras ni nombres.
- RF-21: EL SISTEMA da a cada enlace y botón nuevo (enlaces del ranking, "Comparar con otras", "Reintentar" de RF-12, enlaces de RF-2) foco visible, objetivo táctil de al menos 44 px de alto y uso completo con teclado.
- RF-22: MIENTRAS el ancho de la ventana es de 375 px o de 1280 px, EL SISTEMA muestra la ficha y la página "no encontrada" sin desplazamiento horizontal, con texto de cuerpo de al menos 16 px, textos en neutros con contraste de al menos 4,5:1 y los mismos colores claros con el modo oscuro del sistema (RF-53 de la 003).

## Requisitos no funcionales

- RNF-1: El front no calcula ni formatea cifras. Las búsquedas de RNF-1 de la 003 siguen sin coincidencias nuevas. Adaptar `data.motivos`, `data.motivosEspecificos`, `data.riesgo` y `data.serie` a la forma de lista por serie que reciben los componentes de la 003 solo reacomoda objetos, sin tocar cifras.
- RNF-2: Solo `src/lib/api-client.ts` hace `fetch` y solo `src/lib/cache-medellin.ts` toca `localStorage`. No cambian `api-client.ts`, `cache-medellin.ts`, `estado-back.ts`, `useEstadoBack.ts`, `useCopiaLeida.ts`, `catalogo-eps.ts`, `seleccion-url.ts`, `url-navegador.ts` ni el respaldo.
- RNF-3: `BloquePanorama`, `GraficoTendencia`, `ListaMotivos`, `RepartoRiesgo`, `TarjetaIndicador` y `GraficoRanking` conservan sus props. `GraficoRanking` solo cambia el marcado del nombre (RF-18).
- RNF-4: La lógica de la petición, los estados y la validación vive en un hook (`src/hooks/`) y en módulos puros (`src/lib/`) probados con Vitest; los componentes solo dibujan.
- RNF-5: `pnpm build` termina sin errores con las seis fichas prerenderizadas; la consola queda sin errores ni advertencias de hidratación en `/eps/savia` y `/eps/foo` a 375 × 812 y 1280 × 800.
- RNF-6: Sin dependencias nuevas; TypeScript estricto, sin `any`, `as` para forzar tipos de la respuesta ni `@ts-ignore`; tipos de `src/lib/tipos-api.ts`.
- RNF-7: Identificadores de negocio en español sin tildes (`PanelFicha`, `useFicha`); textos de interfaz en español.

## Casos límite

- **Hoy, sin back ni variable (S-2):** `/eps/savia` muestra el título, "Comparar con otras", el aviso "No pudimos conectar con los datos." sin "Reintentar" y el texto de RF-8; no hay petición.
- **Back dormido:** esqueleto y "Conectando con los datos… N s"; al pasar a `listo`, la ficha se pide sola (RF-9).
- **`/eps/foo`, `/eps/medellin`, `/eps/Savia`, `/eps/savia%20`:** página "no encontrada" (RF-2), sin peticiones al back. El código HTTP lo decide Next (se espera 404); se anota en la verificación y no bloquea.
- **`/eps` sin id:** no es una ruta de esta spec; sigue la 404 general de Next (H-5 de la 001).
- **El back responde 404 o 400 para una EPS del catálogo, o una respuesta sin forma válida:** RF-12 con "Reintentar".
- **Pasar de una ficha a otra con la petición en curso:** se cancela la anterior y solo se dibuja la nueva (RF-13).
- **`motivosEspecificos` vacía, `riesgo` ausente o `serie` sin puntos:** solo ese bloque dice "No hay datos para este semestre." (RF-16).
- **Ficha con `meta.datosHasta = "ejemplo"`:** aviso de ejemplo y línea de fuente de ejemplo (RF-15, RF-17).
- **"Comparar con otras" con el back apagado:** `/?eps=savia` muestra Medellín, la etiqueta deshabilitada y "La comparación aparecerá cuando conectemos con los datos." (RF-20 de la 004).
- **Desde `/?eps=sura`, abrir la ficha de Savia en el ranking y pulsar "Comparar con otras":** `/` queda en `?eps=savia` (D-4). Con "Atrás" dos veces se vuelve a `/?eps=sura`.
- **Ranking de la copia de respaldo:** también enlaza a las fichas; sin back, la ficha muestra el texto de RF-8.
- **JavaScript desactivado:** título, "Comparar con otras" (enlace normal) y el esqueleto.

## Fuera de alcance

- Selector de semestre en la ficha (el contrato lo permite con `semestre` y `semestresDisponibles`; se pide con `/sdd-change`).
- Indicadores clave (`data.indicadores`): vienen en el contrato pero no están en `docs/diseno.md` ni en la petición (D-5).
- Guardar fichas en caché del navegador o pedirlas en el servidor.
- Normalizar el `epsId` de la ruta (mayúsculas, espacios) o redirigir.
- Cambiar la 404 general del sitio (sigue la de Next, H-5 de la 001).
- Resaltar `elegida` en el ranking y enlazar a la ficha desde otros bloques o desde las etiquetas de la 004.
- La `accion` `ver-ficha` del chat (006).

## Criterios de finalización

- `pnpm lint && pnpm typecheck && pnpm test && pnpm build` sin errores, con el back apagado y sin `NEXT_PUBLIC_API_URL`; la salida del build muestra `/eps/[epsId]` prerenderizada con rutas del catálogo (RF-1).
- `pnpm test` cubre: validación de la ficha y adaptadores (RNF-1); el hook sin petición mientras no está habilitada, la petición automática al pasar a `listo` sin `semestre`, lista, error, respuesta no válida, reintento y cancelación al cambiar de EPS (RF-8 a RF-13); el panel con título, enlace "Comparar con otras" a `/?eps=savia`, texto de espera, esqueleto, error, cuatro bloques y "menos de 5 reclamos" (RF-4 a RF-17); la página "no encontrada" con sus siete enlaces (RF-2); `generateStaticParams` con los seis ids (RF-1); y el ranking con enlace para ids del catálogo y sin enlace para otros (RF-18).
- Las búsquedas de RNF-1 y RNF-2 dan lo indicado.
- Chrome DevTools a 375 × 812 y 1280 × 800, con back apagado y con servidor falso: capturas de `/eps/savia` (espera, esqueleto, lista y error) y de `/eps/foo`; consola sin errores ni advertencias de hidratación; `scrollWidth <= innerWidth`; recorrido con teclado y árbol de accesibilidad; recorrido ranking → ficha → "Comparar con otras" → "Atrás" (RF-5, RF-19); modo oscuro emulado (RF-22).

## Decisiones tomadas

Tomadas por el planificador con base en los documentos; José las confirma al aprobar la spec:

- **D-1.** La ficha se pide en el cliente con `obtenerFicha` cuando el back está `listo`, sin caché; con el back apagado se ve el texto de espera (RF-8, RF-9). Descartados: pedirla en el servidor (el back duerme y el build no tiene URL), mostrar datos de la EPS sacados de la copia de Medellín (sería filtrar en el front) y guardar fichas en `localStorage` (no está en la arquitectura).
- **D-2.** El `epsId` se valida en el servidor contra el catálogo, con `notFound()` y una página "no encontrada" propia del segmento `/eps/[epsId]`, en español y con enlaces a las seis fichas y a `/` (RF-2). La 404 general sigue siendo la de Next (H-5 de la 001). Descartados: la 404 de Next (en inglés y sin salidas útiles) y redirigir a `/` (oculta el error del enlace).
- **D-3.** El enlace a la ficha va en el nombre de cada fila del ranking, dentro de `GraficoRanking` y sin cambiar sus props; no toca la selección de la 004 (RF-18, RF-19). Descartados: un botón aparte por fila (más objetivos táctiles en celular) y usar el clic para marcar la EPS en el selector (mezcla dos acciones).
- **D-4.** "Comparar con otras" lleva a `/?eps={epsId}` y reemplaza la selección anterior, como ya anunció la 004 (RF-5). Descartado: sumar la EPS a la selección vigente (la ficha no conoce la selección, que vive solo en la URL de `/`).
- **D-5.** Alcance literal de la petición y de `docs/diseno.md`: sin indicadores clave ni selector de semestre; la petición va sin `semestre`. Se agregan con `/sdd-change` si el equipo los quiere.

## Dudas abiertas

(ninguna)
