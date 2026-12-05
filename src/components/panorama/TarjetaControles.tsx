import type { ReactElement } from "react";
import { PildorasEps } from "@/components/panorama/PildorasEps";
import { SelectorSemestre } from "@/components/panorama/SelectorSemestre";
import type { IdEps } from "@/lib/catalogo-eps";
import type { OpcionSemestreDto } from "@/lib/tipos-api";

export interface ControlSemestre {
  readonly opciones: readonly OpcionSemestreDto[];
  readonly seleccionado: string;
  readonly habilitado: boolean;
  readonly onElegir: (semestre: string) => void;
}

interface Props {
  readonly seleccion: readonly IdEps[];
  readonly habilitado: boolean;
  readonly ayuda: string | null;
  readonly onAlternar: (epsId: IdEps) => void;
  readonly semestre: ControlSemestre | null;
}

export function TarjetaControles({ seleccion, habilitado, ayuda, onAlternar, semestre }: Props): ReactElement {
  return (
    <div data-zona="controles" className="relative flex flex-col gap-4 rounded-2xl bg-white p-3 shadow-[0_8px_24px_rgba(15,27,45,0.10)] sm:p-4 lg:flex-row lg:items-start lg:justify-between">
      <PildorasEps seleccion={seleccion} habilitado={habilitado} ayuda={ayuda} onAlternar={onAlternar} />
      {semestre !== null && (
        <SelectorSemestre opciones={semestre.opciones} seleccionado={semestre.seleccionado} habilitado={semestre.habilitado} onElegir={semestre.onElegir} />
      )}
    </div>
  );
}
