import { useState } from "react";
import type { EstadoBack } from "@/lib/estado-back";
import { type AnuncioComparacion, TEXTOS_ANUNCIO, TEXTOS_ANUNCIO_COMPARACION } from "@/lib/panorama-vista";

interface SeguimientoEstado {
  readonly visto: EstadoBack | null;
  readonly firma: string | null;
  readonly mensaje: string;
}

// Texto de la región role="status" (RF-13, RF-14, RF-41). Solo anuncia cambios posteriores al montaje.
export function useAnuncioEstado(estado: EstadoBack, copiaLeida: boolean, comparacion: AnuncioComparacion | null = null): string {
  const [seguimiento, setSeguimiento] = useState<SeguimientoEstado>({ visto: null, firma: null, mensaje: "" });
  const firma = comparacion === null ? null : `${comparacion.clave}|${comparacion.fase}`;
  if (copiaLeida && seguimiento.visto === null) {
    setSeguimiento({ visto: estado, firma, mensaje: "" });
  } else if (copiaLeida && seguimiento.visto !== estado) {
    // D-P6: si cambian a la vez, gana el estado del back.
    setSeguimiento({ visto: estado, firma, mensaje: TEXTOS_ANUNCIO[estado] });
  } else if (copiaLeida && seguimiento.firma !== firma) {
    setSeguimiento({
      visto: estado,
      firma,
      mensaje: comparacion === null ? seguimiento.mensaje : TEXTOS_ANUNCIO_COMPARACION[comparacion.fase],
    });
  }
  return copiaLeida ? seguimiento.mensaje : "";
}
