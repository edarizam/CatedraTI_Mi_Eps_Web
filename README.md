# Mi EPS en cifras — Web (front)

Cátedra Industria TI · Universidad Nacional de Colombia, Sede Medellín.
Equipo: Andrés, Juan José, Gerson, Camila y José.

App web para ver cómo les va a las EPS en reclamos en Medellín, comparar las que elijas y preguntarle a un chatbot sobre esos datos o sobre cómo reclamar. La API está en [CatedraTI_Mi_Eps_Api](https://github.com/edarizam/CatedraTI_Mi_Eps_Api).

> **Pregunta:** ¿Qué EPS acumulan más reclamos por cada 10.000 afiliados en Medellín y mejoraron o empeoraron entre el primer semestre de 2025 y el de 2026?
>
> **Hallazgo:** la tasa de reclamos de Savia Salud subió 48 % (de 297,6 a 440,9 por cada 10.000 afiliados).

| | |
| --- | --- |
| App pública | _pendiente (spec 008)_ |
| Video | _pendiente_ |

## Datos

Supersalud, base de reclamos en salud (CC BY 4.0, corte junio de 2026) y ADRES, afiliados BDUA en datos.gov.co (CC BY-SA 4.0, descarga del 1 de diciembre de 2026). El front no calcula: muestra lo que entrega la API.

## Cómo correrlo

```bash
cp .env.example .env.local   # URL de la API
pnpm install
pnpm dev
```

## Cómo usamos la IA

- **En el producto:** el chatbot usa Gemini a través de la API; aquí solo se muestra la conversación.
- **Para construirlo:** desarrollo guiado por especificaciones (SDD) con agentes de Claude Code y verificación en el navegador con Chrome DevTools MCP.

## Cómo trabajamos

| Documento | Para qué |
| --- | --- |
| `docs/constitution.md` | Principios que mandan sobre todo |
| `BRIEF.md` | Qué construimos (aprobado) |
| `docs/diseno.md` | Pantallas, estados y estilo acordados |
| `docs/proyecto/` | Resumen, arquitectura, datos, reparto y entrega |
| `docs/flujo-de-trabajo.md` | **Empieza aquí:** cómo usar los agentes y los comandos `/sdd-*` |
| `tareas/<persona>.md` | Qué le toca a cada quien, con casillas |
| `specs/` | Una carpeta por funcionalidad: spec, plan y tareas |
| `AGENTS.md` | Instrucciones para cualquier agente de código |

Primera vez: instala [Claude Code](https://code.claude.com/docs), corre `bash scripts/instalar-skills.sh`, abre `claude` en esta carpeta y escribe "hola, soy <tu nombre>".
