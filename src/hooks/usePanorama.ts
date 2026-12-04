import { useEffect, useRef, useState } from "react";
import { obtenerPanoramaMedellin, tieneUrlBase } from "@/lib/api-client";
import { esCopiaValida } from "@/lib/cache-medellin";
import type { EstadoBack } from "@/lib/estado-back";
import { esCopiaEjemplo, listaSegura } from "@/lib/panorama-vista";
import type { PanoramaResponse } from "@/lib/tipos-api";
import { useCopiaLeida } from "@/hooks/useCopiaLeida";
import { useEstadoBack } from "@/hooks/useEstadoBack";

export type FasePanorama = "copia" | "cargando" | "error" | "semestre";

export interface VistaPanorama {
  readonly copiaLeida: boolean;
  readonly estado: EstadoBack;
  readonly contador: number;
  readonly puedeReintentarConexion: boolean;
  readonly reintentarConexion: () => void;
  readonly copiaMedellin: PanoramaResponse;
  readonly copiaEsEjemplo: boolean;
  readonly fase: FasePanorama;
  readonly panoramaMostrado: PanoramaResponse | null;
  readonly titulo: string;
  readonly semestreSeleccionado: string;
  readonly opcionesSemestre: readonly string[];
  readonly selectorHabilitado: boolean;
  readonly elegirSemestre: (semestre: string) => void;
  readonly reintentarSemestre: () => void;
}

type SeleccionSemestre =
  | { readonly semestre: string; readonly fase: "cargando" | "error"; readonly panorama: null }
  | { readonly semestre: string; readonly fase: "semestre"; readonly panorama: PanoramaResponse };

export function usePanorama(): VistaPanorama {
  const { estado, contador, reintentar, copiaMedellin: copia } = useEstadoBack();
  const copiaLeida = useCopiaLeida();
  const [seleccion, setSeleccion] = useState<SeleccionSemestre | null>(null);
  const controladorRef = useRef<AbortController | null>(null);

  // RF-26: si la copia en uso pasa a ser el semestre elegido, se descarta el elegido.
  if (seleccion !== null && seleccion.semestre === copia.data.semestre) setSeleccion(null);
  const seleccionEfectiva: SeleccionSemestre | null = seleccion !== null && seleccion.semestre !== copia.data.semestre ? seleccion : null;

  const copiaEsEjemplo = esCopiaEjemplo(copia);
  const selectorHabilitado = copiaLeida && estado === "listo" && !copiaEsEjemplo;
  const semestreSeleccionado = seleccionEfectiva?.semestre ?? copia.data.semestre;
  const lista = listaSegura(copia.data.semestresDisponibles);
  const opcionesSemestre = lista.includes(semestreSeleccionado) ? lista : [semestreSeleccionado, ...lista];
  const fase: FasePanorama = seleccionEfectiva === null ? "copia" : seleccionEfectiva.fase;
  const panoramaMostrado: PanoramaResponse | null = seleccionEfectiva === null ? copia : seleccionEfectiva.panorama;
  const titulo = (panoramaMostrado ?? copia).data.titulo;

  // RF-23, RF-26: sin selección no queda ninguna petición viva.
  useEffect(() => {
    if (seleccionEfectiva === null) {
      controladorRef.current?.abort();
      controladorRef.current = null;
    }
  }, [seleccionEfectiva]);

  // Al desmontar se cancela la petición en curso (RF-31).
  useEffect(() => {
    const ref = controladorRef;
    return () => {
      ref.current?.abort();
    };
  }, []);

  const pedir = (semestre: string): void => {
    controladorRef.current?.abort(); // RF-24
    const controlador = new AbortController();
    controladorRef.current = controlador;
    setSeleccion({ semestre, fase: "cargando", panorama: null }); // RF-28
    void obtenerPanoramaMedellin(semestre, controlador.signal).then((r) => {
      if (controlador.signal.aborted) return;
      if (controladorRef.current === controlador) controladorRef.current = null;
      if (r.ok && esCopiaValida(r.datos)) {
        setSeleccion({ semestre, fase: "semestre", panorama: r.datos }); // RF-22
      } else if (!r.ok && r.error.tipo === "cancelada") {
        return;
      } else {
        setSeleccion({ semestre, fase: "error", panorama: null }); // RF-29
      }
    });
  };

  const elegirSemestre = (semestre: string): void => {
    if (!selectorHabilitado) return;
    if (semestre === copia.data.semestre) {
      controladorRef.current?.abort(); // RF-23
      controladorRef.current = null;
      setSeleccion(null);
      return;
    }
    pedir(semestre);
  };

  const reintentarSemestre = (): void => {
    if (seleccionEfectiva !== null && seleccionEfectiva.fase === "error") pedir(seleccionEfectiva.semestre); // RF-30
  };

  return {
    copiaLeida,
    estado,
    contador,
    puedeReintentarConexion: tieneUrlBase(),
    reintentarConexion: reintentar,
    copiaMedellin: copia,
    copiaEsEjemplo,
    fase,
    panoramaMostrado,
    titulo,
    semestreSeleccionado,
    opcionesSemestre,
    selectorHabilitado,
    elegirSemestre,
    reintentarSemestre,
  };
}
