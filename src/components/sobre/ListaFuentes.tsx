import type { ReactElement } from "react";
import { TEXTO_SIN_FUENTES } from "@/lib/sobre-vista";
import type { RespuestaMetadatos } from "@/lib/tipos-api";

// RF-45 de la 002 (D-11): textos tal cual los manda el back; las fuentes no traen url y van sin enlace.
export function ListaFuentes({ metadatos }: { readonly metadatos: RespuestaMetadatos }): ReactElement {
  const { territorio, periodo, fuentes } = metadatos.data;
  return (
    <div className="flex flex-col gap-3">
      <p className="text-base text-gray-900">{`${territorio} · ${periodo.texto}`}</p>
      {fuentes.length === 0 ? (
        <p className="text-base text-gray-700">{TEXTO_SIN_FUENTES}</p>
      ) : (
        <ul className="flex flex-col gap-2">
          {fuentes.map((f) => (
            <li key={`${f.nombre}|${f.licencia}`} className="text-base text-gray-900">
              {`${f.nombre} · Licencia: ${f.licencia}`}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
