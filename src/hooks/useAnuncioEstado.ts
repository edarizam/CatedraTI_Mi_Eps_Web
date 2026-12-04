import { useState } from "react";
import type { EstadoBack } from "@/lib/estado-back";
import { TEXTOS_ANUNCIO } from "@/lib/panorama-vista";

interface SeguimientoEstado {
  readonly visto: EstadoBack | null;
  readonly mensaje: string;
}

// Texto de la región role="status" (RF-13, RF-14). Solo anuncia cambios posteriores al montaje.
export function useAnuncioEstado(estado: EstadoBack, copiaLeida: boolean): string {
  const [seguimiento, setSeguimiento] = useState<SeguimientoEstado>({ visto: null, mensaje: "" });
  if (copiaLeida && seguimiento.visto === null) {
    setSeguimiento({ visto: estado, mensaje: "" });
  } else if (copiaLeida && seguimiento.visto !== estado) {
    setSeguimiento({ visto: estado, mensaje: TEXTOS_ANUNCIO[estado] });
  }
  return copiaLeida ? seguimiento.mensaje : "";
}
