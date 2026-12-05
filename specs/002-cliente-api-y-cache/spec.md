# Spec 002 — Cliente de API y caché de Medellín
Estado: implementada
Responsable: José · Repositorio: CatedraTI_Mi_Eps_Web · Depende de: 001-base-front. *Cambio 2026-12-04:* ya no depende del contrato provisional; depende del contrato real versionado en `contrato/openapi.json` (D-7).

## Contexto y objetivo

> **Cambio 2026-12-04 (en borrador, pedido por José).** El back ya está desplegado en Render y publica su contrato en `https://catedrati-mi-eps-api.onrender.com/openapi.json`; José lo descargó a `contrato/openapi.json` (6 rutas, 32 esquemas). El front se construyó con el contrato provisional armado con los ejemplos de `docs/proyecto/arquitectura.md` (D-1, S-2) y no coincide con el real: cambian los nombres de casi todos los esquemas, varios campos (`mes` → `periodo`, `motivos` → `principales`, `niveles` → `clasificaciones`, `tasa` → `valor`, `mesDesde`/`mesHasta` → `periodo`), varias formas (`semestresDisponibles` pasa a `{ codigo, etiqueta }[]`; en la ficha, `indicadores[]` pasa a `indicador` y motivos y riesgo pasan a objetos de serie) y `/salud` ya no trae `data.datosHasta` (la versión llega en `meta.datosHasta`). Este cambio:
>
> 1. Reemplaza el contrato provisional por el contrato real y regenera los tipos desde él (RF-1 a RF-3 modificados, RF-44).
> 2. Lista todas las diferencias (tabla T-1) y pide que el front use los nombres reales y muestre los textos que ya manda el back (RF-45, RF-46, RF-49).
> 3. Toma la versión de los datos de `meta.datosHasta` de `/salud` (definición, RF-41 y RF-42 modificados).
> 4. Reemplaza el respaldo de ejemplo por una respuesta real de `GET /panorama/medellin` (RF-21 y RF-22 modificados, RF-47).
> 5. Fija que respaldo, copia guardada y back se ven igual: desaparecen `"ejemplo"` y su aviso (RF-48, D-6).
>
> El supuesto S-2 queda reemplazado por S-3. Las specs 003, 004, 005 y 007 quedan con alineaciones de texto pendientes (ver "Fuera de alcance").

Las pantallas del front (specs 003 a 007) necesitan pedir datos al back sin escribir `fetch` ni adivinar la forma de las respuestas, y la app debe mostrar el panorama de Medellín al instante aunque el back esté dormido (Render gratuito tarda cerca de un minuto en despertar) o apagado. Esta spec deja lista esa capa de datos, sin pantallas:

1. Los tipos del contrato generados con `pnpm gen:api` y versionados en el repositorio.
2. Una función tipada por endpoint, con tiempo límite, cancelación y errores tipados (incluido `application/problem+json`, RFC 9457).
3. La copia de Medellín en el navegador (`localStorage`, clave `mieps:medellin`) y la copia de respaldo incluida en el build.
4. El hook `useEstadoBack`: estado del back (`conectando`, `listo`, `sin-conexion`), contador, reintento y copia de Medellín en uso, que se actualiza cuando cambia `datosHasta`.

Contratos y reglas que ya fija `docs/proyecto/arquitectura.md` y no se rediscuten: rutas bajo `/api/v1`, JSON en camelCase, respuestas `{ data, meta }`, errores `application/problem+json`, `meta.datosHasta` como versión de los datos para la caché, orden de arranque caché → respaldo → `/salud` → `/panorama/medellin` si cambió la versión, y sin EPS elegidas se usa la copia de Medellín sin llamar al back (MEMORY).

**Supuesto S-1.** `NEXT_PUBLIC_API_URL` contiene la URL base completa del back, incluido `/api/v1` (arquitectura: "URL base en producción: `https://<servicio>.onrender.com/api/v1`"). Las rutas de esta spec se escriben relativas a esa base (`/salud`, `/panorama/medellin`…).

**Supuesto S-2.** El back aún no está desplegado ni publica `openapi.json` en `main` (`pnpm gen:api` sale hoy con HTTP 404). Por decisión registrada en `tareas/jose.md`, mientras no exista Render se usan los ejemplos de la arquitectura: el respaldo de Medellín se arma con esos ejemplos y con la forma del contrato provisional (D-1). Sus cifras son de ejemplo y no reales, y su `meta.datosHasta` es `"ejemplo"` (RF-22), de modo que en cuanto el back responda se reemplaza por una respuesta real de `/panorama/medellin`. *Reemplazado por S-3 en el cambio 2026-12-04.*

**Supuesto S-3 (cambio 2026-12-04).** El back está desplegado en `https://catedrati-mi-eps-api.onrender.com` y su `openapi.json`, copiado en `contrato/openapi.json`, es la fuente del contrato (constitución, principio 6). Sus rutas reales son `/api/v1/salud`, `/api/v1/panorama/medellin`, `/api/v1/panorama/comparacion`, `/api/v1/eps/{epsId}`, `/api/v1/metadatos` y `/api/v1/chat`; coinciden con las del cliente porque `NEXT_PUBLIC_API_URL` termina en `/api/v1` (S-1) y el cliente añade `/salud`, `/panorama/medellin`… El archivo `respaldo_panorama_medellin.json` de la raíz del repositorio es una respuesta real y completa de `GET /panorama/medellin` sin `semestre`, con `meta.datosHasta = "2026-06"`, y es la fuente del respaldo.

## Usuarios

- **Equipo del front** (Camila, José y los agentes): construye las pantallas de las specs 003 a 007 sobre estas funciones y este hook.
- **Persona afiliada en Medellín**: no ve nada nuevo en esta spec, pero de ella depende que vea Medellín al instante, con el back dormido o sin `localStorage`.

## Historias de usuario

- HU-1. Como desarrollador del front, quiero una función tipada por endpoint para pedir datos sin escribir `fetch` ni adivinar la forma de la respuesta.
- HU-2. Como desarrollador del front, quiero que cada fallo llegue con una categoría fija (tiempo agotado, cancelada, sin red, problema del back, respuesta inválida, petición inválida, sin configuración) para mostrar el estado correcto y el botón "Reintentar", y para distinguir una petición que cancelé yo de una que tardó demasiado.
- HU-3. Como desarrollador del front, quiero que los tipos salgan del contrato, y que el respaldo cumpla ese mismo tipo, para que un cambio de contrato rompa `pnpm typecheck` o las pruebas y no la pantalla.
- HU-4. Como persona afiliada, quiero ver el panorama de Medellín al abrir la app aunque el back esté dormido o apagado.
- HU-5. Como persona afiliada, quiero saber que la app está conectando y cuántos segundos lleva, para decidir si espero.
- HU-6. Como persona afiliada con un navegador que no deja guardar datos, quiero que la app funcione igual.
- HU-7 (cambio 2026-12-04). Como desarrollador del front, quiero que los tipos salgan del contrato real del back desplegado, para que las pantallas lean los campos que de verdad llegan y no los del ejemplo.
- HU-8 (cambio 2026-12-04). Como persona afiliada, quiero que las cifras que veo sin conexión sean reales y saber de qué semestre son.

