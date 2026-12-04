import { useCallback, useEffect, useState } from "react";
import { obtenerFicha, tieneUrlBase } from "@/lib/api-client";
import type { IdEps } from "@/lib/catalogo-eps";
import type { EstadoBack } from "@/lib/estado-back";
import { esFichaValida } from "@/lib/ficha-vista";
import type { FichaEpsResponse } from "@/lib/tipos-api";
import { useCopiaLeida } from "@/hooks/useCopiaLeida";
import { useEstadoBack } from "@/hooks/useEstadoBack";

export type FaseFicha = "esperando" | "sin-conexion" | "cargando" | "error" | "lista";

export interface VistaFicha {
  readonly montada: boolean;
  readonly estado: EstadoBack;
  readonly contador: number;
  readonly puedeReintentarConexion: boolean;
  readonly reintentarConexion: () => void;
  readonly fase: FaseFicha;
  readonly ficha: FichaEpsResponse | null; // no null solo en "lista"
  readonly reintentarFicha: () => void;
}

interface ResultadoFicha {
  readonly clave: string;
  readonly ficha: FichaEpsResponse | null; // null = error
}

// Pide la ficha cuando el back está listo, sin semestre (D-1, D-5). No guarda nada.
export function useFicha(epsId: IdEps): VistaFicha {
  const { estado, contador, reintentar: reintentarConexion } = useEstadoBack();
  const montada = useCopiaLeida();
  const [intento, setIntento] = useState(0);
  const [resultado, setResultado] = useState<ResultadoFicha | null>(null);

  const habilitada = montada && estado === "listo";
  const clave = habilitada ? `${epsId}|${intento}` : null;

  useEffect(() => {
    if (!habilitada) return;
    const controlador = new AbortController();
    const claveActual = `${epsId}|${intento}`;
    void obtenerFicha(epsId, undefined, controlador.signal).then((r) => {
      if (controlador.signal.aborted) return;
      if (r.ok && esFichaValida(r.datos)) {
        setResultado({ clave: claveActual, ficha: r.datos });
        return;
      }
      if (!r.ok && r.error.tipo === "cancelada") return;
      setResultado({ clave: claveActual, ficha: null });
    });
    return () => controlador.abort();
  }, [habilitada, epsId, intento]);

  const vigente = clave !== null && resultado !== null && resultado.clave === clave ? resultado : null;
  const fase: FaseFicha =
    clave === null ? (montada && estado === "sin-conexion" ? "sin-conexion" : "esperando")
    : vigente === null ? "cargando"
    : vigente.ficha === null ? "error"
    : "lista";
  const ficha = fase === "lista" && vigente !== null ? vigente.ficha : null;

  const reintentarFicha = useCallback(() => {
    if (fase === "error") setIntento((n) => n + 1);
  }, [fase]);

  return {
    montada,
    estado,
    contador,
    puedeReintentarConexion: tieneUrlBase(),
    reintentarConexion,
    fase,
    ficha,
    reintentarFicha,
  };
}
