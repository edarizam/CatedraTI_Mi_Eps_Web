import type { ReactElement } from "react";
import { COLORES_EPS, IDS_COLOR } from "@/lib/eps-colores";

export function MuestrarioColores(): ReactElement {
  return (
    <ul aria-label="Colores por EPS" className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {IDS_COLOR.map((id) => (
        <li key={id} className="flex items-center gap-3">
          <span aria-hidden="true" className="size-8 shrink-0 rounded-sm" style={{ backgroundColor: COLORES_EPS[id] }} />
          <span className="font-mono text-base text-gray-900">{id}</span>
        </li>
      ))}
    </ul>
  );
}
