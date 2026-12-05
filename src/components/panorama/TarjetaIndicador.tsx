import type { ReactElement } from "react";
import { TextoVariacion } from "@/components/panorama/TextoVariacion";
import { textoCifra } from "@/lib/panorama-vista";
import type { IndicadorDto } from "@/lib/tipos-api";

interface Props {
  readonly indicador: IndicadorDto;
  readonly unidad: string | undefined;
  readonly semestreBase: string | null;
}

export function TarjetaIndicador({ indicador, unidad, semestreBase }: Props): ReactElement {
  return (
    <div className="flex h-full flex-col gap-1 rounded-lg border border-gray-200 bg-white p-4">
      <p className="text-base text-gray-700">{indicador.etiqueta}</p>
      <p className="text-4xl font-semibold tabular-nums text-gray-900">{textoCifra(indicador.valor, indicador.texto)}</p>
      {unidad !== undefined && <p className="text-base text-gray-700">{unidad}</p>}
      <TextoVariacion variacion={indicador.variacion} semestreBase={semestreBase} />
    </div>
  );
}