## Definiciones

- **Contrato:** el `openapi.json` del que `pnpm gen:api` genera `src/lib/api-types.ts`. Mientras el back no lo publique en `main`, la fuente es el **contrato provisional** `contrato/openapi.provisional.json` del front (D-1). *Cambio 2026-12-04:* desde este cambio la fuente es el **contrato real**.
- **Contrato real (cambio 2026-12-04):** el `openapi.json` que sirve el back desplegado en `https://catedrati-mi-eps-api.onrender.com/openapi.json`, versionado en el front como `contrato/openapi.json` (D-7).
- **Origen de la copia (cambio 2026-12-04):** de dónde salió la copia en uso: `respaldo` (incluida en el build), `guardada` (leída de `mieps:medellin`) o `back` (recibida del back en esta carga de página por la actualización de RF-41). El origen no cambia lo que se ve (RF-48).
- **Copia de Medellín:** una respuesta completa de `GET /panorama/medellin` pedida **sin** `semestre` (cuerpo `{ data, meta }` tal como llega). Su versión es `meta.datosHasta` (por ejemplo `"2026-06"`).
- **Forma válida de copia:** un valor que es un objeto, tiene una propiedad `data` que es un objeto y una propiedad `meta` que es un objeto con `datosHasta` de tipo texto. Es la única comprobación de forma que hace el front. La usan igual la lectura de la copia guardada (RF-23, RF-24) y la respuesta de la actualización (RF-41, RF-43).
- **Copia guardada:** la copia de Medellín escrita en `localStorage` bajo la clave `mieps:medellin`.
- **Respaldo:** una copia de Medellín incluida en el build (archivo estático del front); se usa cuando no hay copia guardada con forma válida. *Cambio 2026-12-04:* es la respuesta real de S-3, no una copia de ejemplo.
- **Copia en uso:** la copia de Medellín que entrega `useEstadoBack` en cada momento (`copiaMedellin`): el respaldo en el servidor y en el primer render del cliente, luego la guardada si tiene forma válida, y luego la nueva tras una actualización (RF-41).
- **`datosHasta` de `/salud` (modificado 2026-12-04):** en el contrato real la respuesta de `GET /salud` tiene la forma `{ data: { estado: "ok", version }, meta: { datosHasta } }`. La versión de los datos del back es `meta.datosHasta` (obligatorio en el esquema `Meta`); `data.version` es la versión del servicio y no se usa. Se compara con `meta.datosHasta` de la copia en uso como texto exacto (D-2, D-9). *Texto anterior:* la versión era `data.datosHasta`, que el contrato real no tiene.
- **Estado del back:** uno de `conectando`, `listo` o `sin-conexion`, compartido por toda la página.
- **Ventana de conexión:** el periodo de 90 s que empieza cuando el estado entra en `conectando`. Dentro de ella se intenta `/salud` con una pausa de 2 s entre un intento fallido y el siguiente. Un temporizador de 90 s, puesto al empezar la ventana, es lo que decide el paso a `sin-conexion` (D-4, H-6).
- **Contador:** número entero de segundos transcurridos desde el inicio de la ventana actual. Se calcula con un reloj monotónico (`performance.now()`), no sumando ticks, y va de 0 a 90 como máximo.
- **Límite por petición:** tiempo máximo de espera de una petición (D-4): 10 s para cada `GET` (incluido cada intento a `/salud`) y 25 s para `POST /chat` (el back tarda hasta 20 s por respuesta).
- **Error tipado:** todo fallo de una función del cliente pertenece a una de estas categorías. Las tres primeras se comprueban, en este orden, antes de hacer la petición:

  | Categoría | Cuándo |
  | --- | --- |
  | `sin-configuracion` | `NEXT_PUBLIC_API_URL` no está definida o está vacía; no se hace la petición (RF-17) |
  | `peticion-invalida` | Los argumentos no permiten la petición (RF-10); no se hace |
  | `cancelada` | La señal `signal` que pasó quien llama ya estaba abortada (no se hace la petición) o se abortó antes de llegar la respuesta (RF-13) |
  | `tiempo-agotado` | No llegó respuesta dentro del límite por petición y quien llama no abortó su señal (RF-12) |
  | `sin-red` | La petición falló sin respuesta HTTP: sin red, DNS o CORS (RF-14) |
  | `problema` | Respuesta HTTP fuera de 2xx. Lleva el estado HTTP y, si el cuerpo es `application/problem+json`, el problema del contrato (`ProblemaDto`, con `errores[]` en los 400); si no, el problema va vacío (`null`) (RF-15) |
  | `respuesta-invalida` | Respuesta 2xx cuyo cuerpo no es JSON válido (RF-16) |

## Requisitos funcionales (EARS)

### Contrato y tipos

