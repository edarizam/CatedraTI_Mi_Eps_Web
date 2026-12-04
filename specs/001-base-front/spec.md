# Spec 001 — Base del front
Estado: implementada
Responsable: Camila y José · Repositorio: CatedraTI_Mi_Eps_Web · Depende de: ninguna (ver supuesto S-1)

## Contexto y objetivo

El repositorio del front aún no tiene código. Esta spec deja la base sobre la que se construyen las specs 002 a 008: el proyecto que instala, corre, se revisa y se construye con los comandos acordados en `AGENTS.md`; el marco común de todas las pantallas (encabezado, aviso discreto y espacio para el botón del chat); los colores fijos por EPS definidos una sola vez; y páginas provisionales en `/` y `/sobre` que las specs 003 y 007 reemplazan.

El stack ya está decidido en `AGENTS.md` y `docs/proyecto/arquitectura.md` (Next.js con App Router, TypeScript estricto, Tailwind CSS, ESLint, pnpm, despliegue en Vercel) y no se rediscute aquí.

**Supuesto S-1.** El prototipo de pantallas (tarea previa en `tareas/camila.md`) aún no está aprobado. Por decisión del equipo, esta spec se basa en `docs/diseno.md`. Los valores marcados como provisionales (gris de Medellín, fondo de página, texto del aviso) y el encabezado, el aviso o el espacio del chat se ajustan con `/sdd-change` si el prototipo aprobado los cambia.

## Usuarios

- **Equipo de desarrollo** (Camila, José y los agentes): necesita comandos que funcionen igual en cualquier computador y en Vercel, y un único lugar para los colores de EPS.
- **Persona afiliada en Medellín** (o quien cuida a un familiar): ve el encabezado y el aviso en todas las pantallas, en celular y escritorio.

## Historias de usuario

- HU-1. Como desarrollador del equipo, quiero instalar, correr, revisar y construir el proyecto con comandos fijos de pnpm para no depender de la configuración de cada computador.
- HU-2. Como desarrollador del equipo, quiero los colores de cada EPS en un solo lugar para que barras, líneas, casillas y etiquetas usen siempre el mismo color.
- HU-3. Como persona afiliada, quiero ver en todas las pantallas el nombre del sitio y el acceso a "Sobre el proyecto" para orientarme sin buscar.
- HU-4. Como persona afiliada, quiero ver un aviso discreto que me ofrece orientación y poder cerrarlo para que no estorbe.
- HU-5. Como persona afiliada en celular, quiero leer todo sin hacer zoom ni desplazarme de lado.

## Definiciones

- **Marco común (layout):** encabezado, aviso discreto, zona de contenido de la página y espacio reservado para el botón flotante del chat. Se repite en todas las rutas, incluida la página 404.
- **Espacio del botón del chat:** espaciador fijo al final del marco común donde la spec 006 pondrá encima el botón flotante (abajo a la derecha). En esta spec solo se reserva; no se dibuja el botón.
- **Controles del chat:** el botón "Mi reclamo" del encabezado y el botón del aviso que abre el chat (`docs/diseno.md`). En esta spec no se dibujan; la spec 006 los agrega y los habilita junto con el chat.
- **Fuente única de colores:** el archivo `src/lib/eps-colores.ts` (fijado en `tareas/camila.md` y en la skill `ui-mi-eps`). Es el único lugar del código con los valores hexadecimales de las EPS y de Medellín.
- **Colores de EPS y Medellín:**

  | epsId | Color | Nota |
  | --- | --- | --- |
  | `coosalud` | `#D85A30` | skill `ui-mi-eps` |
  | `nueva-eps` | `#378ADD` | skill `ui-mi-eps` |
  | `savia` | `#7F77DD` | skill `ui-mi-eps` |
  | `sanitas` | `#D4537E` | skill `ui-mi-eps` |
  | `salud-total` | `#BA7517` | skill `ui-mi-eps` |
  | `sura` | `#1D9E75` | skill `ui-mi-eps` |
  | `medellin` | `#374151` | provisional (S-1) |

- **Fondo de página:** `#FFFFFF`, provisional (S-1).

## Requisitos funcionales (EARS)

### Proyecto y comandos

