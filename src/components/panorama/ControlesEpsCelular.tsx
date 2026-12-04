import { type ReactElement, useCallback, useRef, useState } from "react";
import { EtiquetasEps } from "@/components/panorama/EtiquetasEps";
import { PanelInferiorEps } from "@/components/panorama/PanelInferiorEps";
import type { IdEps } from "@/lib/catalogo-eps";
import { CLASE_BOTON_DESHABILITABLE } from "@/lib/panorama-vista";

interface Props {
  readonly seleccion: readonly IdEps[];
  readonly habilitado: boolean;
  readonly ayuda: string | null;
  readonly onAlternar: (epsId: IdEps) => void;
  readonly onQuitar: (epsId: IdEps) => void;
}

// RF-3: botón, ayuda y etiquetas para pantallas menores de lg.
export function ControlesEpsCelular({ seleccion, habilitado, ayuda, onAlternar, onQuitar }: Props): ReactElement {
  const [abierto, setAbierto] = useState(false);
  const refBoton = useRef<HTMLButtonElement>(null);
  const cerrar = useCallback(() => setAbierto(false), []);
  return (
    <div data-zona="celular" className="flex flex-col gap-3 lg:hidden">
      <button
        ref={refBoton}
        type="button"
        aria-haspopup="dialog"
        disabled={!habilitado}
        onClick={() => setAbierto(true)}
        className={CLASE_BOTON_DESHABILITABLE}
      >
        Comparar EPS
      </button>
      {ayuda !== null && <p className="text-base text-gray-700">{ayuda}</p>}
      <EtiquetasEps seleccion={seleccion} habilitado={habilitado} refInicio={refBoton} onQuitar={onQuitar} />
      <PanelInferiorEps
        abierto={abierto}
        seleccion={seleccion}
        habilitado={habilitado}
        refRetorno={refBoton}
        onAlternar={onAlternar}
        onCerrar={cerrar}
      />
    </div>
  );
}
