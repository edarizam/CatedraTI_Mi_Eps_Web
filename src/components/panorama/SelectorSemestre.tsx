import { type ReactElement, useId } from "react";
import type { OpcionSemestreDto } from "@/lib/tipos-api";

interface Props {
  readonly opciones: readonly OpcionSemestreDto[];
  readonly seleccionado: string;
  readonly habilitado: boolean;
  readonly onElegir: (semestre: string) => void;
}

export function SelectorSemestre({ opciones, seleccionado, habilitado, onElegir }: Props): ReactElement {
  const id = useId();
  const idAyuda = useId();
  return (
    <div className="flex shrink-0 flex-col gap-1 px-1 lg:max-w-xs">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:gap-2">
      <label htmlFor={id} className="text-sm font-medium text-suave">
        Semestre
      </label>
      <select
        id={id}
        value={seleccionado}
        disabled={!habilitado}
        aria-describedby={habilitado ? undefined : idAyuda}
        onChange={(e) => onElegir(e.target.value)}
        className="min-h-11 w-full rounded-[10px] border border-borde bg-white px-3 text-base font-medium text-tinta disabled:cursor-not-allowed disabled:bg-fondo disabled:text-suave sm:w-64"
      >
        {opciones.map((opcion, i) => (
          <option key={`${opcion.codigo}-${i}`} value={opcion.codigo}>
            {opcion.etiqueta}
          </option>
        ))}
      </select>
      </div>
      {!habilitado && (
        <p id={idAyuda} className="text-base text-suave">
          Podrás cambiar de semestre cuando conectemos con los datos.
        </p>
      )}
    </div>
  );
}
