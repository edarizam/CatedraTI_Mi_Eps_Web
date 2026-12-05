# Spec 007 — Sobre el proyecto y aviso recordado
Estado: implementada
Responsable: José · Repositorio: CatedraTI_Mi_Eps_Web · Depende de: 002-cliente-api-y-cache (usa el aviso de la 001 y el de conexión de la 003; el botón "Te orientamos" es de la 006)

## Contexto y objetivo
Dos entregas pequeñas (`tareas/jose.md`): la página `/sobre` y el aviso discreto que recuerda que la persona lo cerró.

Hoy `/sobre` es un marcador ("Esta sección estará disponible pronto") y el aviso solo se recuerda en memoria (RF-17 y RF-18 de la 001; la 006 los dejó igual). `docs/diseno.md`: `/sobre` tiene quiénes somos, objetivo, método, fuentes y licencias (de `/metadatos`), límites y enlace a los repositorios.

Contrato que ya existe (`obtenerMetadatos` de la 002): `GET /metadatos` devuelve `{ data: { territorio, mesDesde, mesHasta, fuentes: { nombre, url, licencia }[] }, meta: { datosHasta } }`. El front muestra esos textos tal cual y no calcula ni formatea (constitución, principio 3).

**Supuesto S-1 (texto provisional).** El texto de Andrés para `/sobre` no está en el repo. Hasta que lo entregue, el contenido fijo (quiénes somos, objetivo, método, límites) es un texto provisional que solo repite lo que ya dicen `BRIEF.md` y `docs/proyecto/` y no incluye cifras. Vive en un único archivo (`src/lib/sobre-vista.ts`) y se reemplaza con `/sdd-change`.

**Supuesto S-2.** El back no está desplegado (MEMORY). Hoy `/sobre` pide `GET /salud` (lo hace el chat del marco común) y, sin URL, queda en "sin conexión": se ve el contenido fijo y un aviso en el bloque de fuentes.

> Nota de cambio (2026-12-04): el texto definitivo de Andrés reemplaza el provisional (S-1). Secciones de `/sobre` en orden: introducción, "La pregunta", "Qué encuentras", "De dónde salen los datos" (fuentes de `/metadatos` y párrafo fijo de alcance), "Cómo leer las cifras", "Privacidad", "Importante" y "Repositorios". Se actualizan RF-1 y RF-3.

## Historias de usuario
- HU-1. Como persona afiliada, quiero saber quién hace esta herramienta, con qué datos y qué límites tiene.
- HU-2. Como persona afiliada, quiero ver las fuentes con su licencia y un enlace a cada una.
- HU-3. Como persona que cerró el aviso, quiero que no vuelva a aparecer en mis próximas visitas.

## Requisitos funcionales (EARS)
- RF-1: EL SISTEMA muestra en `/sobre`, sin esperar al back, el título "Sobre el proyecto", un párrafo de introducción y las secciones fijas "La pregunta", "Qué encuentras", "Cómo leer las cifras", "Privacidad" e "Importante", con el texto de Andrés de `src/lib/sobre-vista.ts` (S-1).
- RF-2: EL SISTEMA muestra en `/sobre` una sección "Repositorios" con enlaces a los repositorios del front y del back (se abren en la misma pestaña, con nombre visible).
- RF-3: EL SISTEMA muestra en `/sobre` la sección "De dónde salen los datos" (antes "Fuentes y licencias"), con la lista de fuentes que pide `obtenerMetadatos` cuando el estado del back es `listo`.
- RF-4: CUANDO `/metadatos` responde con una respuesta válida (`data` objeto con `territorio`, `mesDesde` y `mesHasta` de tipo texto y `fuentes` lista), EL SISTEMA muestra el territorio y el rango `mesDesde` a `mesHasta` y, por cada fuente, su nombre como enlace a `url`, y su licencia, todo tal cual lo manda el back.
- RF-5: SI la respuesta es válida pero `fuentes` está vacía, ENTONCES EL SISTEMA muestra "Aún no hay fuentes para mostrar." (estado vacío).
- RF-6: MIENTRAS el estado del back es `conectando` o la petición está en curso, EL SISTEMA muestra un esqueleto con el texto accesible "Cargando las fuentes…".
- RF-7: MIENTRAS el estado del back es `sin-conexion`, EL SISTEMA muestra el aviso de conexión de la 003 y "Las fuentes aparecerán cuando conectemos con los datos.".
- RF-8: SI la petición falla o la respuesta no es válida, ENTONCES EL SISTEMA muestra "No pudimos cargar las fuentes." con un botón "Reintentar" que repite la petición. Una petición cancelada no muestra error.
- RF-9: EL SISTEMA no guarda nada de `/sobre` en almacenamiento.
- RF-10: CUANDO la persona activa "Cerrar aviso", EL SISTEMA oculta el aviso y guarda en `localStorage` la clave `mieps:aviso-cerrado` con el valor `"1"`. Reemplaza RF-17 de la 001.
- RF-11: CUANDO se carga cualquier ruta y la clave `mieps:aviso-cerrado` vale `"1"`, EL SISTEMA no muestra el aviso. Cualquier otro valor o ausencia lo muestra.
- RF-12: SI `localStorage` falla al leer o al escribir (bloqueado, cuota, navegación privada), ENTONCES EL SISTEMA sigue funcionando: muestra el aviso al leer y, al cerrar, lo oculta en memoria hasta recargar. Reemplaza RF-18 de la 001.
- RF-13: EL SISTEMA renderiza el aviso visible en el HTML del servidor y en la hidratación, y aplica el valor guardado después, sin error de hidratación.

## Requisitos no funcionales
- RNF-1: Contraste AA, foco visible, objetivos táctiles de al menos 44 px, sin scroll horizontal a 375 px.
- RNF-2: Sin dependencias nuevas. Solo `api-client.ts` hace `fetch`. `localStorage` siempre dentro de `try/catch`.
- RNF-3: La conversación del chat sigue sin tocar `localStorage` (RF-43 de la 006).

## Fuera de alcance
Texto definitivo de Andrés (S-1); volver a mostrar el aviso tras cerrarlo; caducidad de la clave.
