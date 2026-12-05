import type { ReactElement } from "react";
import { BloquePanorama } from "@/components/panorama/BloquePanorama";
import { GraficoRanking } from "@/components/panorama/GraficoRanking";
import { GraficoTendencia } from "@/components/panorama/GraficoTendencia";
import { ListaMotivos } from "@/components/panorama/ListaMotivos";
import { RepartoRiesgo } from "@/components/panorama/RepartoRiesgo";
import { TarjetaIndicador } from "@/components/panorama/TarjetaIndicador";
import { esComparacion, lineaFuente, listaSegura, notaRanking } from "@/lib/panorama-vista";
import type { RespuestaPanorama } from "@/lib/tipos-api";

interface Props {
  readonly panorama: RespuestaPanorama;
}

export function BloquesPanorama({ panorama }: Props): ReactElement {
  const linea = lineaFuente(panorama);
  const semestreBase = panorama.data.semestreBase;
  const indicadores = listaSegura(panorama.data.indicadores);
  const ranking = listaSegura(panorama.data.ranking);
  const series = listaSegura(panorama.data.series);
  const motivos = listaSegura(panorama.data.motivos);
  const riesgo = listaSegura(panorama.data.riesgo);
  return (
    <div className="flex flex-col gap-8">
      <BloquePanorama titulo="Indicadores clave" linea={linea} vacio={indicadores.length === 0}>
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {indicadores.map((indicador, indice) => (
            <li key={`${indicador.serieId}-${indice}`}>
              <TarjetaIndicador indicador={indicador} unidad={panorama.meta.unidad} semestreBase={semestreBase} />
            </li>
          ))}
        </ul>
      </BloquePanorama>
      <BloquePanorama titulo="Ranking de EPS por tasa de reclamos" linea={linea} vacio={ranking.length === 0}>
        <>
          <GraficoRanking ranking={ranking} comparando={esComparacion(panorama)} />
          <p className="text-sm text-suave">{notaRanking(panorama)}</p>
        </>
      </BloquePanorama>
      <BloquePanorama titulo="Tendencia mensual" linea={linea} vacio={series.length === 0}>
        <GraficoTendencia series={series} />
      </BloquePanorama>
      <div className="grid gap-8 lg:grid-cols-2">
        <BloquePanorama titulo="Motivos más frecuentes" linea={linea} vacio={motivos.length === 0}>
          <ListaMotivos motivos={motivos} />
        </BloquePanorama>
        <BloquePanorama titulo="Reclamos por nivel de riesgo" linea={linea} vacio={riesgo.length === 0}>
          <RepartoRiesgo riesgo={riesgo} />
        </BloquePanorama>
      </div>
    </div>
  );
}
