# MEMORY — estado del front

Lo actualiza el orquestador al cerrar cada spec. Máximo ~40 líneas: solo lo que la próxima sesión necesita saber.

## Estado actual (2 de diciembre de 2026)
- Repositorio creado con estructura SDD, agentes y skills. Aún no hay código.
- Siguiente: Camila y José hacen el prototipo (ver `docs/diseno.md`) y luego `001-base-front`.

## Decisiones vigentes
- Rutas: `/`, `/eps/[epsId]`, `/sobre`. Chat flotante en todas.
- Sin EPS seleccionadas se muestra Medellín (de caché, sin llamar al back).
- Clave de caché: `mieps:medellin`, invalidada cuando cambia `version` de `/salud`.
- El back aún no está desplegado: usar respuestas de ejemplo de `docs/proyecto/arquitectura.md` hasta que exista la URL de Render.

## Specs cerradas
(ninguna)
