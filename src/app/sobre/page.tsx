import type { ReactElement } from "react";
import { PanelFuentes } from "@/components/sobre/PanelFuentes";
import { CLASE_ENLACE_TEXTO, CLASE_PAGINA } from "@/lib/estilo-vista";
import { INTRO_SOBRE, REPOSITORIOS, SECCIONES_ANTES, SECCIONES_DESPUES, type SeccionFija } from "@/lib/sobre-vista";

function Seccion({ s }: { readonly s: SeccionFija }): ReactElement {
  return (
    <section className="flex flex-col gap-2">
      <h2 className="text-xl font-semibold text-tinta">{s.titulo}</h2>
      {s.parrafos.map((p) => (
        <p key={p} className="text-base text-tinta">
          {p}
        </p>
      ))}
      {s.items !== undefined && (
        <ul className="flex list-disc flex-col gap-1 pl-6">
          {s.items.map((i) => (
            <li key={i} className="text-base text-tinta">
              {i}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export default function Sobre(): ReactElement {
  return (
    <div className={CLASE_PAGINA}>
    <div className="flex max-w-3xl flex-col gap-6 rounded-2xl bg-white p-6 sm:p-8">
      <h1 className="text-2xl font-semibold text-tinta sm:text-3xl">Sobre el proyecto</h1>
      <p className="text-base text-tinta">{INTRO_SOBRE}</p>
      {SECCIONES_ANTES.map((s) => (
        <Seccion key={s.titulo} s={s} />
      ))}
      <PanelFuentes />
      {SECCIONES_DESPUES.map((s) => (
        <Seccion key={s.titulo} s={s} />
      ))}
      <section className="flex flex-col gap-2">
        <h2 className="text-xl font-semibold text-tinta">Repositorios</h2>
        <ul className="flex flex-col gap-1">
          {REPOSITORIOS.map((r) => (
            <li key={r.url}>
              <a href={r.url} className={CLASE_ENLACE_TEXTO}>
                {r.nombre}
              </a>
            </li>
          ))}
        </ul>
      </section>
    </div>
    </div>
  );
}
