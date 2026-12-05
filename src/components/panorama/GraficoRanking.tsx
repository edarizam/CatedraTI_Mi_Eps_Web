import Link from "next/link";
import type { ReactElement } from "react";
import { BarraHorizontal } from "@/components/panorama/BarraHorizontal";
import { ChipVariacion } from "@/components/panorama/ChipVariacion";
import { esIdEps } from "@/lib/catalogo-eps";
import { rutaFicha } from "@/lib/ficha-vista";
import { largosRelativos } from "@/lib/geometria-dibujo";
import { colorSerie } from "@/lib/eps-colores";
import { textoCifra, textoPuesto } from "@/lib/panorama-vista";
import type { PuestoRankingDto } from "@/lib/tipos-api";

interface Props {
  readonly ranking: readonly PuestoRankingDto[];
  readonly comparando: boolean;
}

export function GraficoRanking({ ranking, comparando }: Props): ReactElement {
  const largos = largosRelativos(ranking.map((r) => r.valor));
  return (
    <ol className="flex flex-col gap-3.5">
      {ranking.map((r, i) => (
        <li key={`${r.epsId}-${i}`} className="grid grid-cols-[1.5rem_minmax(0,1fr)_auto_auto] items-center gap-x-3 gap-y-1.5 sm:grid-cols-[1.5rem_8rem_minmax(0,1fr)_4.5rem_6.5rem]">
          <span aria-hidden="true" className="col-start-1 row-start-1 text-sm font-semibold text-suave">{r.posicion ?? ""}</span>
          <span className="col-start-2 row-start-1 min-w-0 break-words">
            {esIdEps(r.epsId) ? (
              <Link
                href={rutaFicha(r.epsId)}
                aria-label={`${textoPuesto(r.posicion, r.nombre)}, ver ficha`}
                className="inline-flex min-h-11 items-center font-semibold text-tinta underline-offset-4 hover:underline"
              >
                {r.nombre}
              </Link>
            ) : (
              <span className="font-semibold text-tinta">{r.nombre}</span>
            )}
          </span>
          <div className="col-span-3 col-start-2 row-start-2 sm:col-span-1 sm:col-start-3 sm:row-start-1">
            <BarraHorizontal largo={largos[i] ?? null} color={colorSerie(r.epsId)} atenuada={comparando && !r.elegida} />
          </div>
          <span className="col-start-3 row-start-1 text-right text-[17px] font-bold text-tinta sm:col-start-4">{textoCifra(r.valor, r.texto)}</span>
          <span className="col-start-4 row-start-1 justify-self-end sm:col-start-5">
            <ChipVariacion variacion={r.variacion} variante="chip" />
          </span>
        </li>
      ))}
    </ol>
  );
}