- RF-1 (modificado 2026-12-04): EL SISTEMA versiona el contrato real en `contrato/openapi.json` y no incluye el contrato provisional `contrato/openapi.provisional.json` (D-7). *Texto anterior:* el front incluía el contrato provisional con los campos de `docs/proyecto/arquitectura.md`.
- RF-2 (modificado 2026-12-04): CUANDO se ejecuta `OPENAPI_PATH=contrato/openapi.json pnpm gen:api`, EL SISTEMA genera `src/lib/api-types.ts` con las seis rutas `/api/v1/salud`, `/api/v1/panorama/medellin`, `/api/v1/panorama/comparacion`, `/api/v1/eps/{epsId}`, `/api/v1/metadatos` y `/api/v1/chat`, y con los 32 esquemas del contrato real con sus nombres reales (columna "Real" de T-1). *Texto anterior:* generación desde el contrato provisional.
- RF-3 (modificado 2026-12-04): SI el back cambia su `openapi.json`, ENTONCES el ajuste pasa por `/sdd-change` y el mismo pull request vuelve a descargar `contrato/openapi.json` y regenera `src/lib/api-types.ts` (constitución, principio 6). *Texto anterior:* regenerar desde `main` del back y borrar el provisional.
- RF-44 (nuevo 2026-12-04): EL SISTEMA, después de regenerar los tipos, compila con `pnpm typecheck` leyendo cada campo con el nombre, la forma y la opcionalidad del contrato real que lista la tabla T-1, sin conversiones `as`, `any` ni tipos declarados a mano que repitan la forma anterior.

  **T-1. Diferencias entre el contrato provisional (`src/lib/api-types.ts` actual) y el contrato real (`contrato/openapi.json`).** Comprobado esquema por esquema; la respuesta real de S-3 coincide con el contrato real.

  *Rutas y operaciones*

  | Tema | Provisional | Real |
  | --- | --- | --- |
  | Rutas | `/salud`, `/panorama/medellin`, `/panorama/comparacion`, `/eps/{epsId}`, `/metadatos`, `/chat` | Las mismas con prefijo `/api/v1`. El cliente no cambia: arma `NEXT_PUBLIC_API_URL` (que termina en `/api/v1`, S-1) + `/salud`… |
  | `operationId` | `obtenerSalud`, `obtenerPanoramaMedellin`, `compararEps`, `obtenerFicha`, `obtenerMetadatos`, `enviarChat` | `obtener_salud_api_v1_salud_get`, `panorama_medellin_api_v1_panorama_medellin_get`, `panorama_comparacion_api_v1_panorama_comparacion_get`, `ficha_eps_api_v1_eps__epsId__get`, `obtener_metadatos_api_v1_metadatos_get`, `enviar_chat_api_v1_chat_post`. Los nombres de las funciones del cliente (RF-6) no cambian. |
  | Parámetros | `semestre` (query, opcional), `eps` (query, obligatorio), `epsId` (path) | Iguales |
  | Respuestas de error | panorama, comparación y ficha: 400, 404; metadatos: ninguna; salud: 500; chat: 400, 429, 500 | Se añade 500 en panorama, comparación, ficha y metadatos; todas con `application/problem+json` |

  *Nombres de esquema*

  | Provisional | Real |
  | --- | --- |
  | `SaludResponse` | `RespuestaSalud` |
  | `PanoramaResponse` | `RespuestaPanorama` (medellín y comparación) |
  | `FichaEpsResponse` / `FichaEpsDto` | `RespuestaFicha` / `FichaDto` |
  | `MetadatosResponse` | `RespuestaMetadatos` |
  | `Meta` (`datosHasta`, `unidad?`) | `Meta` (`datosHasta`) en salud, metadatos y chat; `MetaPanorama` (`datosHasta`, `unidad` obligatoria) en panorama, comparación y ficha |
  | `Alcance`, `Indicador`, `Variacion`, `PosicionRanking`, `PuntoSerie`, `Serie` | `AlcanceDto`, `IndicadorDto`, `VariacionDto`, `PuestoRankingDto`, `PuntoDto`, `SerieDto` |
  | `MotivosSerie` / `MotivoItem` | `SerieMotivosDto` / `MotivoPrincipalDto` |
  | `RiesgoSerie` / `NivelRiesgo` | `SerieRiesgoDto` / `ClasificacionRiesgoDto` |
  | `Fuente`, `ErrorCampo` | `FuenteDto`, `ErrorCampoDto` |
  | `Tendencia` (esquema propio) | No existe: es el enum `sube \| baja \| estable` dentro de `VariacionDto.tendencia` |
  | — | Nuevos: `OpcionSemestreDto`, `PeriodoDto`, `EpsIncluidaDto` |
  | `ProblemaDto`, `SaludDto`, `PanoramaDto`, `MetadatosDto`, `ChatRequest`, `ChatResponse`, `ChatDto`, `MensajeChat`, `FuenteChat`, `AccionChat` | Mismo nombre (contenido según la tabla siguiente) |

  *Campos*

  | Esquema (real) | Provisional | Real |
  | --- | --- | --- |
  | `SaludDto` | `estado: string`, `datosHasta: string` | `estado: "ok"`, `version: string`; **sin `datosHasta`** (la versión de datos va en `meta.datosHasta`) |
  | `PanoramaDto.semestreBase` | `string` | `string \| null` |
  | `PanoramaDto.semestresDisponibles` | `string[]` | `OpcionSemestreDto[]` = `{ codigo, etiqueta }` (ej. `"2026-S1"`, `"Primer semestre de 2026"`) |
  | `IndicadorDto` | `serieId, etiqueta, valor, texto, variacion` | además `reclamos: integer \| null`, `reclamosTexto`, `afiliados: integer`, `afiliadosTexto` |
  | `VariacionDto.porcentaje` | `number \| null` | `number` |
  | `PuestoRankingDto` | `posicion: number`, `tasa: number \| null` | `posicion: integer \| null`, `valor: number \| null` (antes `tasa`) |
  | `PuntoDto` | `mes, valor, texto` | `periodo` (antes `mes`, ej. `"2025-01"`), `etiqueta` (ej. `"ene 2025"`), `semestre`, `valor`, `texto` |
  | `SerieMotivosDto` | `motivos: MotivoItem[]` | `principales: MotivoPrincipalDto[]`, `nota: string \| null` |
  | `MotivoPrincipalDto` | `codigo, etiqueta, porcentaje, texto` | `codigo, etiqueta, reclamos: integer, reclamosTexto, porcentaje: number \| null, porcentajeTexto`; sin `texto` |
  | `SerieRiesgoDto` | `niveles: NivelRiesgo[]` | `clasificaciones: ClasificacionRiesgoDto[]`, `nota: string \| null` |
  | `ClasificacionRiesgoDto` | `nivel, porcentaje, texto` | `clasificacion` (antes `nivel`), `etiqueta`, `reclamos: integer \| null`, `reclamosTexto`, `porcentaje: number \| null`, `porcentajeTexto`; sin `texto` |
  | `FichaDto` | `indicadores: Indicador[]`, `semestreBase: string`, `semestresDisponibles: string[]`, `serie`, `motivos: MotivoItem[]`, `motivosEspecificos: MotivoItem[]`, `riesgo: NivelRiesgo[]` | `indicador: IndicadorDto` (uno, no lista), `semestreBase: string \| null`, `semestresDisponibles: OpcionSemestreDto[]`, `serie: SerieDto`, `motivos: SerieMotivosDto`, `motivosEspecificos: SerieMotivosDto`, `riesgo: SerieRiesgoDto` (objetos de serie, no listas) |
  | `MetadatosDto` | `territorio, mesDesde, mesHasta, fuentes` | `territorio`, `periodo: { desde, hasta, texto }` (sin `mesDesde`/`mesHasta`), `semestres: OpcionSemestreDto[]`, `afiliadosDescargados`, `afiliadosDescargadosTexto`, `filasLeidas: integer`, `filasLeidasTexto`, `fuentes`, `eps: EpsIncluidaDto[]` (`epsId, nombre, afiliados, afiliadosTexto`), `limites: string[]` |
  | `FuenteDto` | `nombre, url, licencia` | `nombre, licencia`; **sin `url`** |
  | `ProblemaDto` | `type, title, status` obligatorios; `detail?, instance?, errores?: ErrorCampo[]` | `title, status, detail, instance` obligatorios; `type` opcional con valor por defecto `"about:blank"`; `errores?: ErrorCampoDto[] \| null` |
  | `ChatRequest` | `mensajes, epsSeleccionadas?` | Igual; el contrato añade 1 a 12 mensajes y `texto` de hasta 1.000 caracteres (ya lo cumple la spec 006) |
  | `ChatDto`, `FuenteChat`, `AccionChat`, `MensajeChat`, `AlcanceDto` | — | Sin cambios de campos (`sugerencias` con máximo 3) |

- RF-45 (nuevo 2026-12-04): CUANDO el back manda un texto ya listo para un dato, EL SISTEMA muestra ese texto y no un código ni un texto armado en el front (constitución, principio 3):
  - Selector de semestre (panorama y ficha): muestra `semestresDisponibles[].etiqueta` y pide con `semestresDisponibles[].codigo`.
  - Tendencia (eje y tabla): muestra `puntos[].etiqueta`, no `periodo`.
  - Reparto por riesgo: muestra `clasificaciones[].etiqueta`; el front no tiene tabla propia de nombres de nivel.
  - Motivos y riesgo: muestran `porcentajeTexto`.
  - Ranking: usa `valor` para el largo de la barra y `texto` para la cifra.
  - Ficha: lee `indicador` (uno), `motivos.principales`, `motivosEspecificos.principales` y `riesgo.clasificaciones`.
  - `/sobre`: muestra `territorio` y `periodo.texto` tal como llegan, y cada fuente con `nombre` y `licencia` como texto, sin enlace (el contrato real no trae `url`).
