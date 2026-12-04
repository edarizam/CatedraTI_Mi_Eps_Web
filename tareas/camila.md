# Camila — panorama, comparación y ficha

## Antes de las specs (con José)

- [ ] Prototipo de las pantallas de `docs/diseno.md` (celular y escritorio): panorama, selector de EPS (barra lateral y panel inferior), ficha, chat abierto y estado "conectando". Aprobarlo con el equipo y ajustar `docs/diseno.md` si cambió algo.

## Specs

- [x] **001-base-front** (con José) · Depende de: prototipo
  Next.js con App Router, TypeScript estricto, Tailwind, ESLint, pnpm. Scripts `dev`, `build`, `lint`, `typecheck`, `gen:api`. Layout con encabezado ("Sobre el proyecto", "Mi reclamo"), aviso discreto cerrable y espacio para el botón del chat. Colores de EPS en `src/lib/eps-colores.ts`. Página `/` provisional. Verificación a 375 px y 1280 px.

- [ ] **003-panorama-medellin** · Depende de: 002
  Página `/` con el panorama de Medellín: título, resumen, indicadores, ranking, tendencia mensual, top 5 motivos, riesgo y selector de semestre. Primera pintura desde caché o respaldo. Estados cargando, vacío (`null` = "menos de 5") y error. Componentes pequeños (`TarjetaIndicador`, `GraficoRanking`, `GraficoTendencia`, `ListaMotivos`); librería de gráficos solo si el plan la nombra.

- [ ] **004-comparacion-eps** · Depende de: 003
  Selector de EPS: barra lateral en escritorio, panel inferior en celular, etiquetas con X, sin límite. Al cambiar la selección llama a `/panorama/comparacion?eps=…` y pinta con los mismos componentes del panorama. Sin selección vuelve a Medellín sin llamar al back. La selección vive en la URL (`?eps=savia,sura`) para poder compartirla. Deshabilitado con explicación mientras el back despierta.

- [ ] **005-ficha-eps** · Depende de: 003
  Página `/eps/[epsId]`: frase resumen, tendencia, motivos generales y específicos, riesgo y botón "Comparar con otras". 404 amable si la EPS no existe. Enlaces a la ficha desde el ranking.

## Otras tareas

- [ ] Probar en tu celular cada pantalla terminada.
- [ ] 5 preguntas de prueba del chat (en `tests/preguntas_chat.md` del back).