- RF-1: CUANDO se ejecuta `pnpm install` en un clon limpio, EL SISTEMA instala las dependencias sin errores usando solo pnpm, con la versión de pnpm fijada en el proyecto.
- RF-2: CUANDO se ejecuta `pnpm dev`, EL SISTEMA sirve la aplicación en `http://localhost:3000` y la ruta `/` responde con el marco común.
- RF-3: CUANDO se ejecuta `pnpm lint`, EL SISTEMA revisa el código con ESLint y termina sin errores.
- RF-4: CUANDO se ejecuta `pnpm typecheck`, EL SISTEMA verifica los tipos en modo estricto sin emitir archivos y termina sin errores.
- RF-5: CUANDO se ejecuta `pnpm build`, EL SISTEMA construye la aplicación para producción sin errores.
- RF-6: CUANDO se ejecuta `pnpm gen:api`, EL SISTEMA genera `src/lib/api-types.ts` con openapi-typescript a partir del `openapi.json` leído de la ruta local `OPENAPI_PATH` si está definida, o descargado de la rama `main` del back si no lo está.
- RF-7: SI el `openapi.json` no existe o no se puede descargar al ejecutar `pnpm gen:api`, ENTONCES EL SISTEMA termina con un código de salida distinto de 0 y un mensaje que indica el origen que intentó leer. En esta spec no se exige que `gen:api` corra con éxito ni que `src/lib/api-types.ts` exista; generarlo y usarlo es de la spec 002.

### Colores de EPS

- RF-8: EL SISTEMA define en la fuente única de colores los valores de las seis EPS y de `medellin`, exactamente los de la tabla de Definiciones para cada `epsId`.
- RF-9: EL SISTEMA toma de la fuente única de colores los valores que usan tanto los componentes como las clases de estilo (las clases de Tailwind los leen de ese archivo o de variables CSS inyectadas desde él). Criterio: al buscar sin distinguir mayúsculas cada uno de los 7 hexadecimales en el repositorio, excluyendo `specs/`, `docs/` y `.claude/`, hay una sola coincidencia, en `src/lib/eps-colores.ts`.
- RF-10: EL SISTEMA usa como pareja de Medellín sobre el fondo de página `#374151` sobre `#FFFFFF`, con contraste de al menos 4,5:1.

### Marco común

- RF-11: EL SISTEMA muestra el marco común (encabezado, aviso discreto, contenido y espacio del chat) en toda ruta de la aplicación.
- RF-12: EL SISTEMA declara el idioma del documento como español (`lang="es"`).
- RF-13: EL SISTEMA muestra en el encabezado el nombre "Mi EPS en cifras" como enlace a `/`.
- RF-14: EL SISTEMA muestra en el encabezado un enlace con el texto "Sobre el proyecto" hacia `/sobre`.
- RF-15: EL SISTEMA no muestra en el encabezado el botón "Mi reclamo"; la spec 006 lo agrega y lo habilita junto con el chat.
- RF-16: EL SISTEMA muestra bajo el encabezado un aviso discreto con el texto "¿Tienes un problema con tu EPS? Te orientamos" y un botón con `aria-label` "Cerrar aviso"; el aviso no incluye botón para abrir el chat, que agrega y habilita la spec 006.
  - Nota: el aviso es provisional. Por diseño se muestra tal cual, con texto fijo y sin acción para orientar, hasta que la spec 006 le agregue el botón que abre el chat.
- RF-17: CUANDO la persona activa "Cerrar aviso", EL SISTEMA oculta el aviso mientras la pestaña siga abierta y sin recargar, también al navegar entre páginas por los enlaces de la app, sin guardar nada en el navegador (el estado vive en un componente cliente del marco común).
- RF-18: CUANDO la persona recarga la página después de cerrar el aviso, EL SISTEMA vuelve a mostrar el aviso (recordarlo cerrado es de la spec 007).
- RF-19: EL SISTEMA incluye al final del marco común, en toda página y también cuando la página es más corta que la ventana, un espaciador fijo de al menos 72 px de alto (botón de 56 px más margen de 16 px), de modo que al desplazarse hasta el final ningún contenido quede debajo de un área de 56 × 56 px situada a 16 px de los bordes inferior y derecho.

### Páginas provisionales y 404

