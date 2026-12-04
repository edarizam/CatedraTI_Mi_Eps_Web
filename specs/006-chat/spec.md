# Spec 006 — Chat "Pregúntale a los datos"
Estado: implementada
Responsable: José (lanza Camila) · Repositorio: CatedraTI_Mi_Eps_Web · Depende de: 002-cliente-api-y-cache (usa también el marco de la 001, el aviso de conexión de la 003, `?eps=` de la 004 y `/eps/[epsId]` de la 005)

## Contexto y objetivo

El chat es la función con IA de la app (`BRIEF.md`, punto 3). Es un solo chat, sin pestañas, que se abre desde un botón flotante abajo a la derecha, desde el aviso discreto o desde "Mi reclamo" en el encabezado (`docs/proyecto/arquitectura.md`, "Chatbot"). Al abrirse dice qué sabe hacer y ofrece preguntas de ejemplo. Avisa que el texto se envía a Google Gemini. Muestra cada respuesta con sus fuentes y, si el back manda una `accion`, un botón que lleva a la ficha o a la comparación. El back no guarda la conversación: el front la envía en cada mensaje y la tiene solo en memoria.

Lo que ya existe y no se rediseña:
- Cliente (002): `enviarChat(cuerpo, signal?)` → `ResultadoApi<ChatResponse>`. Nunca lanza, tiene un límite de 25 s y errores tipados (`tiempo-agotado`, `sin-red`, `problema` con estado HTTP, `respuesta-invalida`, `peticion-invalida`, `sin-configuracion`, `cancelada`). No escribe nada del chat en consola ni en almacenamiento (RF-18 de la 002).
- Estado del back (002): `useEstadoBack()` → `{ estado, contador, reintentar }`. Es un almacén único por pestaña.
- Marco común (001): encabezado, aviso discreto cerrable en memoria y el espaciador de 72 px (`EspacioBotonChat`), que reserva el sitio del botón flotante (RF-19 de la 001).
- Aviso de conexión de la 003, con los textos que usa la ficha (RF-7 de la 005).
- Selección en `?eps=` de `/` (004) y ficha `/eps/{epsId}` (005), con el catálogo fijo de seis EPS.

Contrato (`contrato/openapi.provisional.json` y arquitectura), que no se rediscute:
- `POST /chat` recibe `mensajes`: de 1 a 12, cada uno `{ rol: "usuario" | "asistente", texto }` con `texto` de hasta 1.000 caracteres. Recibe también `epsSeleccionadas` (opcional, lista de `epsId`).
- Devuelve `{ data, meta }` con `data.respuesta` (texto), `fuentes` (`{ herramienta, semestre }[]`), `sugerencias` (hasta 3 textos), `accion` (`{ tipo: "ver-ficha" | "comparar", eps, texto }` o `null`) y `generadoPor` (`"ia"` o `"respaldo"`).
- Errores 400, 429 (límite de 10 mensajes por minuto por IP) y 500, en `application/problem+json`.
- Las cifras salen del back. El front muestra `respuesta` tal cual y no calcula (constitución, principios 3 y 4).
- Los mensajes no se guardan ni se escriben en logs, y la ventana avisa que el texto va a Google (principio 5; arquitectura).
- El chat se habilita cuando el back responde (arquitectura, "Caché en el navegador y arranque", paso 3; `docs/diseno.md`, "Arranque y estados").

Esta spec reemplaza RF-15 de la 001: "Mi reclamo" ya se muestra. También precisa RF-16 de la 001: el aviso tiene ahora un botón que abre el chat. RF-17 y RF-18 de la 001 (aviso cerrable solo en memoria) siguen igual: recordarlo es de la 007.

Efecto en otras rutas: el chat vive en el marco común y usa `useEstadoBack()`, así que la conexión con el back (`GET /salud`) arranca en cualquier ruta, también en `/sobre` y en la 404.

**Supuesto S-1.** El prototipo aún no está aprobado. Los textos de la interfaz (bienvenida, preguntas sugeridas, mensajes de error, indicador de respaldo, etiquetas de herramientas), el ícono del botón, el ancho a partir del cual la ventana deja de ser pantalla completa y su tamaño en escritorio son provisionales. Se ajustan con `/sdd-change`.

**Supuesto S-2.** El back no está desplegado y no hay `NEXT_PUBLIC_API_URL` (MEMORY). Hoy el estado es `sin-conexion` y el chat queda deshabilitado (RF-39). Las respuestas se prueban con un `fetch` falso o un servidor falso.

