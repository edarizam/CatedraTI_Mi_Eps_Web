import type { ReactElement } from "react";
import { CLASES_CHIP, CLASES_VARIACION_HERO, TENDENCIAS, TEXTO_CHIP_SIN_DATO, TEXTO_SIN_COMPARAR } from "@/lib/panorama-vista";
import type { VariacionDto } from "@/lib/tipos-api";

interface Props {
  readonly variacion: VariacionDto | null;
  readonly variante: "chip" | "hero";
}

export function ChipVariacion({ variacion, variante }: Props): ReactElement {
  const clases = variante === "chip" ? CLASES_CHIP : CLASES_VARIACION_HERO;
  if (variacion === null) {
    return <span className={clases["sin-dato"]}>{variante === "chip" ? TEXTO_CHIP_SIN_DATO : TEXTO_SIN_COMPARAR}</span>;
  }
  const { flecha, lector } = TENDENCIAS[variacion.tendencia];
  return (
    <span className={clases[variacion.tendencia]}>
      <span aria-hidden="true">{flecha}</span> <span className="sr-only">{lector} </span>
      {variacion.texto}
    </span>
  );
}