- RF-46 (nuevo 2026-12-04): SI un valor numérico que el contrato real permite en `null` llega en `null`, ENTONCES EL SISTEMA sigue mostrando "menos de 5 reclamos" como hasta ahora, también en los campos renombrados (`valor` del ranking, `porcentaje` de motivos y clasificaciones).
- RF-49 (nuevo 2026-12-04): SI `posicion` de un puesto del ranking llega en `null`, ENTONCES EL SISTEMA muestra el nombre de la EPS sin número delante; SI `semestreBase` llega en `null`, ENTONCES EL SISTEMA muestra "Sin dato para comparar" sin nombrar semestre. Nunca muestra el texto `null`.
- RF-4: EL SISTEMA versiona `src/lib/api-types.ts` en el repositorio con la primera línea `// Generado por pnpm gen:api desde <origen>. No editar a mano.`, y volver a ejecutar `pnpm gen:api` con la misma fuente no deja diferencias en `git diff`.
- RF-5: EL SISTEMA toma de `src/lib/api-types.ts` todas las formas del contrato que usan el cliente, la caché, el respaldo y el hook; ningún otro archivo declara a mano la forma de una respuesta o un error del back.

### Cliente de API

- RF-6: EL SISTEMA ofrece una función por endpoint, cada una con argumentos y resultado tipados con el contrato, y todas con un último argumento opcional `signal?: AbortSignal`:

  | Función | Petición | Argumentos |
  | --- | --- | --- |
  | `obtenerSalud` | `GET /salud` | `signal` opcional |
  | `obtenerPanoramaMedellin` | `GET /panorama/medellin` | `semestre` opcional, `signal` opcional |
  | `compararEps` | `GET /panorama/comparacion` | lista de `epsId`, `semestre` opcional, `signal` opcional |
  | `obtenerFicha` | `GET /eps/{epsId}` | `epsId`, `semestre` opcional, `signal` opcional |
  | `obtenerMetadatos` | `GET /metadatos` | `signal` opcional |
  | `enviarChat` | `POST /chat` con cuerpo JSON | el cuerpo de `/chat` del contrato, `signal` opcional |

- RF-7: EL SISTEMA arma cada URL como el valor de `NEXT_PUBLIC_API_URL` seguido de la ruta, sin barra doble cuando la variable termina en `/`. El `epsId` de la ruta y el valor de `semestre` van codificados con `encodeURIComponent`. Ejemplo: con base `https://x/api/v1/`, `obtenerFicha("nueva-eps", "2026-S1")` pide `https://x/api/v1/eps/nueva-eps?semestre=2026-S1`.
- RF-8: CUANDO una función recibe `semestre`, EL SISTEMA lo envía como parámetro `semestre`; CUANDO no lo recibe, la URL no lleva el parámetro.
- RF-9: CUANDO se llama a `compararEps` con una lista de uno o más `epsId`, EL SISTEMA envía el parámetro `eps` con cada identificador codificado por separado con `encodeURIComponent`, unidos con una coma literal (sin codificar como `%2C`), en el orden recibido, sin ordenarlos, quitarlos ni validarlos contra una lista propia (los desconocidos los rechaza el back con 400). Ejemplo: `["savia", "sura"]` da `?eps=savia,sura`.
- RF-10: SI `compararEps` recibe una lista vacía, ENTONCES EL SISTEMA no hace la petición y entrega un error `peticion-invalida`.
- RF-11: CUANDO el back responde 2xx con JSON válido, EL SISTEMA entrega el cuerpo tal como llegó (`{ data, meta }`), sin filtrar, ordenar, sumar ni formatear ningún valor.
- RF-12: SI no llega respuesta dentro del límite por petición (10 s en `GET`, 25 s en `POST /chat`), ENTONCES EL SISTEMA cancela la petición y entrega un error `tiempo-agotado`.
- RF-13: SI la `signal` recibida ya está abortada al llamar a la función, ENTONCES EL SISTEMA no hace la petición y entrega un error `cancelada`; SI se aborta antes de llegar la respuesta, ENTONCES EL SISTEMA cancela la petición en curso y entrega un error `cancelada`, nunca `tiempo-agotado`.
- RF-14: SI la petición falla sin respuesta HTTP, ENTONCES EL SISTEMA entrega un error `sin-red`.
- RF-15: SI el back responde con un estado fuera de 2xx, ENTONCES EL SISTEMA entrega un error `problema` con ese estado y con el `ProblemaDto` leído del cuerpo cuando el tipo de contenido es `application/problem+json` y el cuerpo es JSON válido, o con el problema en `null` en cualquier otro caso.
- RF-16: SI el back responde 2xx con un cuerpo que no es JSON válido, ENTONCES EL SISTEMA entrega un error `respuesta-invalida`.
- RF-17: SI `NEXT_PUBLIC_API_URL` no está definida o está vacía, ENTONCES EL SISTEMA no hace ninguna petición y cada función del cliente entrega un error `sin-configuracion`.
- RF-18: EL SISTEMA no escribe en la consola, en `localStorage`, en `sessionStorage` ni en otro almacenamiento del navegador el contenido de los mensajes enviados con `enviarChat` ni el de sus respuestas.
- RF-19: CUANDO se ejecuta `pnpm build` con el back apagado y sin `NEXT_PUBLIC_API_URL`, EL SISTEMA construye sin errores y sin hacer peticiones al back.
- RF-20: EL SISTEMA hace las peticiones de las funciones del cliente con la caché HTTP por defecto del navegador, que respeta el `Cache-Control` del back. La única excepción es la petición de actualización de RF-41, que se hace con `cache: "no-store"`.

### Copia de Medellín y respaldo