## Usuarios

- **Persona afiliada en Medellín** (o quien cuida a un familiar), sobre todo en celular. Quiere preguntar en sus palabras qué EPS tiene más reclamos o cómo reclamar, sin leer gráficos.
- **Persona que usa teclado o lector de pantalla:** necesita abrir, recorrer y cerrar el chat sin ratón y oír las respuestas.
- **Equipo del front:** la 007 recordará el aviso cerrado sin tocar el chat; la 008 lo verifica desplegado.

## Historias de usuario

- HU-1. Como persona afiliada, quiero abrir el chat desde cualquier pantalla para preguntar sin perder lo que estaba viendo.
- HU-2. Como persona afiliada con un problema, quiero tocar "Mi reclamo" o el aviso y recibir orientación sin tener que escribir la pregunta.
- HU-3. Como persona afiliada, quiero saber que lo que escribo va a Google Gemini, para no escribir datos personales.
- HU-4. Como persona afiliada, quiero ver de dónde sale cada respuesta (herramienta y semestre) y si la respondió la IA o un mensaje de respaldo, para saber cuánto confiar en ella.
- HU-5. Como persona afiliada, quiero que un botón de la respuesta me lleve a la ficha o a la comparación que menciona.
- HU-6. Como persona afiliada, quiero que un error o el límite de preguntas me lo digan con amabilidad y me dejen reintentar.
- HU-7. Como persona que usa teclado o lector de pantalla, quiero que el foco quede dentro del chat mientras está abierto, que Escape lo cierre y que el foco vuelva a donde estaba.

## Definiciones

- **Ventana del chat:** el diálogo modal con el título "Pregúntale a los datos". Es una sola y no tiene pestañas.
- **Conversación:** la lista de mensajes de la persona y del asistente de esta pestaña, en el orden en que ocurrieron. Vive solo en memoria (RF-10, RF-43).
- **Mensaje de la persona:** el texto enviado, sin espacios al inicio y al final. **Mensaje del asistente:** se arma con una respuesta válida y lleva su texto, sus fuentes, sus sugerencias, su acción y si es de respaldo.
- **Respuesta válida:** un objeto con `data` objeto y `data.respuesta` de tipo texto. Las listas ausentes o que no son listas cuentan como vacías.
- **Chat habilitado:** la página está montada y el estado del back es `listo`.
- **Respuesta en curso:** una petición `POST /chat` hecha que aún no terminó. Hay como máximo una.
- **Contexto de EPS:** las EPS que acompañan al mensaje (D-3). En `/`, la selección leída de `?eps=` (definición de la 004). En `/eps/{epsId}` con un `epsId` del catálogo, ese `epsId`. En otra ruta, ninguna.
- **Ruta de la acción:** para `tipo: "ver-ficha"`, `/eps/{primer epsId de accion.eps que está en el catálogo}`. Para `tipo: "comparar"`, `/?eps=` seguido de los `epsId` de `accion.eps` que están en el catálogo, en el orden recibido, sin repetidos y unidos por una coma literal. Se compara exacto, sin pasar a minúsculas. No hay ruta si `accion` es `null`, si `tipo` es otro, si ningún `epsId` está en el catálogo o si `accion.texto` está vacío.
- **Etiqueta de herramienta:** texto fijo del front para cada `herramienta` conocida de la arquitectura (D-4):

  | `herramienta` | Etiqueta |
  | --- | --- |
  | `panorama_medellin` | Panorama de Medellín |
  | `comparar_eps` | Comparación de EPS |
  | `ficha_eps` | Ficha de la EPS |
  | `ranking` | Ranking de EPS |
  | `motivos` | Motivos de reclamo |
  | `guia_reclamo` | Guía de reclamo |

  Una herramienta que no está en la tabla se muestra con su nombre tal cual.
- **Pregunta inicial:** "¿Cómo reclamo a mi EPS?" (`docs/diseno.md`). La usan "Mi reclamo" y el botón del aviso (D-2).
- **Preguntas sugeridas iniciales** (S-1, tomadas de `BRIEF.md`): "¿Qué EPS tiene más reclamos en Medellín?", "¿Qué EPS tiene más reclamos por medicamentos?" y "¿Qué hago si me niegan un medicamento?".

## Requisitos funcionales (EARS)

### Abrir y cerrar

