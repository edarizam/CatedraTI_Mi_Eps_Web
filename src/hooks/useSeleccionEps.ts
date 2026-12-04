import { useEffect, useMemo, useSyncExternalStore } from "react";
import type { IdEps } from "@/lib/catalogo-eps";
import { escribirBusqueda, leerSeleccion } from "@/lib/seleccion-url";
import { obtenerBusqueda, obtenerBusquedaServidor, reemplazarBusqueda, suscribirUrl } from "@/lib/url-navegador";

export interface ValorSeleccionEps {
  readonly seleccion: readonly IdEps[];
  readonly escribirSeleccion: (seleccion: readonly IdEps[]) => void;
}

// Selección de EPS leída de `?eps=` (RF-13 a RF-16). La URL es su única memoria (RF-17).
export function useSeleccionEps(): ValorSeleccionEps {
  const busqueda = useSyncExternalStore(suscribirUrl, obtenerBusqueda, obtenerBusquedaServidor);
  const seleccion = useMemo(() => leerSeleccion(busqueda), [busqueda]);

  // RF-14: si la URL no es limpia, se reescribe sin recargar ni agregar entradas al historial.
  useEffect(() => {
    const limpia = escribirBusqueda(busqueda, leerSeleccion(busqueda));
    if (limpia !== busqueda) reemplazarBusqueda(limpia);
  }, [busqueda]);

  const escribirSeleccion = (nueva: readonly IdEps[]): void => {
    reemplazarBusqueda(escribirBusqueda(obtenerBusqueda(), nueva));
  };

  return { seleccion, escribirSeleccion };
}
