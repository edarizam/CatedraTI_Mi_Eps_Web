"use client";

import type { ReactElement } from "react";
import { AvisoConexion } from "@/components/panorama/AvisoConexion";
import { AvisoEjemplo } from "@/components/panorama/AvisoEjemplo";
import { BloquesPanorama } from "@/components/panorama/BloquesPanorama";
import { ErrorSemestre } from "@/components/panorama/ErrorSemestre";
import { EsqueletoBloques, EsqueletoPanorama, EsqueletoResumen } from "@/components/panorama/Esqueleto";
import { RegionEstado } from "@/components/panorama/RegionEstado";
import { SelectorSemestre } from "@/components/panorama/SelectorSemestre";
import { useAnuncioEstado } from "@/hooks/useAnuncioEstado";
import { usePanorama } from "@/hooks/usePanorama";
import { esCopiaEjemplo } from "@/lib/panorama-vista";

export function PanelPanorama(): ReactElement {
  const vista = usePanorama();
  const anuncio = useAnuncioEstado(vista.estado, vista.copiaLeida);
  return (
    <div className="flex flex-col gap-6">
      <RegionEstado mensaje={anuncio} />
      {!vista.copiaLeida ? (
        <EsqueletoPanorama />
      ) : (
        <>
          <header className="flex flex-col gap-2">
            <h1 className="text-2xl font-semibold text-gray-900 sm:text-3xl">{vista.titulo}</h1>
            {vista.panoramaMostrado !== null ? (
              <p className="text-lg text-gray-900">{vista.panoramaMostrado.data.resumen}</p>
            ) : vista.fase === "cargando" ? (
              <EsqueletoResumen />
            ) : null}
          </header>
          {vista.panoramaMostrado !== null && esCopiaEjemplo(vista.panoramaMostrado) && <AvisoEjemplo />}
          <AvisoConexion
            estado={vista.estado}
            contador={vista.contador}
            copiaEsEjemplo={vista.copiaEsEjemplo}
            datosHasta={vista.copiaMedellin.meta.datosHasta}
            puedeReintentar={vista.puedeReintentarConexion}
            onReintentar={vista.reintentarConexion}
          />
          <SelectorSemestre
            opciones={vista.opcionesSemestre}
            seleccionado={vista.semestreSeleccionado}
            habilitado={vista.selectorHabilitado}
            onElegir={vista.elegirSemestre}
          />
          {vista.fase === "cargando" && <EsqueletoBloques />}
          {vista.fase === "error" && <ErrorSemestre semestre={vista.semestreSeleccionado} onReintentar={vista.reintentarSemestre} />}
          {vista.panoramaMostrado !== null && <BloquesPanorama panorama={vista.panoramaMostrado} />}
        </>
      )}
    </div>
  );
}
