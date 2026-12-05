import { useEffect, useRef, useState } from "react";
import { compararEps, obtenerPanoramaMedellin, tieneUrlBase } from "@/lib/api-client";
import type { IdEps } from "@/lib/catalogo-eps";
import { esCopiaValida } from "@/lib/cache-medellin";
import type { EstadoBack } from "@/lib/estado-back";
import { type AnuncioComparacion, esCopiaEjemplo, listaSegura, TEXTO_AYUDA_CON_SELECCION, TEXTO_AYUDA_SIN_SELECCION, TITULO_COMPARACION } from "@/lib/panorama-vista";
import { alternarEnSeleccion, quitarDeSeleccion } from "@/lib/seleccion-url";
import type { RespuestaPanorama } from "@/lib/tipos-api";
import { useCopiaLeida } from "@/hooks/useCopiaLeida";
import { useEstadoBack } from "@/hooks/useEstadoBack";
import { useSeleccionEps } from "@/hooks/useSeleccionEps";

export type FasePanorama = "copia" | "cargando" | "error" | "semestre" | "comparacion";
export type ModoPanorama = "medellin" | "comparacion";

export interface VistaPanorama {
  readonly copiaLeida: boolean;
  readonly estado: EstadoBack;
  readonly contador: number;
  readonly puedeReintentarConexion: boolean;
  readonly reintentarConexion: () => void;
  readonly copiaMedellin: RespuestaPanorama;
  readonly copiaEsEjemplo: boolean;
  readonly fase: FasePanorama;
  readonly panoramaMostrado: RespuestaPanorama | null;
  readonly titulo: string;
  readonly semestreSeleccionado: string;
  readonly opcionesSemestre: readonly string[];
  readonly selectorHabilitado: boolean;
  readonly elegirSemestre: (semestre: string) => void;
  readonly reintentarPeticion: () => void;
  readonly modo: ModoPanorama;
  readonly seleccion: readonly IdEps[];
  readonly comparacionHabilitada: boolean;
  readonly textoAyudaEps: string | null;
  readonly alternarEps: (epsId: IdEps) => void;
  readonly quitarEps: (epsId: IdEps) => void;
  readonly anuncioComparacion: AnuncioComparacion | null;
}

interface ResultadoPeticion {
  readonly clave: string;
  readonly panorama: RespuestaPanorama | null; // null significa error
}

const SIN_SELECCION: readonly IdEps[] = [];

function clavePeticion(tipo: "medellin" | "comparacion", textoEps: string, semestre: string | null, intento: number): string {
  return `${tipo}|${textoEps}|${semestre ?? ""}|${intento}`;
}

