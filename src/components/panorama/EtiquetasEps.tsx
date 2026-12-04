import { type ReactElement, type RefObject, useEffect, useRef } from "react";
import { MuestraColor } from "@/components/panorama/MuestraColor";
import { type IdEps, nombreEps } from "@/lib/catalogo-eps";

interface Props {
  readonly seleccion: readonly IdEps[];
  readonly habilitado: boolean;
  readonly refInicio: RefObject<HTMLElement | null>;
  readonly onQuitar: (epsId: IdEps) => void;
}

// RF-36: al quitar una etiqueta, el foco va a la siguiente, a la anterior o al primer control del selector.
export function EtiquetasEps({ seleccion, habilitado, refInicio, onQuitar }: Props): ReactElement | null {
  const refLista = useRef<HTMLUListElement>(null);
  const focoPendiente = useRef<IdEps | "inicio" | null>(null);

  useEffect(() => {
    const pendiente = focoPendiente.current;
    if (pendiente === null) return;
    focoPendiente.current = null;
    if (pendiente === "inicio") {
      refInicio.current?.focus();
      return;
    }
    refLista.current?.querySelector<HTMLButtonElement>(`button[data-eps="${pendiente}"]`)?.focus();
  }, [seleccion, refInicio]);

  if (seleccion.length === 0) return null;

  const quitar = (id: IdEps, i: number): void => {
    focoPendiente.current = seleccion[i + 1] ?? seleccion[i - 1] ?? "inicio";
    onQuitar(id);
  };

  return (
    <ul ref={refLista} aria-label="EPS elegidas" className="flex flex-wrap gap-2">
      {seleccion.map((id, i) => (
        <li key={id} className="flex min-h-11 items-center gap-2 rounded-full border border-gray-300 bg-white pl-3 text-base text-gray-900">
          <MuestraColor epsId={id} />
          <span>{nombreEps(id)}</span>
          <button
            type="button"
            data-eps={id}
            aria-label={`Quitar ${nombreEps(id)}`}
            disabled={!habilitado}
            onClick={() => quitar(id, i)}
            className="inline-flex size-11 items-center justify-center rounded-full text-gray-900 hover:bg-gray-100 disabled:cursor-not-allowed disabled:text-gray-700 disabled:hover:bg-transparent"
          >
            <span aria-hidden="true">×</span>
          </button>
        </li>
      ))}
    </ul>
  );
}
