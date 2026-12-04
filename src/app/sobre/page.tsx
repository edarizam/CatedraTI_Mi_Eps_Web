import type { ReactElement } from "react";
import { PanelFuentes } from "@/components/sobre/PanelFuentes";
import { REPOSITORIOS, SECCIONES_FIJAS } from "@/lib/sobre-vista";

export default function Sobre(): ReactElement {
  return (
    <div className="flex max-w-3xl flex-col gap-6">
      <h1 className="text-2xl font-semibold text-gray-900 sm:text-3xl">Sobre el proyecto</h1>
      {SECCIONES_FIJAS.map((s) => (
        <section key={s.titulo} className="flex flex-col gap-2">
          <h2 className="text-xl font-semibold text-gray-900">{s.titulo}</h2>
          {s.parrafos.map((p) => (
            <p key={p} className="text-base text-gray-900">
              {p}
            </p>
          ))}
        </section>
      ))}
      <PanelFuentes />
      <section className="flex flex-col gap-2">
        <h2 className="text-xl font-semibold text-gray-900">Repositorios</h2>
        <ul className="flex flex-col gap-1">
          {REPOSITORIOS.map((r) => (
            <li key={r.url}>
              <a href={r.url} className="inline-flex min-h-11 items-center font-medium underline underline-offset-2 hover:text-gray-700">
                {r.nombre}
              </a>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
