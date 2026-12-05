import type { ReactElement } from "react";
import { colorSerie } from "@/lib/eps-colores";
import type { SerieDto } from "@/lib/tipos-api";

interface Props {
  readonly series: readonly SerieDto[];
}

export function LeyendaSeries({ series }: Props): ReactElement {
  return (
    <ul className="flex flex-wrap gap-x-4 gap-y-2">
      {series.map((s, i) => (
        <li key={`${s.serieId}-${i}`} className="flex items-center gap-2 text-base text-gray-900">
          <span aria-hidden="true" className="inline-block size-3 rounded-sm" style={{ backgroundColor: colorSerie(s.serieId) }} />
          {s.etiqueta}
        </li>
      ))}
    </ul>
  );
}