- RF-21 (modificado 2026-12-04): EL SISTEMA incluye en el build como respaldo la respuesta real de S-3 (`respaldo_panorama_medellin.json`), con todos sus campos y valores sin cambios: ni recortados, ni reordenados, ni reformateados. `pnpm typecheck` falla si el respaldo no cumple el tipo de la respuesta 200 de `GET /panorama/medellin` en `src/lib/api-types.ts`, sin conversiones `as` ni `any`. *Texto anterior:* respaldo de ejemplo armado con la arquitectura (S-2).
- RF-22 (modificado 2026-12-04): EL SISTEMA incluye el respaldo con el `meta.datosHasta` real de esa respuesta (`"2026-06"`). El valor `"ejemplo"` deja de existir: ningún código del front lo compara ni lo produce, y desaparecen el aviso "Cifras de ejemplo" y la línea "Cifras de ejemplo, no son datos reales". *Texto anterior:* respaldo con `meta.datosHasta = "ejemplo"`.
- RF-47 (nuevo 2026-12-04): CUANDO el back publique datos nuevos y se quiera renovar el respaldo, EL SISTEMA lo renueva reemplazando la respuesta completa por otra respuesta real de `GET /panorama/medellin` sin `semestre`; nunca editando cifras a mano. Renovarlo no es parte de este cambio.
- RF-48 (nuevo 2026-12-04): EL SISTEMA muestra la copia en uso igual sea cual sea su origen (`respaldo`, `guardada` o `back`): sin aviso, etiqueta ni línea de fuente distinta por origen. Lo único que informa si los datos vienen en vivo es el aviso de estado del back de la spec 003 ("Conectando…", "No pudimos conectar"). El hook no expone el origen (RF-29 no cambia) (D-6).
- RF-23: CUANDO se lee la copia de Medellín en el navegador, EL SISTEMA entrega, sin hacer peticiones al back, la copia guardada si su contenido es JSON con forma válida de copia; si no, el respaldo.
- RF-24: SI leer `mieps:medellin` lanza una excepción, la clave no existe o su contenido no es JSON con forma válida de copia, ENTONCES EL SISTEMA entrega el respaldo sin lanzar error.
- RF-25: CUANDO la actualización de RF-41 recibe una respuesta con forma válida de copia, EL SISTEMA la escribe completa como JSON en `mieps:medellin`.
- RF-26: SI escribir en `localStorage` lanza una excepción (almacenamiento bloqueado, cuota llena o navegación privada), ENTONCES EL SISTEMA no lanza error y la respuesta nueva queda como copia en uso hasta recargar.
- RF-27: EL SISTEMA solo escribe en `mieps:medellin` respuestas de `GET /panorama/medellin` sin `semestre`; nunca comparaciones, fichas, otros semestres, metadatos ni nada del chat, y no escribe ninguna otra clave de `localStorage` en esta spec.
- RF-28: MIENTRAS el código corre en el servidor (render previo o build), EL SISTEMA no accede a `localStorage` y la copia de Medellín que entrega es el respaldo.

### Hook `useEstadoBack`

- RF-29: EL SISTEMA ofrece el hook `useEstadoBack()`, sin argumentos y sin Provider, que devuelve `{ estado, contador, reintentar, copiaMedellin }`:
  - `estado`: `"conectando" | "listo" | "sin-conexion"`.
  - `contador`: un número.
  - `reintentar`: `() => void`.
  - `copiaMedellin`: la copia en uso, con el tipo `PanoramaResponse` del contrato.

  Todos los componentes que lo usan en la misma página reciben los mismos valores.
- RF-30: MIENTRAS se renderiza en el servidor, y también en el primer render del cliente (hidratación), EL SISTEMA devuelve `copiaMedellin` igual al respaldo y `contador` en 0. `estado` vale `conectando` si `NEXT_PUBLIC_API_URL` está definida y no vacía, o `sin-conexion` si no lo está. Así el primer render del cliente coincide con el del servidor y no lee `localStorage` de un modo que lo haga diferir.
- RF-31: EL SISTEMA hace una sola secuencia de arranque por carga de página. Empieza cuando el primer componente que usa el hook se monta en el navegador, y montajes adicionales, desmontajes y remontajes, o el doble montaje de React Strict Mode, no inician otra secuencia ni repiten intentos.
- RF-32: CUANDO empieza la secuencia de arranque, EL SISTEMA lee la copia de Medellín (RF-23) y, si la copia guardada tiene forma válida, la pone como `copiaMedellin` en todos los componentes ya montados.
- RF-33: CUANDO empieza la secuencia de arranque con `NEXT_PUBLIC_API_URL` definida, EL SISTEMA, después de RF-32, pone el estado en `conectando`, empieza la ventana de conexión con el contador en 0 y hace el primer intento a `GET /salud` con límite de 10 s.
- RF-34: CUANDO empieza la secuencia de arranque sin `NEXT_PUBLIC_API_URL` o con la variable vacía, EL SISTEMA deja el estado en `sin-conexion` con el contador en 0, sin pasar por `conectando` y sin peticiones.
- RF-35: MIENTRAS el estado es `conectando`, EL SISTEMA actualiza `contador` al menos una vez por segundo con el valor de la definición de Contador: segundos enteros transcurridos desde el inicio de la ventana, con reloj monotónico y como máximo 90.
- RF-36: CUANDO un intento a `/salud` responde 2xx con JSON válido y el estado es `conectando`, EL SISTEMA pasa el estado a `listo` y congela el contador en su valor de ese instante (como máximo 90). Esto incluye una respuesta que llega con 90 s o más transcurridos si el temporizador de 90 s todavía no se ejecutó.
- RF-37: SI un intento a `/salud` termina en cualquier error tipado distinto de `cancelada` y el temporizador de 90 s no se ha ejecutado, ENTONCES EL SISTEMA espera 2 s y hace un intento nuevo con límite de 10 s, y el estado sigue en `conectando`. SI el temporizador de 90 s se ejecuta durante esa pausa, ENTONCES no se hace el intento nuevo.
- RF-38: CUANDO se ejecuta el temporizador de 90 s con el estado en `conectando`, EL SISTEMA aborta con su `signal` el intento a `/salud` en curso, si lo hay, pasa el estado a `sin-conexion` y congela el contador en 90. El resultado `cancelada` de ese intento no cambia el estado. Criterio: con un `fetch` falso que nunca responde y temporizadores falsos, al avanzar 90 s la señal que recibió el `fetch` falso tiene `aborted === true`, `estado` es `sin-conexion` y `contador` es 90.
- RF-39: MIENTRAS el estado es `sin-conexion`, EL SISTEMA no hace intentos automáticos a `/salud`.
- RF-40: CUANDO se llama a `reintentar()` con el estado en `sin-conexion` y `NEXT_PUBLIC_API_URL` definida, EL SISTEMA vuelve a `conectando` con el contador en 0, empieza una ventana de conexión nueva y hace un intento inmediato. CUANDO se llama con el estado en `conectando` o `listo`, o sin la variable, no hace nada.
- RF-41 (modificado 2026-12-04): CUANDO el estado pasa a `listo` y `meta.datosHasta` de `/salud` es distinto, como texto exacto, de `meta.datosHasta` de la copia en uso, o no existe, o no es texto, EL SISTEMA pide `GET /panorama/medellin` sin `semestre` y con `cache: "no-store"`. Si la respuesta tiene forma válida de copia, la guarda (RF-25) y la pone como `copiaMedellin` en todos los componentes montados.
- RF-42 (modificado 2026-12-04): CUANDO el estado pasa a `listo` y `meta.datosHasta` de `/salud` es igual, como texto exacto, a `meta.datosHasta` de la copia en uso, EL SISTEMA no pide `/panorama/medellin`. *Texto anterior de RF-41 y RF-42:* se comparaba `data.datosHasta` de `/salud`, campo que el contrato real no tiene; con él, toda carga habría pedido `/panorama/medellin`.
- RF-43: SI la petición de actualización de RF-41 termina en cualquier error tipado o su respuesta no tiene forma válida de copia, ENTONCES EL SISTEMA conserva sin cambios la copia en uso y la copia guardada, y el estado sigue en `listo`.

## Requisitos no funcionales

