import type { ReactElement } from "react";
import { listaSegura, textoCifra } from "@/lib/panorama-vista";
import type { SerieDto } from "@/lib/tipos-api";

interface Props {
  readonly series: readonly SerieDto[];
  readonly id: string;
  readonly oculta: boolean;
}

export function TablaTendencia({ series, id, oculta }: Props): ReactElement {
  return (
    <div id={id} hidden={oculta} className="flex flex-col gap-4">
      {series.map((s, i) => (
        <table key={`${s.serieId}-${i}`} className="w-full border-collapse bg-white text-left text-base text-gray-900">
          <caption className="py-2 text-left font-medium">{s.etiqueta}</caption>
          <thead>
            <tr>
              <th scope="col" className="border-b border-gray-300 py-2">
                Mes
              </th>
              <th scope="col" className="border-b border-gray-300 py-2">
                Valor
              </th>
            </tr>
          </thead>
          <tbody>
            {listaSegura(s.puntos).map((p, j) => (
              <tr key={`${p.periodo}-${j}`}>
                <td className="border-b border-gray-200 py-2">{p.etiqueta}</td>
                <td className="border-b border-gray-200 py-2 tabular-nums">{textoCifra(p.valor, p.texto)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ))}
    </div>
  );
}
