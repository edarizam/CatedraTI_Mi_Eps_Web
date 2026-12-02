#!/usr/bin/env bash
# Instala las skills externas del front en .claude/skills/ (una vez; luego súbelas en un PR para el equipo).
set -euo pipefail
npx -y skills add anthropics/skills --skill frontend-design --agent claude-code
npx -y skills add vercel-labs/agent-skills --skill web-design-guidelines --agent claude-code
npx -y skills add vercel-labs/agent-skills --skill vercel-react-best-practices --agent claude-code
npx -y skills add obra/superpowers --skill systematic-debugging --agent claude-code
echo "Listo. Skills del proyecto ya incluidas: sdd, ui-mi-eps."
