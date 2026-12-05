import Link from "next/link";
import type { ReactElement } from "react";
import { BarraHorizontal } from "@/components/panorama/BarraHorizontal";
import { TextoVariacion } from "@/components/panorama/TextoVariacion";
import { esIdEps } from "@/lib/catalogo-eps";
import { rutaFicha } from "@/lib/ficha-vista";
import { largosRelativos } from "@/lib/geometria-dibujo";
import { colorSerie } from "@/lib/eps-colores";
import { textoCifra, textoPuesto } from "@/lib/panorama-vista";
import type { PuestoRankingDto } from "@/lib/tipos-api";

interface Props {
  readonly ranking: readonly PuestoRankingDto[];
  readonly semestreBase: string | null;
}

export function GraficoRanking({ ranking, semestreBase }: Props): ReactElement {
  const largos = largosRelativos(ranking.map((r) => r.valor));
  return (
    <ol className="flex flex-col gap-4">
      {ranking.map((r, i) => (
        <li key={`${r.epsId}-${i}`} className="flex flex-col gap-1">
          <div className="flex flex-wrap items-baseline justify-between gap-x-3">
            {esIdEps(r.epsId) ? (
              <Link
                href={rutaFicha(r.epsId)}
                aria-label={`${textoPuesto(r.posicion, r.nombre)}, ver ficha`}
                className="inline-flex min-h-11 items-center text-base font-medium text-gray-900 underline underline-offset-4 hover:text-gray-700"
              >
                {textoPuesto(r.posicion, r.nombre)}
                <span className="sr-only">, ver ficha</span>
              </Link>
            ) : (
              <span className="text-base font-medium text-gray-900">{textoPuesto(r.posicion, r.nombre)}</span>
            )}
            <span className="text-base font-semibold tabular-nums text-gray-900">{textoCifra(r.valor, r.texto)}</span>
          </div>
          <BarraHorizontal largo={largos[i] ?? null} color={colorSerie(r.epsId)} />
          <TextoVariacion variacion={r.variacion} semestreBase={semestreBase} />
        </li>
      ))}
    </ol>
  );
}
