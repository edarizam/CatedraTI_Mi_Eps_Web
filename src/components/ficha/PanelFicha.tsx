"use client";

import Link from "next/link";
import type { ReactElement } from "react";
import { AvisoConexion } from "@/components/panorama/AvisoConexion";
import { AvisoEjemplo } from "@/components/panorama/AvisoEjemplo";
import { EsqueletoBloques } from "@/components/panorama/Esqueleto";
import { RegionEstado } from "@/components/panorama/RegionEstado";
import { BloquesFicha } from "@/components/ficha/BloquesFicha";
import { ErrorFicha } from "@/components/ficha/ErrorFicha";
import { useAnuncioEstado } from "@/hooks/useAnuncioEstado";
import { type IdEps, nombreEps } from "@/lib/catalogo-eps";
import { rutaComparar, TEXTO_CARGANDO_FICHA, TEXTO_COMPARAR, TEXTO_ESPERA_FICHA } from "@/lib/ficha-vista";
import { CLASE_BOTON, esCopiaEjemplo } from "@/lib/panorama-vista";
import { useFicha } from "@/hooks/useFicha";

export function PanelFicha({ epsId }: { readonly epsId: IdEps }): ReactElement {
  const vista = useFicha(epsId);
  const anuncio = useAnuncioEstado(vista.estado, vista.montada);
  const ficha = vista.ficha;
  return (
    <div className="flex flex-col gap-6">
      <RegionEstado mensaje={anuncio} />
      <header className="flex flex-col gap-2">
        <h1 className="text-2xl font-semibold text-gray-900 sm:text-3xl">{nombreEps(epsId)}</h1>
        {ficha !== null && <p className="text-lg text-gray-900">{ficha.data.resumen}</p>}
      </header>
      <div>
        <Link href={rutaComparar(epsId)} className={CLASE_BOTON}>
          {TEXTO_COMPARAR}
        </Link>
      </div>
      {ficha !== null && esCopiaEjemplo(ficha) && <AvisoEjemplo />}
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
      {(vista.fase === "esperando" || vista.fase === "cargando") && <EsqueletoBloques texto={TEXTO_CARGANDO_FICHA} />}
      {vista.fase === "sin-conexion" && <p className="text-base text-gray-700">{TEXTO_ESPERA_FICHA}</p>}
      {vista.fase === "error" && <ErrorFicha onReintentar={vista.reintentarFicha} />}
      {ficha !== null && <BloquesFicha ficha={ficha} />}
    </div>
  );
}
