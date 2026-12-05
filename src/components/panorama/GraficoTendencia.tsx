import { type ReactElement, useId, useState } from "react";
import { EjeMeses } from "@/components/panorama/EjeMeses";
import { LeyendaSeries } from "@/components/panorama/LeyendaSeries";
import { TablaTendencia } from "@/components/panorama/TablaTendencia";
import { DIMENSIONES_TENDENCIA, ETIQUETAS_EJE_CELULAR, ETIQUETAS_EJE_ESCRITORIO, etiquetasEje, trazarTendencia } from "@/lib/geometria-dibujo";
import { colorSerie } from "@/lib/eps-colores";
import { CLASE_BOTON, listaSegura } from "@/lib/panorama-vista";
import type { SerieDto } from "@/lib/tipos-api";

interface Props {
  readonly series: readonly SerieDto[];
}

export function GraficoTendencia({ series }: Props): ReactElement {
  const [abierta, setAbierta] = useState(false);
  const idTabla = useId();
  const listas = series.map((s) => listaSegura(s.puntos));
  const trazo = trazarTendencia(
    listas.map((ps) => ps.map((p) => p.valor)),
    DIMENSIONES_TENDENCIA,
  );

  if (!trazo.alineadas) {
    return (
      <div className="flex flex-col gap-4">
        <p className="text-base text-gray-700">No podemos dibujar el gráfico de estos datos; aquí están en tabla.</p>
        <TablaTendencia series={series} id={idTabla} oculta={false} />
      </div>
    );
  }

  const puntosEje = listas[0] ?? [];
  return (
    <div className="flex flex-col gap-3">
      <LeyendaSeries series={series} />
      <div className="@container">
        <svg
          role="img"
          aria-label="Gráfico de líneas de la tendencia mensual; los valores están en la tabla"
          viewBox={`0 0 ${DIMENSIONES_TENDENCIA.ancho} ${DIMENSIONES_TENDENCIA.alto}`}
          preserveAspectRatio="none"
          className="block h-48 w-full bg-white"
        >
          <g aria-hidden="true">
            {trazo.lineas.map((linea, i) =>
              linea.segmentos.map((segmento, j) => (
                <polyline
                  key={`${i}-${j}`}
                  points={segmento}
                  fill="none"
                  stroke={colorSerie(series[i]?.serieId ?? "medellin")}
                  strokeWidth={3}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  vectorEffect="non-scaling-stroke"
                />
              )),
            )}
          </g>
        </svg>
        <EjeMeses etiquetas={etiquetasEje(puntosEje.length, ETIQUETAS_EJE_CELULAR, DIMENSIONES_TENDENCIA)} puntos={puntosEje} visibilidad="celular" />
        <EjeMeses etiquetas={etiquetasEje(puntosEje.length, ETIQUETAS_EJE_ESCRITORIO, DIMENSIONES_TENDENCIA)} puntos={puntosEje} visibilidad="escritorio" />
      </div>
      <button
        type="button"
        className={CLASE_BOTON}
        aria-expanded={abierta}
        aria-controls={idTabla}
        onClick={() => setAbierta((a) => !a)}
      >
        Ver datos en tabla
      </button>
      <TablaTendencia series={series} id={idTabla} oculta={!abierta} />
    </div>
  );
}