- RNF-1: TypeScript estricto; ningún `any` explícito ni `@ts-ignore` en el código de esta spec.
- RNF-2: Solo `src/lib/api-client.ts` llama a `fetch`. Criterio: `git grep -n "fetch(" -- src ':!*.test.*'` solo da coincidencias en ese archivo.
- RNF-3: Solo el módulo de la copia de Medellín (`src/lib/cache-medellin.ts`, fijado en `tareas/jose.md`) toca `localStorage`, siempre dentro de `try/catch`. Criterio: `git grep -n "localStorage" -- src ':!*.test.*'` solo da coincidencias en ese archivo.
- RNF-4: El código del front solo lee la variable de entorno `NEXT_PUBLIC_API_URL`. Criterio: `git grep -n "process.env" -- src ':!*.test.*'` solo da `process.env.NEXT_PUBLIC_API_URL`. Ninguna clave de IA en el front; ningún archivo `.env*` se lee, imprime ni sube.
- RNF-5: El front no calcula (constitución, principio 3): ni el cliente ni la copia de Medellín transforman cifras o textos del back, y comparar `data.datosHasta` con `meta.datosHasta` es una igualdad de texto exacta, sin ordenar fechas. El contador es tiempo de la interfaz, no una cifra del back.
- RNF-6: La lógica del cliente, de la copia de Medellín y del hook se prueba con Vitest, con `pnpm test`.
  - El entorno por defecto es jsdom.
  - Los archivos que prueban el comportamiento en el servidor (RF-28, RF-30) declaran `// @vitest-environment node` en la primera línea.
  - El hook se prueba con `renderHook` de @testing-library/react y temporizadores falsos de Vitest.
  - El almacén del hook expone una función de reinicio que solo usan las pruebas, para que cada prueba empiece con una carga de página limpia.
- RNF-7: Solo se agregan las dependencias de desarrollo estrictamente necesarias, que el plan nombra con su versión: `vitest`, `jsdom`, `@testing-library/react` y las dependencias pares que estas exijan (por ejemplo `@testing-library/dom`). No se agrega ninguna dependencia de producción.
- RNF-8: Identificadores de negocio en español sin tildes (`obtenerFicha`, `copiaMedellin`, `reintentar`); términos técnicos establecidos en inglés (`hook`, `signal`).
- RNF-9: Esta spec no cambia nada visible: `/`, `/sobre` y la 404 se ven igual que al cerrar la 001, sin errores nuevos en la consola. *Cambio 2026-12-04:* este cambio sí cambia lo visible, solo en lo que piden RF-22, RF-45, RF-48 y RF-49; nada más cambia de aspecto ni de lugar.

## Casos límite

- **Back dormido que despierta en unos 60 s:** el estado sigue en `conectando` con el contador subiendo, y pasa a `listo` cuando `/salud` responde (RF-35, RF-36). La ventana de 90 s supera ese minuto. Si tarda más, queda en `sin-conexion` hasta el reintento manual (RF-38 a RF-40).
- **La ventana vence durante la pausa de 2 s:** no se hace un intento nuevo y el estado pasa a `sin-conexion` con el contador en 90 (RF-37, RF-38).
- **La ventana vence con un intento en curso:** el intento se aborta y su `cancelada` se ignora (RF-38). Un intento que empieza a los 89 s se corta a los 90, aunque su límite de 10 s no se haya cumplido.
- **Pestaña en segundo plano:** el navegador puede retrasar los temporizadores. El contador sigue siendo correcto cada vez que se actualiza, porque sale del reloj monotónico y no de contar ticks, y nunca pasa de 90 (RF-35). El paso a `sin-conexion` puede llegar tarde, y si antes llega un 2xx de `/salud`, el estado pasa a `listo` (RF-36).
- **Cambio de la hora del sistema mientras conecta:** no altera el contador ni la ventana, porque se miden con reloj monotónico (definiciones de Contador y Ventana).
- **React Strict Mode en desarrollo:** el doble montaje no duplica la secuencia ni los intentos a `/salud` (RF-31).
- **Sin `NEXT_PUBLIC_API_URL` (hoy, sin Render):** no sale ninguna petición, el estado es `sin-conexion` desde el servidor (RF-30, RF-34) y se ve Medellín desde la copia guardada o el respaldo. `reintentar()` no hace nada (RF-40).
- **Render responde 502 o 503 mientras despierta:** cuenta como intento fallido (`problema`) y se reintenta dentro de la ventana (RF-37).
- **`/salud` responde 2xx sin JSON válido:** es `respuesta-invalida`, un intento fallido (RF-16, RF-37).
- **`/salud` responde 2xx con JSON pero sin `meta.datosHasta` de texto (modificado 2026-12-04):** el estado pasa a `listo` y se trata como versión distinta, así que se pide `/panorama/medellin` (RF-36, RF-41). `data.estado` distinto de `"ok"` o `data.version` ausente no cambian nada: el 2xx basta para `listo`.
- **Primera visita con el respaldo real (cambio 2026-12-04):** si `/salud` trae `meta.datosHasta = "2026-06"`, igual al del respaldo, no se pide `/panorama/medellin` y la copia en uso sigue siendo el respaldo, sin escribir `mieps:medellin` (RF-42). Se ve igual que si viniera del back (RF-48).
- **Back apagado con el respaldo real:** se ven las cifras reales de `2026-S1` con el aviso "No pudimos conectar" de la spec 003; no hay aviso de "ejemplo" ni de "copia" (RF-22, RF-48).
- **Back con datos más nuevos que el respaldo:** `/salud` trae otro `datosHasta`, se pide y se guarda la copia nueva (RF-41). No se comparan fechas: un `datosHasta` "más viejo" también reemplaza (RNF-5).
- **La respuesta de la actualización no tiene forma válida de copia:** no se guarda y se conserva la copia en uso (RF-43).
- **Navegador sin `localStorage` o que lanza al leer o escribir:** se usa el respaldo y la app no falla (RF-24, RF-26). La actualización de RF-41 sigue sirviendo durante la sesión.
- **Copia guardada corrupta o de otra forma** (JSON roto, sin `meta.datosHasta`): se ignora y se usa el respaldo; la próxima actualización la sobrescribe (RF-24, RF-25).
- **Copia guardada más vieja o más nueva que el respaldo de un build nuevo:** manda la copia guardada (RF-23, P-2) hasta que `/salud` traiga otro `datosHasta` (RF-41); no se comparan fechas (RNF-5).
- **Paso de respaldo a copia guardada tras hidratar:** si la copia guardada difiere del respaldo, las pantallas ya montadas cambian de una a otra justo después del primer render del cliente (RF-30, RF-32), sin advertencias de hidratación.
- **Dos pestañas abiertas:** cada una hace su propia secuencia; si ambas actualizan, queda la última escritura. No se sincronizan.
- **Panorama de otro semestre:** se pide al back con `semestre` y nunca se guarda (RF-27).
- **`compararEps` con lista vacía:** no hay petición (RF-10, P-1). Las pantallas, sin EPS elegidas, usan `copiaMedellin`.
- **`epsId` desconocido en `compararEps` u `obtenerFicha`:** el back responde 400 o 404 y llega como `problema` con su estado; la 404 amable de la ficha es de la spec 005.
- **`/chat` con 429 (límite de 10 por minuto) o más de 12 mensajes:** llega como `problema` 429 o 400. El cliente no recorta el historial; lo limita la spec 006.
- **Pantalla que se desmonta con una petición en curso:** puede abortarla con su `signal` y recibe `cancelada`, que no debe mostrarse como error (HU-2).
- **El back cae después de `listo`:** las funciones del cliente devuelven su error tipado, pero el estado no vuelve a `conectando` solo y `reintentar()` no hace nada en `listo` (RF-40).
- ~~**Respaldo con cifras de ejemplo (S-2)**~~ y ~~**Andrés aún no revisa el contrato provisional**~~: dejan de aplicar con el cambio 2026-12-04 (S-3, RF-1, RF-22).
- **Copia guardada con la forma del contrato provisional (cambio 2026-12-04):** no puede existir, porque `mieps:medellin` solo se escribe con respuestas del back (RF-25, RF-27), que siempre tuvieron la forma real. No se migra ni se borra nada.
- **Copia guardada de una versión anterior del contrato real:** si en el futuro el back cambia la forma sin cambiar `datosHasta`, la copia guardada vieja seguiría en uso; la forma válida de copia solo mira `data`, `meta` y `meta.datosHasta`. Queda fuera de alcance; se tratará con el cambio de contrato que lo provoque (RF-3).
- **Valor `null` en campos renombrados:** el ranking con `valor: null` o un motivo con `porcentaje: null` muestran "menos de 5 reclamos" (RF-46).
- **Selector de semestre con el respaldo (cambio 2026-12-04):** al desaparecer `"ejemplo"`, el selector ya no se bloquea por ser copia de ejemplo; sigue habilitado solo con el back en `listo`, como ya pide la spec 003.
- **`semestreBase` en `null` o puesto sin `posicion` (cambio 2026-12-04):** se ve "Sin dato para comparar" y el nombre de la EPS sin número; nunca el texto `null` (RF-49).
- **Problema sin `type` (cambio 2026-12-04):** el contrato real lo hace opcional con valor por defecto `"about:blank"`; llega igual como `problema` con su estado (RF-15).
- **`nota` de motivos o riesgo en `null`:** no afecta, porque `nota` no se muestra (fuera de alcance).