- RF-1: EL SISTEMA muestra en toda ruta, incluidas la 404 y la ficha "no encontrada", un botón flotante circular de 56 × 56 px fijo a 16 px de los bordes inferior y derecho de la ventana del navegador, con un ícono y el nombre accesible "Abrir el chat". Es igual en el HTML del servidor y en la hidratación.
- RF-2: EL SISTEMA muestra en el encabezado, después de "Sobre el proyecto", un botón "Mi reclamo". Reemplaza RF-15 de la 001.
- RF-3: EL SISTEMA muestra en el aviso discreto el texto "¿Tienes un problema con tu EPS?" seguido de un botón "Te orientamos". Así el aviso sigue diciendo "¿Tienes un problema con tu EPS? Te orientamos", y conserva el botón "Cerrar aviso". Precisa RF-16 de la 001.
- RF-4: CUANDO la persona activa el botón flotante, EL SISTEMA abre la ventana del chat como diálogo modal titulado "Pregúntale a los datos".
- RF-5: CUANDO la persona activa "Mi reclamo" o "Te orientamos", EL SISTEMA abre la ventana y, si el chat está habilitado y no hay una respuesta en curso, envía la pregunta inicial como mensaje de la persona. Si no, la deja escrita en la caja de texto, reemplazando lo que hubiera, sin enviarla (D-2).
- RF-6: CUANDO la ventana se abre, EL SISTEMA lleva el foco a la caja de texto si el chat está habilitado o, si no, al botón "Cerrar el chat".
- RF-7: MIENTRAS la ventana está abierta, EL SISTEMA mantiene el foco del teclado dentro de ella, deja inerte la página de detrás y no deja desplazarla.
- RF-8: CUANDO la persona activa "Cerrar el chat", pulsa Escape o toca fuera de la ventana, EL SISTEMA cierra la ventana y devuelve el foco al control que la abrió. Si ese control ya no está en la página o no tenía el foco, lo devuelve al botón flotante.
- RF-9: MIENTRAS el ancho de la ventana del navegador es menor de 640 px, EL SISTEMA muestra la ventana del chat a pantalla completa. Desde 640 px la muestra como un panel de 384 px de ancho, con un alto igual al menor entre 640 px y el alto de la ventana menos 32 px, a 16 px de los bordes inferior y derecho, y con un fondo oscuro translúcido detrás (S-1).
- RF-10: EL SISTEMA conserva la conversación, el texto de la caja y la respuesta en curso mientras la pestaña siga abierta y sin recargar, también al cerrar y volver a abrir la ventana y al navegar entre páginas con los enlaces de la app. Al recargar, la conversación empieza vacía.

### Contenido de la ventana

- RF-11: EL SISTEMA muestra en la ventana, siempre visible junto a la caja de texto, el aviso "Tu texto se envía a Google Gemini; no escribas datos personales.". Ese aviso es también la descripción accesible del diálogo.
- RF-12: MIENTRAS la conversación está vacía, EL SISTEMA muestra el texto "Respondo preguntas sobre los reclamos a las EPS en Medellín y te oriento para reclamar. Prueba con una de estas:" y, como botones, las tres preguntas sugeridas iniciales.
- RF-13: CUANDO la persona activa una pregunta sugerida, sea inicial o del back (RF-30), EL SISTEMA la envía como mensaje de la persona sin cambiar el texto de la caja.
- RF-14: EL SISTEMA ofrece una caja de texto de varias líneas con el nombre accesible "Escribe tu pregunta", que no admite más de 1.000 caracteres, con el texto visible "Máximo 1.000 caracteres.", y un botón "Enviar". No muestra contador.
- RF-15: CUANDO la persona activa "Enviar" o pulsa Enter sin Mayúsculas en la caja, y la caja no está vacía ni tiene solo espacios, EL SISTEMA agrega el texto sin espacios al inicio y al final como mensaje de la persona, vacía la caja y envía la conversación. Mayúsculas + Enter inserta un salto de línea.
- RF-16: MIENTRAS la caja está vacía o tiene solo espacios, o hay una respuesta en curso, o el chat no está habilitado, EL SISTEMA muestra "Enviar" deshabilitado. MIENTRAS hay una respuesta en curso o el chat no está habilitado, también muestra deshabilitadas las preguntas sugeridas. La caja solo se deshabilita cuando el chat no está habilitado.

### Envío

