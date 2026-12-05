import type { ReactElement } from "react";
import { CLASE_BOTON } from "@/lib/panorama-vista";
import type { EstadoBack } from "@/lib/estado-back";

interface Props {
  readonly estado: EstadoBack;
  readonly contador: number;
  readonly datosHasta: string | null; // null: la vista no muestra la copia de Medellín
  readonly puedeReintentar: boolean;
  readonly onReintentar: () => void;
}

export function AvisoConexion({ estado, contador, datosHasta, puedeReintentar, onReintentar }: Props): ReactElement | null {
  if (estado === "listo") return null;
  if (estado === "conectando") {
    return <p className="text-base text-gray-700">{`Conectando con los datos… ${contador} s`}</p>;
  }
  const texto = datosHasta === null
    ? "No pudimos conectar con los datos."
    : `No pudimos conectar con los datos. Ves la última copia guardada (datos hasta ${datosHasta}).`;
  return (
    <div className="flex flex-wrap items-center gap-3 rounded-md border border-gray-300 bg-gray-50 px-3 py-2">
      <p className="text-base text-gray-900">{texto}</p>
      {puedeReintentar && (
        <button type="button" className={CLASE_BOTON} onClick={onReintentar}>
          Reintentar
        </button>
      )}
    </div>
  );
}
