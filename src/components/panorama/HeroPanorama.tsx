import type { ReactElement } from "react";
import { ChipVariacion } from "@/components/panorama/ChipVariacion";
import { EsqueletoHero } from "@/components/panorama/Esqueleto";
import { MuestraColor } from "@/components/panorama/MuestraColor";
import { CLASE_CONTENEDOR } from "@/lib/estilo-vista";
import { listaSegura, TEXTO_SIN_DATOS, textoCifra } from "@/lib/panorama-vista";
import type { RespuestaPanorama } from "@/lib/tipos-api";

interface Props {
  readonly titulo: string | null;
  readonly etiquetaSemestre: string | null;
  readonly panorama: RespuestaPanorama | null;
  readonly cargando: boolean;
}

export function HeroPanorama({ titulo, etiquetaSemestre, panorama, cargando }: Props): ReactElement {
  const indicadores = panorama === null ? [] : listaSegura(panorama.data.indicadores);
  const principal = indicadores[0] ?? null;
  const resumen = panorama === null ? null : (
    <p className="mt-4 max-w-[640px] text-base leading-relaxed text-hero-texto sm:mt-5 sm:text-lg">{panorama.data.resumen}</p>
  );
  return (
    <div data-fondo="oscuro" className="bg-tinta pt-4 pb-14 text-white sm:pt-6 sm:pb-[72px]">
      <div className={CLASE_CONTENEDOR}>
        <div className="flex flex-wrap items-end gap-6 lg:gap-10">
          <div className="min-w-0 flex-[999_1_520px]">
            {titulo !== null && (
              <div className="mb-2 flex flex-wrap items-baseline gap-x-2 text-sm font-semibold uppercase tracking-[0.06em] text-ambar sm:mb-3">
                <h1 className="text-sm font-semibold">{titulo}</h1>
                {etiquetaSemestre !== null && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>{etiquetaSemestre}</span>
                  </>
                )}
              </div>
            )}
            {cargando && <EsqueletoHero />}
            {!cargando && panorama !== null && principal === null && (
              <>
                <p className="text-lg text-hero-texto">{TEXTO_SIN_DATOS}</p>
                {resumen}
              </>
            )}
            {!cargando && panorama !== null && principal !== null && (
              <>
                {indicadores.length > 1 && <p className="mb-1 text-base font-semibold text-hero-suave">{principal.etiqueta}</p>}
                <p className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
                  <span className={principal.valor === null ? "text-[30px] font-bold leading-tight" : "text-[76px] font-bold leading-none tracking-[-0.03em] sm:text-[120px] sm:leading-[0.95]"}>
                    {textoCifra(principal.valor, principal.texto)}
                  </span>
                  <span className="max-w-[220px] text-base font-medium leading-snug text-hero-suave sm:text-xl">{panorama.meta.unidad}</span>
                </p>
                {resumen}
              </>
            )}
          </div>
          {!cargando && principal !== null && (
            <dl className="grid flex-[1_1_300px] grid-cols-2 gap-3">
              <div className="rounded-[14px] bg-white/[0.07] p-4">
                <dt className="text-sm text-hero-etiqueta">Variación anual</dt>
                <dd className="mt-1.5 text-2xl font-bold sm:text-[28px]">
                  <ChipVariacion variacion={principal.variacion} variante="hero" />
                </dd>
              </div>
              <div className="rounded-[14px] bg-white/[0.07] p-4">
                <dt className="text-sm text-hero-etiqueta">Reclamos</dt>
                <dd className="mt-1.5 text-2xl font-bold sm:text-[28px]">{textoCifra(principal.reclamos, principal.reclamosTexto)}</dd>
              </div>
              <div className="col-span-2 rounded-[14px] bg-white/[0.07] p-4">
                <dt className="text-sm text-hero-etiqueta">Afiliados</dt>
                <dd className="mt-1.5 text-2xl font-bold sm:text-[28px]">{principal.afiliadosTexto}</dd>
              </div>
            </dl>
          )}
        </div>
        {!cargando && indicadores.length > 1 && (
          <ul aria-label="EPS en la comparación" className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {indicadores.map((ind, i) =>
              i === 0 ? null : (
                <li key={`${ind.serieId}-${i}`} className="rounded-[14px] bg-white/[0.07] p-4">
                  <p className="flex items-center gap-2 text-sm text-hero-etiqueta">
                    <MuestraColor epsId={ind.serieId} />
                    {ind.etiqueta}
                  </p>
                  <p className="mt-1.5 text-[28px] font-bold">{textoCifra(ind.valor, ind.texto)}</p>
                  <p className="text-base font-semibold">
                    <ChipVariacion variacion={ind.variacion} variante="hero" />
                  </p>
                </li>
              ),
            )}
          </ul>
        )}
      </div>
    </div>
  );
}
