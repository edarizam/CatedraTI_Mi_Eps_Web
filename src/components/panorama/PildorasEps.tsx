import { type ReactElement, useId } from "react";
import { MuestraColor } from "@/components/panorama/MuestraColor";
import { CATALOGO_EPS, type IdEps } from "@/lib/catalogo-eps";
import { colorSerie, fondoSuave } from "@/lib/eps-colores";

const CLASE_PILDORA = "inline-flex min-h-11 items-center gap-2 whitespace-nowrap rounded-full border border-borde bg-white px-3.5 text-base font-medium text-[#334155] hover:bg-fondo disabled:cursor-not-allowed disabled:bg-fondo disabled:text-suave";
const CLASE_PILDORA_ELEGIDA = "inline-flex min-h-11 items-center gap-2 whitespace-nowrap rounded-full border-2 px-3.5 text-base font-semibold text-tinta disabled:cursor-not-allowed";

interface Props {
  readonly seleccion: readonly IdEps[];
  readonly habilitado: boolean;
  readonly ayuda: string | null;
  readonly onAlternar: (epsId: IdEps) => void;
}

export function PildorasEps({ seleccion, habilitado, ayuda, onAlternar }: Props): ReactElement {
  const idTitulo = useId();
  const idAyuda = useId();
  return (
    <div role="group" aria-labelledby={idTitulo} aria-describedby={ayuda === null ? undefined : idAyuda} className="flex min-w-0 flex-col gap-2 lg:flex-1">
      <div className="flex min-w-0 flex-col gap-2 lg:flex-row lg:items-center lg:gap-3">
        <span id={idTitulo} className="shrink-0 px-1 text-base font-semibold text-tinta">Comparar EPS</span>
        <ul className="-mx-1 flex min-w-0 gap-2 overflow-x-auto px-1 py-1 lg:flex-wrap lg:overflow-visible">
          {CATALOGO_EPS.map((e) => {
            const elegida = seleccion.includes(e.epsId);
            return (
              <li key={e.epsId} className="shrink-0">
                <button
                  type="button"
                  aria-pressed={elegida}
                  disabled={!habilitado}
                  onClick={() => onAlternar(e.epsId)}
                  className={elegida ? CLASE_PILDORA_ELEGIDA : CLASE_PILDORA}
                  style={elegida ? { borderColor: colorSerie(e.epsId), backgroundColor: fondoSuave(e.epsId) } : undefined}
                >
                  <MuestraColor epsId={e.epsId} />
                  {e.nombre}
                </button>
              </li>
            );
          })}
        </ul>
      </div>
      {ayuda !== null && <p id={idAyuda} className="px-1 text-base text-suave">{ayuda}</p>}
    </div>
  );
}