- RF-17: CUANDO se envía un mensaje, EL SISTEMA llama a `POST /chat` con `mensajes` igual a los últimos 12 mensajes de la conversación, de la persona y del asistente, en orden, terminando en el mensaje nuevo, cada uno con `rol` y `texto`. La ventana sigue mostrando toda la conversación (D-1).
- RF-18: SI el texto de un mensaje del asistente supera 1.000 caracteres, ENTONCES EL SISTEMA lo envía recortado a sus primeros 1.000 caracteres y lo sigue mostrando completo.
- RF-19: CUANDO se envía un mensaje con un contexto de EPS no vacío, EL SISTEMA agrega `epsSeleccionadas` con esos `epsId` en su orden. Con el contexto vacío no envía el campo (D-3).
- RF-20: EL SISTEMA tiene como máximo una respuesta en curso. Un envío mientras otra está en curso no hace una petición.
- RF-21: MIENTRAS hay una respuesta en curso, EL SISTEMA muestra al final de la conversación el texto "Buscando la respuesta…".
- RF-22: CUANDO la persona cierra la ventana o navega a otra página con una respuesta en curso, EL SISTEMA no la cancela, y al llegar la respuesta la agrega a la conversación.

### Respuesta

- RF-23: CUANDO `POST /chat` responde con una respuesta válida, EL SISTEMA agrega a la conversación un mensaje del asistente con `data.respuesta` tal cual. Lo muestra como texto plano que conserva los saltos de línea: no interpreta HTML ni Markdown ni convierte direcciones en enlaces.
- RF-24: CUANDO la respuesta trae `fuentes` no vacías, EL SISTEMA muestra bajo ese mensaje la línea "Fuentes: " seguida de cada fuente, en el orden recibido y separadas por " · ". Cada fuente es su etiqueta de herramienta y, si `semestre` no está vacío, el semestre tal cual entre paréntesis. Ejemplo: "Fuentes: Ranking de EPS (2026-S1) · Guía de reclamo" (D-4).
- RF-25: SI `generadoPor` es `"respaldo"`, ENTONCES EL SISTEMA muestra bajo ese mensaje el texto "Respuesta automática de respaldo, sin IA.".
- RF-26: CUANDO la respuesta trae una `accion` con ruta de la acción, EL SISTEMA muestra bajo ese mensaje un enlace con aspecto de botón, con el texto `accion.texto` tal cual, hacia esa ruta.
- RF-27: SI la `accion` no tiene ruta de la acción (es `null`, el tipo es desconocido, ninguna EPS está en el catálogo o el texto está vacío), ENTONCES EL SISTEMA no muestra el botón de acción y muestra el resto de la respuesta.
- RF-28: CUANDO la persona activa el botón de acción, EL SISTEMA cierra la ventana conservando la conversación y navega a la ruta dentro de la app, sin recargar y agregando una entrada al historial. En `/`, la selección se aplica como en RF-16 de la 004 y reemplaza la anterior.
- RF-29: EL SISTEMA conserva el botón de acción, las fuentes y el indicador de respaldo de cada mensaje del asistente mientras siga en la conversación.
- RF-30: MIENTRAS no hay respuesta en curso ni error a la vista, EL SISTEMA muestra como botones las `sugerencias` del último mensaje de la conversación, si es del asistente, en el orden recibido y sin recortar. Las sugerencias de mensajes anteriores no se muestran.

### Errores

- RF-31: SI `POST /chat` responde 429, ENTONCES EL SISTEMA muestra al final de la conversación "Has hecho muchas preguntas seguidas. Espera un minuto y vuelve a intentarlo." con un botón "Reintentar", sin bloquear el envío ni mostrar un tiempo de espera (D-5).
- RF-32: SI el envío termina en `tiempo-agotado`, ENTONCES EL SISTEMA muestra "La respuesta tardó demasiado. Vuelve a intentarlo." con "Reintentar".
- RF-33: SI el envío termina en `sin-red`, ENTONCES EL SISTEMA muestra "No pudimos comunicarnos con el servidor. Revisa tu conexión y vuelve a intentarlo." con "Reintentar".
- RF-34: SI el envío termina en `problema` con un estado distinto de 429, o en `respuesta-invalida`, `peticion-invalida` o `sin-configuracion`, o con una respuesta que no es válida, ENTONCES EL SISTEMA muestra "No pudimos responder tu pregunta. Vuelve a intentarlo." con "Reintentar".
- RF-35: SI el envío termina en `cancelada`, ENTONCES EL SISTEMA no muestra ningún error.
- RF-36: EL SISTEMA no muestra el estado HTTP ni el `title` o el `detail` del problema del back. El mensaje de la persona que no tuvo respuesta sigue en la conversación.
- RF-37: CUANDO la persona activa "Reintentar", EL SISTEMA quita el error y repite el envío con la misma conversación.
- RF-38: CUANDO la persona envía un mensaje nuevo con un error a la vista, EL SISTEMA quita el error y envía la conversación completa según RF-17, incluido el mensaje que no tuvo respuesta.

