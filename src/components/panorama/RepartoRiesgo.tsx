import type { ReactElement } from "react";
import { BarraHorizontal } from "@/components/panorama/BarraHorizontal";
import { largoPorcentaje } from "@/lib/geometria-dibujo";
import { colorSerie } from "@/lib/eps-colores";
import { listaSegura, nombreNivel, textoCifra } from "@/lib/panorama-vista";
import type { SerieRiesgoDto } from "@/lib/tipos-api";

interface Props {
  readonly riesgo: readonly SerieRiesgoDto[];
}

export function RepartoRiesgo({ riesgo }: Props): ReactElement {
  return (
    <div className="flex flex-col gap-6">
      {riesgo.map((s, i) => {
        const niveles = listaSegura(s.clasificaciones);
        return (
          <div key={`${s.serieId}-${i}`} className="flex flex-col gap-3">
            <h3 className="text-lg font-medium text-gray-900">{s.etiqueta}</h3>
            {niveles.length === 0 ? (
              <p className="text-base text-gray-700">No hay datos para este semestre.</p>
            ) : (
              <ul className="flex flex-col gap-3">
                {niveles.map((n, j) => (
                  <li key={`${n.clasificacion}-${j}`} className="flex flex-col gap-1">
                    <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                      <span className="text-base text-gray-900">{nombreNivel(n.clasificacion)}</span>
                      <span className="text-base font-semibold tabular-nums text-gray-900">{textoCifra(n.porcentaje, n.porcentajeTexto)}</span>
                    </div>
                    <BarraHorizontal largo={largoPorcentaje(n.porcentaje)} color={colorSerie("medellin")} />
                  </li>
                ))}
              </ul>
            )}
          </div>
        );
      })}
    </div>
  );
}
