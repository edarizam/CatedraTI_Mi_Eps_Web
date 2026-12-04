import { type ReactElement, type RefObject, useEffect, useId, useRef } from "react";
import { SelectorEps } from "@/components/panorama/SelectorEps";
import type { IdEps } from "@/lib/catalogo-eps";
import { CLASE_BOTON } from "@/lib/panorama-vista";

interface Props {
  readonly abierto: boolean;
  readonly seleccion: readonly IdEps[];
  readonly habilitado: boolean;
  readonly refRetorno: RefObject<HTMLElement | null>;
  readonly onAlternar: (epsId: IdEps) => void;
  readonly onCerrar: () => void;
}

// RF-22 a RF-26: diálogo modal nativo. showModal da foco atrapado, Escape y fondo oscuro.
export function PanelInferiorEps({ abierto, seleccion, habilitado, refRetorno, onAlternar, onCerrar }: Props): ReactElement {
  const refDialogo = useRef<HTMLDialogElement>(null);
  const refPrimera = useRef<HTMLInputElement>(null);
  const idTitulo = useId();

  // RF-24: Escape, "Cerrar" o el fondo cierran y devuelven el foco al botón.
  const alCerrar = (): void => {
    onCerrar();
    refRetorno.current?.focus();
  };

  // RF-22: abrir y cerrar el diálogo nativo.
  useEffect(() => {
    const dialogo = refDialogo.current;
    if (dialogo === null) return;
    if (abierto && !dialogo.open) {
      dialogo.showModal();
      refPrimera.current?.focus();
    }
    if (!abierto && dialogo.open) dialogo.close();
  }, [abierto]);

  // RF-25: el desplazamiento de la página queda bloqueado mientras el panel está abierto.
  useEffect(() => {
    if (!abierto) return;
    const html = document.documentElement;
    const previo = html.style.overflow;
    html.style.overflow = "hidden";
    return () => {
      html.style.overflow = previo;
    };
  }, [abierto]);

  // RF-26, D-9: al pasar a lg con el panel abierto, se cierra.
  useEffect(() => {
    if (!abierto || typeof window.matchMedia !== "function") return;
    const consulta = window.matchMedia("(min-width: 1024px)");
    const alCambiar = (): void => {
      if (consulta.matches) onCerrar();
    };
    consulta.addEventListener("change", alCambiar);
    return () => consulta.removeEventListener("change", alCambiar);
  }, [abierto, onCerrar]);

  return (
    <dialog
      ref={refDialogo}
      aria-labelledby={idTitulo}
      onClose={alCerrar}
      onClick={(e) => {
        if (e.target === e.currentTarget) onCerrar();
      }}
      className="m-0 mt-auto max-h-[60vh] w-full max-w-full overflow-y-auto rounded-t-xl border-0 bg-white p-0 text-gray-900 backdrop:bg-gray-900/50"
    >
      {abierto && (
        <div className="flex flex-col gap-4 p-4">
          <h2 id={idTitulo} className="text-lg font-semibold text-gray-900">
            Comparar EPS
          </h2>
          <SelectorEps
            seleccion={seleccion}
            habilitado={habilitado}
            ayuda={null}
            leyendaVisible={false}
            refPrimera={refPrimera}
            etiquetas={null}
            onAlternar={onAlternar}
          />
          <button type="button" onClick={onCerrar} className={CLASE_BOTON}>
            Cerrar
          </button>
        </div>
      )}
    </dialog>
  );
}