## Fuera de alcance

- Dibujar el aviso "Conectando con los datos… 12 s", el estado `sin-conexion`, el botón "Reintentar" y deshabilitar comparación y chat: pantallas de la spec 003 (y 006 para el chat).
- Panorama, selector de semestre y selector de EPS (specs 003 y 004); ficha y su 404 amable (spec 005).
- Ventana del chat, historial en memoria y sus límites, manejo visible del 429 (spec 006).
- `/sobre`, metadatos en pantalla y aviso recordado en `localStorage` (spec 007).
- Despliegue en Vercel y el valor real de `NEXT_PUBLIC_API_URL` (spec 008).
- Cambiar `esquemas.py` (Andrés, repositorio del back). *Cambio 2026-12-04:* regenerar desde `main` del back ya no aplica; la fuente es `contrato/openapi.json` (RF-1 a RF-3).
- Reintentos automáticos en funciones distintas de `/salud`, volver a verificar el back después de `listo`, caché propia de otras respuestas (más allá de la caché HTTP del navegador, RF-20), sincronizar pestañas, service worker o modo sin conexión completo.
- Cambio 2026-12-04:
  - Mostrar los campos nuevos del contrato real que hoy no tienen lugar en pantalla: `reclamos`/`reclamosTexto`, `afiliados`/`afiliadosTexto`, `nota` de motivos y riesgo, `semestre` de cada punto, `data.version` de `/salud`, y en metadatos `semestres`, `afiliadosDescargados*`, `filasLeidas*`, `eps` y `limites`. Si se quieren, van por un cambio de la spec 003, 005 o 007.
  - Cambiar el contrato del back o pedirle campos nuevos (por ejemplo, volver a tener `url` en las fuentes).
  - Renovar el respaldo con datos posteriores a `2026-06` (RF-47).
  - Invalidar la copia guardada por versión de contrato (casos límite).
  - **Alineaciones de texto pendientes en otras specs** (se hacen con `/sdd-change` después de aprobar este cambio; el código ya queda alineado por este cambio):
    - **003-panorama-medellin:** nombres `mes`, `tasa`, `niveles`/`nivel`, `motivos[]` de la serie, `semestresDisponibles` como textos, aviso y línea "Cifras de ejemplo", bloqueo del selector por copia de ejemplo, `semestreBase` y `posicion` en `null`.
    - **004-comparacion-eps:** caso límite de comparación con `meta.datosHasta = "ejemplo"` y su aviso, que deja de existir.
    - **005-ficha-eps:** `indicadores[]` → `indicador`, motivos y riesgo como objetos de serie, `semestresDisponibles`, aviso "Cifras de ejemplo".
    - **007-sobre-y-aviso:** `mesDesde`/`mesHasta` → `periodo.texto`, fuentes sin `url` (sin enlace).

## Criterios de finalización

- `pnpm lint && pnpm typecheck && pnpm build` termina sin errores con el back apagado y sin `NEXT_PUBLIC_API_URL` (RF-19, RF-21).
- `OPENAPI_PATH=contrato/openapi.provisional.json pnpm gen:api` genera `src/lib/api-types.ts` con las seis rutas y los esquemas de RF-2; repetirlo deja `git diff --exit-code src/lib/api-types.ts` en 0 (RF-1, RF-2, RF-4).
- `pnpm test` pasa y cubre al menos:
  - Cliente: URL con y sin `semestre`, con barra final y con `epsId` codificado (RF-7, RF-8); `eps` en orden, con coma literal y cada id codificado (RF-9); lista vacía (RF-10); cuerpo intacto (RF-11); cada categoría de error, incluidas `cancelada` con señal ya abortada y abortada en curso, y `sin-configuracion` (RF-12 a RF-17); `enviarChat` sin escrituras en consola ni almacenamiento (RF-18); `cache` por defecto en las funciones y `"no-store"` en la actualización (RF-20).
  - Copia de Medellín: el respaldo tiene forma válida y `meta.datosHasta === "ejemplo"` (RF-21, RF-22); lectura con clave ausente, corrupta, de forma inválida y con `localStorage` que lanza (RF-23, RF-24); escritura válida y escritura que lanza (RF-25, RF-26); ninguna clave distinta de `mieps:medellin` tras una actualización (RF-27); en entorno node, la lectura devuelve el respaldo sin tocar `localStorage` (RF-28).
  - Hook: valores iniciales con y sin variable, en servidor (entorno node) y en el primer render del cliente (RF-29, RF-30); una sola secuencia con dos componentes y con Strict Mode (RF-31); copia guardada puesta tras montar (RF-32); arranque con y sin variable (RF-33, RF-34); contador con reloj monotónico y tope 90 (RF-35); `conectando` → `listo` (RF-36); reintento tras 2 s y vencimiento durante la pausa (RF-37); `sin-conexion` a los 90 s con señal abortada (RF-38); sin intentos automáticos después (RF-39); `reintentar()` en cada estado (RF-40); actualización con `datosHasta` distinto, ausente, igual, con error y con forma inválida (RF-41 a RF-43).