- RF-20: EL SISTEMA muestra en `/`, dentro del marco común, la línea "El panorama de Medellín estará aquí pronto".
- RF-21: EL SISTEMA muestra en `/` un muestrario con los 7 colores de la fuente única (las seis EPS y `medellin`), en el orden de la tabla de Definiciones; cada entrada es una muestra cuadrada del color junto a su `epsId` escrito en el color de texto del cuerpo (neutro oscuro), nunca en el color de la EPS.
- RF-22: EL SISTEMA muestra en `/sobre`, dentro del marco común, una página provisional mínima con el título "Sobre el proyecto" y la línea "Esta sección estará disponible pronto"; la spec 007 la reemplaza.
- RF-23: SI la persona abre una URL que no existe en la aplicación (por ejemplo `/no-existe`), ENTONCES EL SISTEMA responde con la página 404 por defecto de Next.js dentro del marco común, legible también con el modo oscuro del sistema (RF-28).

### Accesibilidad y adaptación

- RF-24: EL SISTEMA muestra un indicador de foco visible en cada enlace y botón del marco común al recorrerlos con el teclado.
- RF-25: EL SISTEMA ofrece en el marco común objetivos táctiles de al menos 44 × 44 px para cada enlace y botón.
- RF-26: MIENTRAS el ancho de la ventana es de 375 px, EL SISTEMA muestra el encabezado, el aviso, `/` y `/sobre` sin desplazamiento horizontal y con texto de cuerpo de al menos 16 px.
- RF-27: MIENTRAS el ancho de la ventana es de 1280 px, EL SISTEMA muestra el encabezado, el aviso, `/` y `/sobre` sin desplazamiento horizontal.
- RF-28: MIENTRAS el sistema o el navegador prefieren el modo oscuro (`prefers-color-scheme: dark`), EL SISTEMA muestra `/`, `/sobre` y la 404 con fondo `#FFFFFF` y el texto del cuerpo en el mismo neutro oscuro que en modo claro. La app no tiene modo oscuro, y ningún estilo de Next.js (como el de su 404 por defecto) cambia esos colores.

## Requisitos no funcionales

- RNF-1: TypeScript en modo estricto; ningún `any` explícito en el código de esta spec.
- RNF-2: Solo existe el lockfile de pnpm; no hay `package-lock.json` ni `yarn.lock`. El gestor y su versión quedan declarados en el proyecto (requisito de Vercel según `docs/proyecto/arquitectura.md`).
- RNF-3: Solo se agregan las dependencias que nombre el plan.
- RNF-4: Contraste AA (≥ 4,5:1 para texto normal) en todo texto del marco común, de las páginas provisionales y de la 404, tanto con el modo claro como con el modo oscuro del sistema.
- RNF-5: La consola del navegador queda sin errores ni advertencias de hidratación al cargar `/` y `/sobre` a 375 px y a 1280 px.
- RNF-6: Estilo sobrio de informe público según `docs/diseno.md`: fondo claro e interfaz en neutros; los colores de EPS solo aparecen en las muestras del muestrario de `/`, no en el marco común ni en textos.
- RNF-7: Ningún archivo `.env*` se lee, imprime ni sube. `OPENAPI_PATH` se toma del entorno del comando `gen:api`, no de un `.env`.
- RNF-8: Identificadores de negocio en español sin tildes; textos de interfaz en español.
- RNF-9: El muestrario de `/` no depende solo del color: cada muestra lleva su `epsId` en texto (RF-21).

## Casos límite

- Ventanas más estrechas que 375 px: se recomienda revisar también a 320 px (el encabezado puede pasar a dos líneas, sin desplazamiento horizontal). Es una recomendación, no un requisito de esta spec.
- Navegación solo con teclado: el orden de foco es nombre del sitio → "Sobre el proyecto" → "Cerrar aviso" → contenido. No hay foco en "Mi reclamo" ni en el botón del aviso porque no se dibujan.
- Aviso cerrado y navegación entre `/` y `/sobre` por los enlaces de la app: el aviso sigue cerrado (RF-17). Tras recargar, siempre vuelve (RF-18).
- Página más corta que la ventana: el espaciador del chat sigue presente (RF-19).
- URL inexistente: 404 por defecto de Next.js con encabezado y aviso (RF-23). La 404 amable de una EPS que no existe es de la spec 005.
- Sistema en modo oscuro: la 404 por defecto de Next.js trae su propio CSS para modo oscuro (texto blanco, fondo negro). Aun así, `/`, `/sobre` y `/no-existe` mantienen el fondo `#FFFFFF` y el texto en el neutro oscuro, y el encabezado y el aviso se leen (RF-28). El texto de la 404 sigue en inglés (H-5).
- JavaScript desactivado o aún sin hidratar: el encabezado y el aviso se ven (se dibujan en el servidor); "Cerrar aviso" puede no responder hasta hidratar.
- `localStorage` bloqueado: esta spec no lo usa (RF-17).
- `pnpm gen:api` sin conexión o sin `openapi.json` publicado en el back: falla con mensaje claro (RF-7) y no afecta a `lint`, `typecheck` ni `build`.
- Un `epsId` que no está en la tabla de colores: no aplica en esta spec; se define en la spec que lo use (003 o 004).

