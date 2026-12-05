import type { ReactElement } from "react";
import { TEXTO_SIN_FUENTES } from "@/lib/sobre-vista";
import type { RespuestaMetadatos } from "@/lib/tipos-api";

// RF-4, RF-5: textos tal cual los manda el back.
export function ListaFuentes({ metadatos }: { readonly metadatos: RespuestaMetadatos }): ReactElement {
  const { territorio, mesDesde, mesHasta, fuentes } = metadatos.data;
  return (
    <div className="flex flex-col gap-3">
      <p className="text-base text-gray-900">{`${territorio} · ${mesDesde} a ${mesHasta}`}</p>
      {fuentes.length === 0 ? (
        <p className="text-base text-gray-700">{TEXTO_SIN_FUENTES}</p>
      ) : (
        <ul className="flex flex-col gap-2">
          {fuentes.map((f) => (
            <li key={`${f.nombre}|${f.url}`} className="text-base text-gray-900">
              <a
                href={f.url}
                className="inline-flex min-h-11 items-center font-medium underline underline-offset-2 hover:text-gray-700"
              >
                {f.nombre}
              </a>
              {` · Licencia: ${f.licencia}`}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
