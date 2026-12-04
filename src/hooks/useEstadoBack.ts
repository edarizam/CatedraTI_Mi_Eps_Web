import { useEffect, useSyncExternalStore } from "react";
import { type EstadoBack, iniciarSecuencia, obtenerInstantanea, obtenerInstantaneaServidor, reintentar, suscribir } from "@/lib/estado-back";
import type { PanoramaResponse } from "@/lib/tipos-api";

export interface ValorEstadoBack {
  readonly estado: EstadoBack;
  readonly contador: number;
  readonly reintentar: () => void;
  readonly copiaMedellin: PanoramaResponse;
}

export function useEstadoBack(): ValorEstadoBack {
  const instantanea = useSyncExternalStore(suscribir, obtenerInstantanea, obtenerInstantaneaServidor);
  useEffect(() => {
    iniciarSecuencia();
  }, []);
  return { estado: instantanea.estado, contador: instantanea.contador, reintentar, copiaMedellin: instantanea.copiaMedellin };
}