- Las búsquedas de RNF-2, RNF-3 y RNF-4 (con `':!*.test.*'`) dan solo los archivos indicados.
- Con `pnpm dev` y Chrome DevTools, `/` y `/sobre` a 375 × 812 y 1280 × 800 se ven como en la 001 y la consola no muestra errores (RNF-9).
- Cambio 2026-12-04 (sustituyen a los criterios anteriores donde choquen):
  - `contrato/openapi.provisional.json` no existe; `OPENAPI_PATH=contrato/openapi.json pnpm gen:api` escribe `src/lib/api-types.ts` con primera línea `// Generado por pnpm gen:api desde contrato/openapi.json. No editar a mano.`, y repetirlo deja `git diff --exit-code src/lib/api-types.ts` en 0 (RF-1, RF-2, RF-4).
  - `pnpm lint && pnpm typecheck && pnpm build && pnpm test` pasan (RF-44).
  - Una prueba compara el respaldo, campo por campo, con `respaldo_panorama_medellin.json` y comprueba `meta.datosHasta === "2026-06"` (RF-21, RF-22).
  - Pruebas del hook: `/salud` con `meta.datosHasta` igual al de la copia no pide el panorama; distinto, ausente o no texto lo pide; un `data.datosHasta` en `/salud` se ignora (RF-41, RF-42).
  - Pruebas de vista: `posicion: null` y `semestreBase: null` no muestran `null` (RF-49); `valor: null` y `porcentaje: null` muestran "menos de 5 reclamos" (RF-46).
  - `rg -n 'ejemplo|\.mes\b|\.tasa\b|\.niveles\b|\.nivel\b|mesDesde|mesHasta|\.url\b|data\.datosHasta|\.indicadores\b' src/lib src/hooks src/components` no da resultados en código que no sea de prueba (RF-22, RF-44, RF-45).
  - Con Chrome DevTools a 375 × 812 y 1280 × 800: con el back encendido, `/`, `/eps/savia` y `/sobre` muestran los datos del back; con la red hacia la API bloqueada y `localStorage` vacío, `/` muestra el Medellín real del respaldo con el aviso "No pudimos conectar". En ambos casos se ven datos reales (6 EPS en el ranking, 18 meses con etiquetas "ene 2025"…, selector con "Primer semestre de 2026", reparto con "Simple", "Priorizado" y "Vital"), sin aviso de "ejemplo" ni marca de origen, sin errores en consola ni scroll horizontal (RF-45, RF-48).

## Decisiones tomadas

Dudas D-1 a D-5 resueltas por Camila el 3 de diciembre de 2026, todas con la opción recomendada:

- **D-1.** Contrato provisional `contrato/openapi.provisional.json` en el front, con los campos de la arquitectura, y `gen:api` con `OPENAPI_PATH`. Cuando el back publique `openapi.json` en `main`, se regenera desde ahí y se borra el provisional. Los tipos siguen siendo generados. Andrés revisa el contrato provisional; es una dependencia externa que no bloquea la implementación (RF-1 a RF-3).
- **D-2.** `/salud` devuelve `{ data: { estado, datosHasta }, meta }`, con `datosHasta` igual que `meta.datosHasta` del panorama, y se compara como texto exacto (RF-41, RF-42).
- **D-3.** Sin `NEXT_PUBLIC_API_URL` no hay peticiones: las funciones devuelven `sin-configuracion`, el estado es `sin-conexion` y se ve Medellín desde la copia guardada o el respaldo (RF-17, RF-30, RF-34).
- **D-4.** Límite de 10 s por `GET` y de 25 s para `/chat`. `/salud` se intenta con límite de 10 s y pausa de 2 s hasta 90 s; después, `sin-conexion` y solo reintento manual (RF-12, RF-37 a RF-40).
- **D-5.** Vitest con jsdom y @testing-library/react, con script `pnpm test` (RNF-6, RNF-7).

Hallazgos H-1 a H-7 del revisor resueltos por Camila el 3 de diciembre de 2026, todos con la opción recomendada:

- **H-1.** El estado vive en un almacén a nivel de módulo, leído con `useSyncExternalStore`. Su `getServerSnapshot` devuelve el respaldo, contador 0 y `conectando` o `sin-conexion` según la variable. Es un singleton que garantiza una sola secuencia por carga, también con Strict Mode, y expone un reinicio para pruebas; no hay Provider (RF-29 a RF-34, RNF-6).
- **H-2.** El respaldo de ejemplo lleva `meta.datosHasta = "ejemplo"`, que nunca coincide con el back (RF-22).
- **H-3.** Todas las funciones aceptan `signal?: AbortSignal`, con la categoría de error `cancelada` distinta de `tiempo-agotado`. El vencimiento de la ventana se verifica con un `fetch` falso (RF-6, RF-13, RF-38).
- **H-4.** Una sola comprobación de forma válida de copia, compartida por la lectura de la copia guardada y por la actualización. Un `/salud` 2xx sin `data.datosHasta` de texto cuenta como `listo` y como versión distinta (RF-23, RF-24, RF-41, RF-43).
- **H-5.** La petición de actualización usa `cache: "no-store"`; las demás funciones no cambian (RF-20, RF-41).
- **H-6.** El contador sale del reloj monotónico desde el inicio de la ventana; un temporizador de 90 s decide `sin-conexion` y el contador se congela en 90. Se definieron los casos de vencimiento durante la pausa, pestaña en segundo plano y cambio de reloj (RF-35 a RF-38, casos límite).
- **H-7.** Las búsquedas excluyen `*.test.*`. Se añadieron pruebas de RF-18, RF-27 y RF-28 (con `// @vitest-environment node`) y la comprobación de tipo del respaldo (RF-21). Se fijó el formato de `eps` (RF-9) y RNF-7 limita las dependencias a las estrictamente necesarias.

Propuestas del planificador que Camila confirma al aprobar la spec:

- **P-1.** `compararEps` con lista vacía no hace la petición y devuelve `peticion-invalida` (RF-10).
- **P-2.** La copia guardada manda siempre sobre el respaldo, sin comparar fechas (RF-23, casos límite).

Cambio 2026-12-04. Dudas resueltas por José el 4 de diciembre de 2026, todas con la opción recomendada:

- **D-6.** Sin marca por origen: respaldo, copia guardada y back se ven igual porque los tres son datos reales; basta el aviso de estado de la spec 003. Desaparecen `"ejemplo"` y su aviso (RF-22, RF-48).
- **D-7.** Copia versionada del contrato real en `contrato/openapi.json`, generada con `OPENAPI_PATH=contrato/openapi.json pnpm gen:api` (RF-1 a RF-3). Sustituye a D-1.
- **D-8.** T-1 completada comparando `contrato/openapi.json` con `src/lib/api-types.ts` en las seis rutas, `ProblemaDto` y los nombres de esquema (RF-44).

Consecuencias que el planificador fijó al completar T-1 (José las confirma al aprobar el cambio):

- **D-9.** `/salud` real no trae `data.datosHasta`; la versión de los datos se toma de `meta.datosHasta` de `/salud`, que el contrato hace obligatorio. Sustituye a D-2 y a la parte de H-4 que nombra `data.datosHasta` (definición, RF-41, RF-42).
- **D-10.** `posicion` y `semestreBase` pueden llegar en `null`: se muestra el nombre sin número y "Sin dato para comparar", nunca `null` (RF-49).
- **D-11.** Las fuentes de `/metadatos` ya no traen `url`: se muestran como texto con `nombre` y `licencia`, sin enlace (RF-45).

## Dudas abiertas

(ninguna)
