import type { ReactElement } from "react";
import { BloquePanorama } from "@/components/panorama/BloquePanorama";
import { GraficoRanking } from "@/components/panorama/GraficoRanking";
import { GraficoTendencia } from "@/components/panorama/GraficoTendencia";
import { ListaMotivos } from "@/components/panorama/ListaMotivos";
import { RepartoRiesgo } from "@/components/panorama/RepartoRiesgo";
import { esComparacion, lineaFuente, listaSegura, notaRanking, SUBTITULO_MOTIVOS, SUBTITULO_RIESGO, TITULOS_BLOQUE } from "@/lib/panorama-vista";
import type { RespuestaPanorama } from "@/lib/tipos-api";

interface Props {
  readonly panorama: RespuestaPanorama;
}

export function BloquesPanorama({ panorama }: Props): ReactElement {
  const linea = lineaFuente(panorama);
  const ranking = listaSegura(panorama.data.ranking);
  const series = listaSegura(panorama.data.series);
  const motivos = listaSegura(panorama.data.motivos);
  const riesgo = listaSegura(panorama.data.riesgo);
  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
      <BloquePanorama titulo={TITULOS_BLOQUE.ranking} subtitulo={panorama.meta.unidad} linea={linea} vacio={ranking.length === 0} ancho="ancho">
        <GraficoRanking ranking={ranking} comparando={esComparacion(panorama)} />
        <p className="text-sm text-suave">{notaRanking(panorama)}</p>
      </BloquePanorama>
      <BloquePanorama titulo={TITULOS_BLOQUE.tendencia} subtitulo={panorama.meta.unidad} linea={linea} vacio={series.length === 0} ancho="angosto">
        <GraficoTendencia series={series} />
      </BloquePanorama>
      <BloquePanorama titulo={TITULOS_BLOQUE.motivos} subtitulo={SUBTITULO_MOTIVOS} linea={linea} vacio={motivos.length === 0} ancho="ancho">
        <ListaMotivos motivos={motivos} />
      </BloquePanorama>
      <BloquePanorama titulo={TITULOS_BLOQUE.riesgo} subtitulo={SUBTITULO_RIESGO} linea={linea} vacio={riesgo.length === 0} ancho="angosto">
        <RepartoRiesgo riesgo={riesgo} />
      </BloquePanorama>
    </div>
  );
}