### Estado del back

- RF-39: MIENTRAS el chat no está habilitado, EL SISTEMA muestra deshabilitados la caja, "Enviar" y las preguntas sugeridas, y muestra el texto visible "Podrás preguntar cuando conectemos con los datos.".
- RF-40: MIENTRAS la ventana está abierta y el estado del back no es `listo`, EL SISTEMA muestra dentro de la ventana el aviso de conexión de la 003 con los textos de RF-7 de la 005. Con `conectando`, "Conectando con los datos… {contador} s". Con `sin-conexion`, "No pudimos conectar con los datos." y, si hay URL base, un botón "Reintentar" que llama a `reintentar()` del estado del back.
- RF-41: EL SISTEMA muestra el botón flotante, "Mi reclamo" y "Te orientamos" habilitados en todo estado del back.
- RF-42: CUANDO el chat pasa a estar habilitado con la ventana abierta, EL SISTEMA habilita los controles sin que la persona reabra la ventana. Una pregunta dejada en la caja (RF-5) no se envía sola.

### Privacidad

- RF-43: EL SISTEMA no escribe en `localStorage`, `sessionStorage`, cookies, la URL ni la consola ningún mensaje de la conversación ni de sus respuestas.
- RF-44: EL SISTEMA envía la conversación solo al back con `enviarChat`, con `mensajes` y, si aplica, `epsSeleccionadas`, y no la envía a ningún otro destino.

### Accesibilidad y adaptación

- RF-45: EL SISTEMA presenta la conversación como una región de registro (`role="log"`) con el nombre "Conversación". Cada mensaje lleva, solo para tecnologías de apoyo, el prefijo "Tú:" o "Respuesta:". El texto "Buscando la respuesta…" y los errores también van dentro del registro.
- RF-46: EL SISTEMA da a cada control nuevo un indicador de foco visible, un objetivo táctil de al menos 44 × 44 px y uso completo con teclado. Son el botón flotante, "Mi reclamo", "Te orientamos", "Cerrar el chat", la caja, "Enviar", las preguntas sugeridas, el botón de acción, "Reintentar" y el "Reintentar" de conexión.
- RF-47: EL SISTEMA escribe los textos del chat en neutros con contraste de al menos 4,5:1 sobre su fondo, y el ícono y el contorno del botón flotante tienen al menos 3:1. No usa colores de EPS en el chat.
- RF-48: MIENTRAS el ancho de la ventana es de 375 px o de 1280 px, EL SISTEMA muestra cada página y la ventana del chat abierta sin desplazamiento horizontal, también con mensajes que tienen palabras o direcciones largas sin espacios, y con texto de al menos 16 px.
- RF-49: MIENTRAS el sistema o el navegador prefieren el modo oscuro, EL SISTEMA muestra el botón flotante, la ventana, la caja y sus botones con los mismos colores que en modo claro (RF-28 de la 001, RF-53 de la 003).

## Requisitos no funcionales

- RNF-1: El front no calcula ni formatea cifras (principio 3). Las búsquedas de RNF-1 de la 003 siguen sin coincidencias nuevas: ni `.slice(`, `.filter(` ni `Math.` en el código del chat. Los únicos números que el chat maneja son índices y largos de la conversación para RF-17 y RF-18, que son datos de la interfaz y no cifras del back.
- RNF-2: Solo `src/lib/api-client.ts` hace `fetch` y solo `src/lib/cache-medellin.ts` toca `localStorage`. Nada en `src` (sin pruebas) usa `sessionStorage` ni `document.cookie`. El código del chat no usa `console.`. Solo `src/lib/url-navegador.ts` usa `history.` o `location.`.
  - No cambian `api-client.ts`, `cache-medellin.ts`, `estado-back.ts`, `useEstadoBack.ts`, `useCopiaLeida.ts`, `catalogo-eps.ts`, `seleccion-url.ts`, el respaldo, `api-types.ts` ni el contrato.
  - Solo se amplían `url-navegador.ts` (una función de lectura de la ruta actual) y `tipos-api.ts` (alias de tipos del chat).
