import { type ReactElement, type ReactNode, type RefObject, useId } from "react";
import { MuestraColor } from "@/components/panorama/MuestraColor";
import { CATALOGO_EPS, type IdEps } from "@/lib/catalogo-eps";

interface Props {
  readonly seleccion: readonly IdEps[];
  readonly habilitado: boolean;
  readonly ayuda: string | null;
  readonly leyendaVisible: boolean;
  readonly refPrimera: RefObject<HTMLInputElement | null>;
  readonly etiquetas: ReactNode;
  readonly onAlternar: (epsId: IdEps) => void;
}

export function SelectorEps({ seleccion, habilitado, ayuda, leyendaVisible, refPrimera, etiquetas, onAlternar }: Props): ReactElement {
  const idAyuda = useId();
  return (
    <fieldset aria-describedby={ayuda === null ? undefined : idAyuda} className="flex min-w-0 flex-col gap-3">
      <legend className={leyendaVisible ? "mb-1 text-lg font-semibold text-gray-900" : "sr-only"}>Comparar EPS</legend>
      {ayuda !== null && (
        <p id={idAyuda} className="text-base text-gray-700">
          {ayuda}
        </p>
      )}
      {etiquetas}
      <ul className="flex flex-col gap-1">
        {CATALOGO_EPS.map((e, i) => (
          <li key={e.epsId}>
            <label
              className={
                habilitado
                  ? "flex min-h-11 cursor-pointer items-center gap-3 rounded-md px-2 text-base text-gray-900 hover:bg-gray-100"
                  : "flex min-h-11 cursor-not-allowed items-center gap-3 rounded-md px-2 text-base text-gray-700"
              }
            >
              <input
                type="checkbox"
                ref={i === 0 ? refPrimera : undefined}
                checked={seleccion.includes(e.epsId)}
                disabled={!habilitado}
                onChange={() => onAlternar(e.epsId)}
                className="size-5 shrink-0 accent-gray-900"
              />
              <MuestraColor epsId={e.epsId} />
              <span>{e.nombre}</span>
            </label>
          </li>
        ))}
      </ul>
    </fieldset>
  );
}
