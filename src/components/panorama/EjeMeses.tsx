import type { ReactElement } from "react";
import type { AlineacionEtiqueta, EtiquetaEje } from "@/lib/geometria-dibujo";
import type { PuntoDto } from "@/lib/tipos-api";

const CLASE_ALINEACION: Readonly<Record<AlineacionEtiqueta, string>> = {
  inicio: "absolute top-0 whitespace-nowrap text-sm text-gray-700",
  centro: "absolute top-0 -translate-x-1/2 whitespace-nowrap text-sm text-gray-700",
  fin: "absolute top-0 -translate-x-full whitespace-nowrap text-sm text-gray-700",
};

interface Props {
  readonly etiquetas: readonly EtiquetaEje[];
  readonly puntos: readonly PuntoDto[];
  readonly visibilidad: "celular" | "escritorio";
}

export function EjeMeses({ etiquetas, puntos, visibilidad }: Props): ReactElement {
  return (
    <div aria-hidden="true" className={visibilidad === "celular" ? "relative h-6 @2xl:hidden" : "relative hidden h-6 @2xl:block"}>
      {etiquetas.map((e) => (
        <span key={e.indice} className={CLASE_ALINEACION[e.alineacion]} style={{ left: e.izquierda }}>
          {puntos[e.indice]?.etiqueta}
        </span>
      ))}
    </div>
  );
}
