import type { ReactElement } from "react";
import { BarraHorizontal } from "@/components/panorama/BarraHorizontal";
import { largoPorcentaje } from "@/lib/geometria-dibujo";
import { colorSerie } from "@/lib/eps-colores";
import { listaSegura, textoCifra } from "@/lib/panorama-vista";
import type { SerieMotivosDto } from "@/lib/tipos-api";

interface Props {
  readonly motivos: readonly SerieMotivosDto[];
}

export function ListaMotivos({ motivos }: Props): ReactElement {
  return (
    <div className="flex flex-col gap-6">
      {motivos.map((s, i) => {
        const lista = listaSegura(s.principales);
        return (
          <div key={`${s.serieId}-${i}`} className="flex flex-col gap-3">
            <h3 className="text-lg font-medium text-gray-900">{s.etiqueta}</h3>
            {lista.length === 0 ? (
              <p className="text-base text-gray-700">No hay datos para este semestre.</p>
            ) : (
              <ol className="flex flex-col gap-3">
                {lista.map((m, j) => (
                  <li key={`${m.codigo}-${j}`} className="flex flex-col gap-1">
                    <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                      <span className="text-base text-gray-900">{m.etiqueta}</span>
                      <span className="text-base font-semibold tabular-nums text-gray-900">{textoCifra(m.porcentaje, m.porcentajeTexto)}</span>
                    </div>
                    <BarraHorizontal largo={largoPorcentaje(m.porcentaje)} color={colorSerie(s.serieId)} />
                  </li>
                ))}
              </ol>
            )}
          </div>
        );
      })}
    </div>
  );
}
