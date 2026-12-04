import { type ReactElement, useRef } from "react";
import { EtiquetasEps } from "@/components/panorama/EtiquetasEps";
import { SelectorEps } from "@/components/panorama/SelectorEps";
import type { IdEps } from "@/lib/catalogo-eps";

interface Props {
  readonly seleccion: readonly IdEps[];
  readonly habilitado: boolean;
  readonly ayuda: string | null;
  readonly onAlternar: (epsId: IdEps) => void;
  readonly onQuitar: (epsId: IdEps) => void;
}

// RF-2: barra lateral solo desde lg.
export function BarraLateralEps({ seleccion, habilitado, ayuda, onAlternar, onQuitar }: Props): ReactElement {
  const refPrimera = useRef<HTMLInputElement>(null);
  return (
    <div data-zona="barra-lateral" className="hidden lg:block">
      <div className="flex flex-col gap-4 rounded-lg border border-gray-200 bg-white p-4">
        <SelectorEps
          seleccion={seleccion}
          habilitado={habilitado}
          ayuda={ayuda}
          leyendaVisible={true}
          refPrimera={refPrimera}
          onAlternar={onAlternar}
          etiquetas={<EtiquetasEps seleccion={seleccion} habilitado={habilitado} refInicio={refPrimera} onQuitar={onQuitar} />}
        />
      </div>
    </div>
  );
}
