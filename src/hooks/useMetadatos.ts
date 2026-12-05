import { useCallback, useEffect, useState } from "react";
import { obtenerMetadatos, tieneUrlBase } from "@/lib/api-client";
import type { EstadoBack } from "@/lib/estado-back";
import { esMetadatosValido } from "@/lib/sobre-vista";
import type { RespuestaMetadatos } from "@/lib/tipos-api";
import { useCopiaLeida } from "@/hooks/useCopiaLeida";
import { useEstadoBack } from "@/hooks/useEstadoBack";

export type FaseMetadatos = "esperando" | "sin-conexion" | "cargando" | "error" | "lista";

export interface VistaMetadatos {
  readonly montada: boolean;
  readonly estado: EstadoBack;
  readonly contador: number;
  readonly puedeReintentarConexion: boolean;
  readonly reintentarConexion: () => void;
  readonly fase: FaseMetadatos;
  readonly metadatos: RespuestaMetadatos | null; // no null solo en "lista"
  readonly reintentarMetadatos: () => void;
}

interface Resultado {
  readonly clave: number;
  readonly metadatos: RespuestaMetadatos | null; // null = error
}

// Pide /metadatos cuando el back está listo. No guarda nada (RF-3, RF-9).
export function useMetadatos(): VistaMetadatos {
  const { estado, contador, reintentar: reintentarConexion } = useEstadoBack();
  const montada = useCopiaLeida();
  const [intento, setIntento] = useState(0);
  const [resultado, setResultado] = useState<Resultado | null>(null);

  const habilitada = montada && estado === "listo";

  useEffect(() => {
    if (!habilitada) return;
    const controlador = new AbortController();
    void obtenerMetadatos(controlador.signal).then((r) => {
      if (controlador.signal.aborted) return;
      if (r.ok && esMetadatosValido(r.datos)) {
        setResultado({ clave: intento, metadatos: r.datos });
        return;
      }
      if (!r.ok && r.error.tipo === "cancelada") return;
      setResultado({ clave: intento, metadatos: null });
    });
    return () => controlador.abort();
  }, [habilitada, intento]);

  const vigente = habilitada && resultado !== null && resultado.clave === intento ? resultado : null;
  const fase: FaseMetadatos = !habilitada
    ? montada && estado === "sin-conexion"
      ? "sin-conexion"
      : "esperando"
    : vigente === null
      ? "cargando"
      : vigente.metadatos === null
        ? "error"
        : "lista";
  const metadatos = fase === "lista" && vigente !== null ? vigente.metadatos : null;

  const reintentarMetadatos = useCallback(() => {
    if (fase === "error") setIntento((n) => n + 1);
  }, [fase]);

  return {
    montada,
    estado,
    contador,
    puedeReintentarConexion: tieneUrlBase(),
    reintentarConexion,
    fase,
    metadatos,
    reintentarMetadatos,
  };
}
