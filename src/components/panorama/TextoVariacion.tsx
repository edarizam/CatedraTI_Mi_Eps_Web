import type { ReactElement } from "react";
import { TENDENCIAS } from "@/lib/panorama-vista";
import type { VariacionDto } from "@/lib/tipos-api";

interface Props {
  readonly variacion: VariacionDto | null;
  readonly semestreBase: string | null;
}

export function TextoVariacion({ variacion, semestreBase }: Props): ReactElement {
  if (variacion === null) {
    return <p className="text-base text-gray-700">{`Sin dato para comparar con ${semestreBase}`}</p>;
  }
  const { flecha, lector } = TENDENCIAS[variacion.tendencia];
  return (
    <p className="text-base text-gray-700">
      <span aria-hidden="true">{flecha}</span> <span className="sr-only">{lector} </span>
      {`${variacion.texto} frente a ${semestreBase}`}
    </p>
  );
}
