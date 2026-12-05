import type { ReactElement } from "react";
import { BloquePanorama } from "@/components/panorama/BloquePanorama";
import { GraficoTendencia } from "@/components/panorama/GraficoTendencia";
import { ListaMotivos } from "@/components/panorama/ListaMotivos";
import { RepartoRiesgo } from "@/components/panorama/RepartoRiesgo";
import { clasificacionesDe, motivosComoSerie, principalesDe, riesgoComoSerie, seriesTendencia } from "@/lib/ficha-vista";
import { lineaFuente } from "@/lib/panorama-vista";
import type { RespuestaFicha } from "@/lib/tipos-api";

// RF-14 a RF-16: los cuatro bloques de la ficha con los componentes del panorama.
export function BloquesFicha({ ficha }: { readonly ficha: RespuestaFicha }): ReactElement {
  const linea = lineaFuente(ficha);
  const series = seriesTendencia(ficha);
  const generales = principalesDe(ficha.data.motivos);
  const especificos = principalesDe(ficha.data.motivosEspecificos);
  const clasificaciones = clasificacionesDe(ficha.data.riesgo);
  return (
    <div className="flex flex-col gap-8">
      <BloquePanorama titulo="Tendencia mensual" linea={linea} vacio={series.length === 0}>
        <GraficoTendencia series={series} />
      </BloquePanorama>
      <div className="grid gap-8 lg:grid-cols-2">
        <BloquePanorama titulo="Motivos generales" linea={linea} vacio={generales.length === 0}>
          <ListaMotivos motivos={motivosComoSerie(ficha, generales)} />
        </BloquePanorama>
        <BloquePanorama titulo="Motivos específicos" linea={linea} vacio={especificos.length === 0}>
          <ListaMotivos motivos={motivosComoSerie(ficha, especificos)} />
        </BloquePanorama>
      </div>
      <BloquePanorama titulo="Reclamos por nivel de riesgo" linea={linea} vacio={clasificaciones.length === 0}>
        <RepartoRiesgo riesgo={riesgoComoSerie(ficha)} />
      </BloquePanorama>
    </div>
  );
}