- RNF-3: La lógica del chat vive fuera de los componentes y se prueba con Vitest. Eso incluye la conversación, el envío único, los límites, el contexto de EPS, la ruta de la acción, las fuentes y la clasificación de errores. Los componentes solo dibujan.
- RNF-4: Sin dependencias nuevas. La ventana es un `<dialog>` nativo, como el panel inferior de la 004.
- RNF-5: `pnpm build` termina sin errores con `cacheComponents`. La consola queda sin errores ni advertencias de hidratación en `/`, `/sobre`, `/eps/savia` y `/no-existe` a 375 × 812 y 1280 × 800.
- RNF-6: TypeScript estricto, sin `any`, sin `as` para forzar tipos de la respuesta y sin `@ts-ignore`. Los tipos salen de `src/lib/tipos-api.ts`.
- RNF-7: Identificadores de negocio en español sin tildes (`enviarPregunta`, `VentanaChat`) y textos de interfaz en español.
- RNF-8: Ninguna clave de IA en el front. Solo se lee `NEXT_PUBLIC_API_URL`.

## Casos límite

- **Hoy, sin back ni variable (S-2):** el botón flotante se ve y abre la ventana. Dentro se ven "No pudimos conectar con los datos." sin "Reintentar", el texto de RF-39 y los controles deshabilitados. "Mi reclamo" deja la pregunta escrita y no hace peticiones.
- **Back dormido:** "Conectando con los datos… N s" dentro de la ventana. Al pasar a `listo`, los controles se habilitan (RF-42), y la pregunta dejada por "Mi reclamo" espera a que la persona pulse "Enviar".
- **"Mi reclamo" con una respuesta en curso:** la pregunta queda en la caja, reemplazando lo que hubiera (RF-5).
- **Doble clic rápido en "Enviar" o Enter repetido:** una sola petición (RF-20).
- **Más de 12 mensajes:** se envían los 12 últimos y la ventana muestra todos (RF-17).
- **Texto pegado de más de 1.000 caracteres:** la caja lo corta a 1.000, que es el comportamiento del navegador con el límite de RF-14.
- **Respuesta del asistente de más de 1.000 caracteres:** se muestra completa y se envía recortada en los mensajes siguientes (RF-18).
- **`accion` "ver-ficha" hacia la ficha en la que ya se está:** se cierra la ventana y la página no cambia.
- **`accion` "comparar" estando en `/?eps=sura`:** la URL pasa a la de la acción, que reemplaza la selección, y "Atrás" vuelve a `/?eps=sura` (RF-28).
- **`accion` con `["Savia"]`, `["foo"]`, `[]`, tipo `"otro"` o texto vacío:** sin botón de acción (RF-27).
- **`accion` "comparar" con `["savia", "foo", "savia", "sura"]`:** ruta `/?eps=savia,sura`.
- **429 repetido:** cada "Reintentar" puede volver a dar 429, con el mismo mensaje (RF-31).
- **Tiempo agotado (25 s, límite de la 002):** mensaje de RF-32 con "Reintentar".
- **El back responde 200 sin `data.respuesta` de texto:** mensaje de RF-34.
- **Cerrar la ventana o navegar con una respuesta en curso:** la respuesta aparece al reabrir (RF-22).
- **Recargar la página:** la conversación empieza vacía y no queda nada en el navegador (RF-10, RF-43).
- **Dos pestañas:** cada una tiene su propia conversación.
- **Palabras o direcciones muy largas en una respuesta:** se parten sin desplazamiento horizontal (RF-48).
- **Rotar el celular o cambiar el ancho con la ventana abierta:** pasa de pantalla completa a panel, o al revés, sin cerrarse (RF-9).
- **Panel inferior de la 004 abierto:** el botón flotante queda detrás del fondo oscuro e inerte.
- **Ventana del chat abierta:** "Mi reclamo", "Te orientamos" y el panel de la 004 quedan inertes detrás (RF-7).
- **`/sobre` ahora pide `GET /salud`:** porque el chat del marco común usa `useEstadoBack()` (Contexto).
- **JavaScript desactivado o aún sin hidratar:** el botón flotante, "Mi reclamo" y "Te orientamos" se ven pero no responden, como "Cerrar aviso" en la 001.
- **Modo oscuro del sistema:** todo el chat sigue claro (RF-49).

## Fuera de alcance