// Una sola petición viva (Medellín con semestre o comparación). D-8, D-P2.
export function usePanorama(): VistaPanorama {
  const { estado, contador, reintentar, copiaMedellin: copia } = useEstadoBack();
  const copiaLeida = useCopiaLeida();
  const { seleccion: seleccionUrl, escribirSeleccion } = useSeleccionEps();
  const [semestreElegido, setSemestreElegido] = useState<string | null>(null);
  const [intento, setIntento] = useState(0);
  const [resultado, setResultado] = useState<ResultadoPeticion | null>(null);
  const [modoVisto, setModoVisto] = useState<ModoPanorama>("medellin");
  // B-1 (10.2): clave del último efecto y clave ya resuelta, para no repetir la petición al volver a mostrar la página.
  const claveEfectoRef = useRef<string | null>(null);
  const claveResueltaRef = useRef<string | null>(null);

  // RF-13: sin copia leída (servidor y primer render) no hay selección.
  const seleccion = copiaLeida ? seleccionUrl : SIN_SELECCION;
  const modo: ModoPanorama = seleccion.length > 0 ? "comparacion" : "medellin";

  // Ajustes durante el render (mismo patrón que la 003).
  if (modoVisto !== modo) {
    setModoVisto(modo);
    if (modo === "medellin") setSemestreElegido(null); // RF-11, D-2
  }
  // RF-26 de la 003, solo en modo Medellín (D-P3).
  if (modo === "medellin" && semestreElegido !== null && semestreElegido === copia.data.semestre) setSemestreElegido(null);
  const semestreVigente: string | null =
    modoVisto !== modo && modo === "medellin" ? null
    : modo === "medellin" && semestreElegido === copia.data.semestre ? null
    : semestreElegido;

  const comparacionHabilitada = copiaLeida && estado === "listo";
  const copiaEsEjemplo = esCopiaEjemplo(copia);
  const selectorHabilitado = copiaLeida && estado === "listo" && !copiaEsEjemplo;
  const textoEps = seleccion.join(",");
  const tipoPeticion: "medellin" | "comparacion" | null =
    modo === "comparacion" ? (comparacionHabilitada ? "comparacion" : null)
    : semestreVigente !== null ? "medellin"
    : null;
  const clave = tipoPeticion === null ? null : clavePeticion(tipoPeticion, textoEps, semestreVigente, intento);
  // B-1 (D-P11): al salir del modo que pide datos se descarta el último resultado; volver a él vuelve a estar en "cargando".
  if (clave === null && resultado !== null) setResultado(null);

  // RF-9, RF-12, RF-21, RF-32: cada cambio de clave cancela la anterior; la limpieza aborta la viva.
  useEffect(() => {
    const anterior = claveEfectoRef.current;
    if (tipoPeticion === null) {
      claveEfectoRef.current = null;
      return;
    }
    const claveActual = clavePeticion(tipoPeticion, textoEps, semestreVigente, intento);
    claveEfectoRef.current = claveActual;
    // Reconexión con la misma clave y ya resuelta (Activity): no se pide otra vez.
    if (anterior === claveActual && claveResueltaRef.current === claveActual) return;
    const controlador = new AbortController();
    const semestre = semestreVigente ?? undefined;
    const promesa =
      tipoPeticion === "comparacion"
        ? compararEps(textoEps.split(","), semestre, controlador.signal)
        : obtenerPanoramaMedellin(semestre, controlador.signal);
    void promesa.then((r) => {
      if (controlador.signal.aborted) return;
      if (r.ok && esCopiaValida(r.datos)) {
        claveResueltaRef.current = claveActual;
        setResultado({ clave: claveActual, panorama: r.datos });
        return;
      }
      if (!r.ok && r.error.tipo === "cancelada") return;
      claveResueltaRef.current = claveActual;
      setResultado({ clave: claveActual, panorama: null });
    });
    return () => controlador.abort();
  }, [tipoPeticion, textoEps, semestreVigente, intento]);

  const vigente = clave !== null && resultado !== null && resultado.clave === clave ? resultado : null;
  const fase: FasePanorama =
    clave === null ? "copia"
    : vigente === null ? "cargando"
    : vigente.panorama === null ? "error"
    : tipoPeticion === "comparacion" ? "comparacion"
    : "semestre";
  const panoramaMostrado: RespuestaPanorama | null = fase === "copia" ? copia : (vigente?.panorama ?? null);
  const titulo =
    modo === "comparacion" && (fase === "cargando" || fase === "error")
      ? TITULO_COMPARACION
      : (panoramaMostrado ?? copia).data.titulo;
  const semestreSeleccionado =
    fase === "comparacion" && panoramaMostrado !== null
      ? panoramaMostrado.data.semestre // RF-28a, D-6
      : (semestreVigente ?? copia.data.semestre);
  const lista = listaSegura(copia.data.semestresDisponibles).map((opcion) => opcion.codigo);
  const opcionesSemestre = lista.includes(semestreSeleccionado) ? lista : [semestreSeleccionado, ...lista];
  const textoAyudaEps = comparacionHabilitada
    ? null
    : seleccion.length === 0 ? TEXTO_AYUDA_SIN_SELECCION : TEXTO_AYUDA_CON_SELECCION; // RF-19, RF-20, RF-21a
  const anuncioComparacion: AnuncioComparacion | null =
    tipoPeticion === "comparacion" && clave !== null
      ? { clave, fase: fase === "cargando" ? "cargando" : fase === "error" ? "error" : "lista" }
      : null;

  const elegirSemestre = (semestre: string): void => {
    if (!selectorHabilitado) return;
    setSemestreElegido(semestre === copia.data.semestre ? null : semestre); // RF-22/23 de la 003; RF-27, RF-28
  };

  const reintentarPeticion = (): void => {
    if (fase === "error") setIntento((n) => n + 1); // RF-31
  };

  const alternarEps = (epsId: IdEps): void => {
    if (!comparacionHabilitada) return; // RF-18
    escribirSeleccion(alternarEnSeleccion(seleccion, epsId));
  };

  const quitarEps = (epsId: IdEps): void => {
    if (!comparacionHabilitada) return;
    escribirSeleccion(quitarDeSeleccion(seleccion, epsId));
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
    reintentarPeticion,
    modo,
    seleccion,
    comparacionHabilitada,
    textoAyudaEps,
    alternarEps,
    quitarEps,
    anuncioComparacion,
  };
}