## Fuera de alcance

- Recordar el aviso cerrado entre visitas o recargas con `localStorage` (spec 007).
- Botón flotante y ventana del chat, botón "Mi reclamo" del encabezado y botón del aviso que abre el chat: no se dibujan aquí; la spec 006 los agrega y los habilita.
- Contenido real de `/sobre` y datos de `/metadatos` (spec 007).
- Página 404 personalizada; la 404 amable de `/eps/[epsId]` es de la spec 005.
- Cliente de API, caché de Medellín, respaldo del build, `useEstadoBack`, y generar y versionar `src/lib/api-types.ts` (spec 002).
- Panorama, gráficos, selector de semestre y selector de EPS (specs 003 y 004); ficha `/eps/[epsId]` (spec 005).
- Nombres comerciales de las EPS en el front: los manda el back (specs 003 y 004).
- Despliegue en Vercel y variable `NEXT_PUBLIC_API_URL` (spec 008).
- Ajustes derivados del prototipo aprobado (supuesto S-1).

## Criterios de finalización

- `pnpm install && pnpm lint && pnpm typecheck && pnpm build` termina sin errores en un clon limpio.
- `pnpm gen:api` con un `OPENAPI_PATH` inexistente termina con código distinto de 0 y un mensaje que nombra la ruta (RF-7).
- La búsqueda de cada uno de los 7 hexadecimales (sin distinguir mayúsculas, excluyendo `specs/`, `docs/` y `.claude/`) da una sola coincidencia, en `src/lib/eps-colores.ts` (RF-9).
- El muestrario de `/` muestra los 7 `epsId` en texto neutro oscuro junto a su muestra cuadrada con el color exacto (RF-8, RF-21), y la pareja `#374151` sobre `#FFFFFF` cumple 4,5:1 (RF-10).
- Con `pnpm dev` y Chrome DevTools: capturas de `/` y `/sobre` a 375 × 812 y 1280 × 800, consola sin errores ni advertencias de hidratación y sin desplazamiento horizontal (RF-26, RF-27, RNF-5).
- Cerrar el aviso en `/`, ir a `/sobre` con el enlace "Sobre el proyecto" y comprobar que sigue cerrado; luego recargar y comprobar que vuelve (RF-17, RF-18).
- Al final de `/` (página corta), el área de 56 × 56 px a 16 px de los bordes inferior y derecho no tapa contenido (RF-19).
- Abrir `/no-existe` muestra la 404 por defecto de Next.js con el encabezado y el aviso (RF-23).
- Recorrido con teclado que muestra foco visible en el orden de los casos límite (RF-24).
- Emulando `colorScheme: dark` con Chrome DevTools, en `/`, `/sobre` y `/no-existe` el fondo del `body` es `rgb(255, 255, 255)` y su color de texto es el mismo que en modo claro. Se adjunta la captura de `/no-existe` (RF-23, RF-28, RNF-4).

## Dudas abiertas

(ninguna; D-1 a D-5 y hallazgos H-1 a H-7 del revisor resueltos por Camila el 3 de diciembre de 2026)

## Cambios

- C-1 (3 de diciembre de 2026, hallazgo de T9). En modo oscuro, la 404 por defecto de Next.js dejaba el encabezado y el aviso ilegibles. Camila decidió fijar el fondo y el texto del marco con una regla sin capas, sin reemplazar la 404 (H-5 se mantiene) y sin dependencias nuevas. Se añadió RF-28 y se reforzaron RF-23 y RNF-4.