- Recordar el aviso cerrado en `localStorage` (007).
- Flujo guiado de reclamo con preguntas de opción múltiple (versión 2 de la arquitectura).
- Mostrar el tiempo de `Retry-After` o bloquear el envío tras un 429 (D-5). Haría falta que el cliente de la 002 expusiera las cabeceras.
- Borrar la conversación, empezar una nueva, guardarla, exportarla o compartirla.
- Respuestas en streaming, Markdown, enlaces dentro del texto, voz o adjuntos.
- Cambiar el contrato, el cliente de la 002 o el comportamiento del back (límites, filtros de datos personales, herramientas).
- Las 5 preguntas de prueba del chat (tarea aparte de José en el back).
- Ajustes del prototipo aprobado (S-1).

## Criterios de finalización

- `pnpm lint && pnpm typecheck && pnpm build && pnpm test` sin errores, con el back apagado y sin `NEXT_PUBLIC_API_URL`.
- `pnpm test` cubre:
  - Los últimos 12 mensajes y el recorte a 1.000 (RF-17, RF-18).
  - Contexto de EPS en `/`, `/eps/savia`, `/eps/foo` y `/sobre` (RF-19).
  - Ruta de la acción en cada caso límite (RF-26, RF-27).
  - Línea de fuentes con herramientas conocidas, desconocidas y sin semestre (RF-24).
  - Clasificación de cada error y `cancelada` sin error (RF-31 a RF-35).
  - Envío único (RF-20).
  - Pregunta inicial habilitado, no habilitado y con respuesta en curso (RF-5).
  - Reintento y mensaje nuevo tras un error (RF-37, RF-38).
  - Conversación conservada al cerrar y reabrir (RF-10, RF-22).
  - Sin escrituras en almacenamiento ni consola (RF-43).
  - Vista: apertura, foco y retorno del foco, Escape, controles deshabilitados por estado, respuesta con fuentes, respaldo, acción y sugerencias, y errores (RF-1 a RF-16, RF-21, RF-23 a RF-42, RF-45).
  - HTML del servidor con el botón y la ventana cerrada (RF-1, RNF-5).
- Las búsquedas de RNF-1 y RNF-2 dan lo indicado.
- Chrome DevTools a 375 × 812 y 1280 × 800:
  - Con el back apagado: botón a 16 px de los bordes, ventana a pantalla completa y como panel, controles deshabilitados y "Mi reclamo" sin peticiones.
  - Con un servidor falso:
    - Conversación con fuentes, respaldo y acción hacia la ficha y hacia la comparación.
    - Cuerpo de la petición con 12 mensajes y `epsSeleccionadas`.
    - 429, tiempo agotado y respuesta no válida.
    - "Conectando… N s" y habilitación sin reabrir.
  - Teclado: foco atrapado, Escape y retorno del foco, objetivos de 44 px.
  - Árbol de accesibilidad (diálogo con nombre y descripción, registro "Conversación").
  - Modo oscuro emulado.
  - Sin desplazamiento horizontal.
  - Consola sin errores ni advertencias de hidratación.
  - `localStorage` sin claves nuevas, `sessionStorage` vacío y cookies vacías tras conversar.

## Decisiones del planificador (se confirman al aprobar la spec)

