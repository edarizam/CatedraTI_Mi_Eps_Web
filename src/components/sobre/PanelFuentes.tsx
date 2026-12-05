"use client";

import type { ReactElement } from "react";
import { AvisoConexion } from "@/components/panorama/AvisoConexion";
import { RegionEstado } from "@/components/panorama/RegionEstado";
import { ListaFuentes } from "@/components/sobre/ListaFuentes";
import { useAnuncioEstado } from "@/hooks/useAnuncioEstado";
import { useMetadatos } from "@/hooks/useMetadatos";
import { CLASE_BOTON } from "@/lib/panorama-vista";
import { PARRAFO_ALCANCE, TEXTO_CARGANDO_FUENTES, TEXTO_ERROR_FUENTES, TEXTO_ESPERA_FUENTES, TITULO_FUENTES } from "@/lib/sobre-vista";

export function PanelFuentes(): ReactElement {
  const vista = useMetadatos();
  const anuncio = useAnuncioEstado(vista.estado, vista.montada);
  return (
    <section aria-labelledby="titulo-fuentes" className="flex flex-col gap-3">
      <RegionEstado mensaje={anuncio} />
      <h2 id="titulo-fuentes" className="text-xl font-semibold text-gray-900">
        {TITULO_FUENTES}
      </h2>
      {vista.montada && (
        <AvisoConexion
          estado={vista.estado}
          contador={vista.contador}
          copiaEsEjemplo={true}
          datosHasta=""
          puedeReintentar={vista.puedeReintentarConexion}
          onReintentar={vista.reintentarConexion}
        />
      )}
      {(vista.fase === "esperando" || vista.fase === "cargando") && (
        <div aria-busy="true">
          <p className="sr-only">{TEXTO_CARGANDO_FUENTES}</p>
          <div aria-hidden="true" className="h-24 w-full animate-pulse rounded-md bg-gray-200 motion-reduce:animate-none" />
        </div>
      )}
      {vista.fase === "sin-conexion" && <p className="text-base text-gray-700">{TEXTO_ESPERA_FUENTES}</p>}
      {vista.fase === "error" && (
        <div className="flex flex-col items-start gap-3 rounded-md border border-gray-300 bg-white p-4">
          <p className="text-base text-gray-900">{TEXTO_ERROR_FUENTES}</p>
          <button type="button" onClick={vista.reintentarMetadatos} className={CLASE_BOTON}>
            Reintentar
          </button>
        </div>
      )}
      {vista.metadatos !== null && <ListaFuentes metadatos={vista.metadatos} />}
      <p className="text-base text-gray-900">{PARRAFO_ALCANCE}</p>
    </section>
  );
}
