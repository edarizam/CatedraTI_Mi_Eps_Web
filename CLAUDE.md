@AGENTS.md

## Notas para Claude Code

- La sesión principal es el agente `orquestador` (`.claude/settings.json`). Él coordina a `planificador` (Opus), `implementador` (Haiku) y `revisor` (Sonnet).
- Flujo de trabajo: skill `sdd` y comandos `/sdd-*`. Guía para humanos en `docs/flujo-de-trabajo.md`.
- Skills: `ui-mi-eps` (del proyecto, siempre en cambios visuales), `frontend-design`, `web-design-guidelines` y `vercel-react-best-practices` (externas, se instalan con `bash scripts/instalar-skills.sh`).
- MCP `chrome-devtools` (`.mcp.json`) para verificar en el navegador sin escribir pruebas pesadas.
- Pasa contexto por rutas, no pegues archivos completos. Una spec por sesión; `/clear` al terminar.
