"use client";

import type { ReactElement } from "react";
import { AvisoConexion } from "@/components/panorama/AvisoConexion";
import { BloquesPanorama } from "@/components/panorama/BloquesPanorama";
import { ErrorComparacion } from "@/components/panorama/ErrorComparacion";
import { ErrorSemestre } from "@/components/panorama/ErrorSemestre";
import { EsqueletoBloques } from "@/components/panorama/Esqueleto";
import { HeroPanorama } from "@/components/panorama/HeroPanorama";
import { RegionEstado } from "@/components/panorama/RegionEstado";
import { TarjetaControles } from "@/components/panorama/TarjetaControles";
import { useAnuncioEstado } from "@/hooks/useAnuncioEstado";
import { usePanorama } from "@/hooks/usePanorama";
import { etiquetaSemestre } from "@/lib/panorama-vista";

export function PanelPanorama(): ReactElement {
  const vista = usePanorama();
  const anuncio = useAnuncioEstado(vista.estado, vista.copiaLeida, vista.anuncioComparacion);
  const cargando = !vista.copiaLeida || vista.fase === "cargando";
  return (
    <div className="flex flex-col">
      <RegionEstado mensaje={anuncio} />
      <HeroPanorama
        titulo={vista.copiaLeida ? vista.titulo : null}
        etiquetaSemestre={vista.copiaLeida ? etiquetaSemestre(vista.opcionesSemestre, vista.semestreSeleccionado) : null}
        panorama={vista.copiaLeida ? vista.panoramaMostrado : null}
        cargando={cargando}
      />
      <div className="mx-auto -mt-9 flex w-full max-w-[1200px] flex-col gap-6 px-4 pb-8 sm:-mt-11 sm:px-8">
        <TarjetaControles
          seleccion={vista.seleccion}
          habilitado={vista.comparacionHabilitada}
          ayuda={vista.textoAyudaEps}
          onAlternar={vista.alternarEps}
          semestre={vista.copiaLeida ? { opciones: vista.opcionesSemestre, seleccionado: vista.semestreSeleccionado, habilitado: vista.selectorHabilitado, onElegir: vista.elegirSemestre } : null}
        />
        {vista.copiaLeida && (
          <AvisoConexion estado={vista.estado} contador={vista.contador} datosHasta={vista.copiaMedellin.meta.datosHasta} puedeReintentar={vista.puedeReintentarConexion} onReintentar={vista.reintentarConexion} />
        )}
        {cargando && <EsqueletoBloques />}
        {vista.copiaLeida && vista.fase === "error" &&
          (vista.modo === "comparacion"
            ? <ErrorComparacion onReintentar={vista.reintentarPeticion} />
            : <ErrorSemestre semestre={vista.semestreSeleccionado} onReintentar={vista.reintentarPeticion} />)}
        {vista.copiaLeida && vista.panoramaMostrado !== null && <BloquesPanorama panorama={vista.panoramaMostrado} />}
      </div>
    </div>
  );
}