- **P-1.** La ventana es un `<dialog>` modal nativo en todos los anchos, con foco atrapado, Escape y fondo inerte, como el panel de la 004 (RF-4, RF-7, RF-8). Descartados: un panel no modal en escritorio, que exige gestionar el foco a mano y deja la página activa detrás, y una librería de diálogos (RNF-4).
- **P-2.** Pantalla completa por debajo de 640 px (`sm`) y panel de 384 × hasta 640 px desde ahí (RF-9, S-1). Descartado: usar `lg` (1024 px) como la 004, porque en tableta la pantalla completa sobra.
- **P-3.** La conversación vive en un almacén de módulo, fuera de React, como el estado del back. Sobrevive a cerrar la ventana y a navegar, y se pierde al recargar (RF-10). Cerrar la ventana no cancela la respuesta en curso (RF-22). Descartados: borrar la conversación al cerrar (se pierde por un toque accidental) y cancelar al cerrar (la respuesta ya costó una llamada a Gemini).
- **P-4.** El aviso de Gemini está siempre visible junto a la caja y es la descripción del diálogo. No pide aceptación antes del primer envío (RF-11), como piden `docs/diseno.md` y la arquitectura ("la ventana avisa"). Descartado: un paso de aceptación, que no está en los documentos y habría que recordar sin `localStorage`.
- **P-5.** El chat se habilita solo con el back `listo` (arquitectura, paso 3). El botón flotante y los disparadores siempre abren la ventana, que explica la espera (RF-39 a RF-42). Descartado: deshabilitar el botón flotante, porque esconde la explicación.
- **P-6.** El botón de acción es un enlace de Next con aspecto de botón (navegar es un enlace) que cierra la ventana al activarse (RF-26, RF-28). Valida los `epsId` contra el catálogo como la 004 y la 005 (RF-27).
- **P-7.** Un solo envío a la vez. Los errores tienen textos fijos y amables con "Reintentar", y el mensaje sin respuesta se conserva (RF-20, RF-31 a RF-38).
- **P-8.** Enter envía y Mayúsculas + Enter hace un salto de línea. La caja tiene un límite de 1.000 sin contador, con el texto fijo "Máximo 1.000 caracteres." (RF-14, RF-15).
- **P-9.** El botón del aviso es "Te orientamos", la parte final del texto actual del aviso, para no alargarlo a 375 px (RF-3, S-1).
- **P-10.** La respuesta es texto plano con saltos de línea (RF-23). Las fuentes, el respaldo y la acción se conservan en cada mensaje (RF-29). Las sugerencias solo se muestran en el último (RF-30).

## Decisiones tomadas

Camila resolvió las dudas D-1 a D-5 el 4 de diciembre de 2026, todas con la opción recomendada:

- **D-1. Límite de 12 mensajes.** La ventana muestra toda la conversación y solo se envían los 12 últimos mensajes. Cubre RF-17 y RF-18 y el caso límite "Más de 12 mensajes". Razón: la arquitectura dice "recibe los últimos mensajes (máximo 12)", y la persona no pierde lo que ya leyó. Descartados:
  - Guardar y mostrar solo los 12 últimos: la persona pierde de la vista lo que ya leyó.
  - Bloquear el envío al llegar a 12 y pedir una conversación nueva: obliga a agregar "Nueva conversación", que está fuera de alcance.
- **D-2. Pregunta inicial.** "Mi reclamo" y "Te orientamos" usan la misma pregunta, "¿Cómo reclamo a mi EPS?". La envían enseguida si el chat está habilitado y no hay una respuesta en curso; si no, la dejan escrita en la caja, reemplazando lo que hubiera. Cubre RF-5 y RF-42 y la definición "Pregunta inicial". Razón: un toque basta para recibir orientación, la pregunta es fija y no lleva datos personales, y `docs/diseno.md` solo fija esta pregunta. Descartados:
  - Dejarla siempre escrita en la caja para que la persona pulse "Enviar": un paso de más.
  - Usar otra pregunta para el aviso: no está en los documentos.
- **D-3. `epsSeleccionadas`.** En `/`, la selección de `?eps=`; en `/eps/{epsId}`, esa EPS; en otra ruta, ninguna. Cubre RF-19 y la definición "Contexto de EPS". Razón: en la ficha la persona piensa en esa EPS. Descartados:
  - Enviar solo la selección de `/` y nunca la de la ficha: pierde el contexto de la ficha.
  - No enviar nunca el campo: el back no sabría de qué EPS se habla.
- **D-4. Fuentes.** Etiquetas fijas en el front para las seis herramientas de la arquitectura, nombre tal cual para una desconocida y semestre entre paréntesis si no está vacío. Cubre RF-24 y la definición "Etiqueta de herramienta". Razón: hay precedente en los nombres de nivel de riesgo de la 003, no cambia el contrato y "guia_reclamo" no le dice nada a la persona. Descartados:
  - Mostrar el nombre técnico tal cual: no se entiende.
  - Pedir un campo `etiqueta` en `FuenteChat`: es un cambio de contrato.
- **D-5. 429.** Mensaje amable fijo con "Reintentar", sin bloquear el envío ni mostrar un tiempo de espera. Cubre RF-31 y RF-37 y los casos límite "429 repetido" y "Fuera de alcance: `Retry-After`". Razón: el cliente de la 002 no expone `Retry-After` y cambiarlo está fuera de alcance. Descartados:
  - Bloquear el envío 60 s fijos con un contador: añade un estado sin que el back lo pida.
  - Leer `Retry-After` cambiando la 002: es un cambio de otra spec.

## Dudas abiertas

(ninguna)
