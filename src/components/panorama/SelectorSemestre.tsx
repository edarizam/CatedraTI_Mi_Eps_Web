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
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="text-base font-medium text-gray-900">
        Semestre
      </label>
      <select
        id={id}
        value={seleccionado}
        disabled={!habilitado}
        aria-describedby={habilitado ? undefined : idAyuda}
        onChange={(e) => onElegir(e.target.value)}
        className="min-h-11 w-full rounded-md border border-gray-400 bg-white px-3 text-base text-gray-900 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-700 sm:w-56"
      >
        {opciones.map((opcion, i) => (
          <option key={`${opcion.codigo}-${i}`} value={opcion.codigo}>
            {opcion.etiqueta}
          </option>
        ))}
      </select>
      {!habilitado && (
        <p id={idAyuda} className="text-base text-gray-700">
          Podrás cambiar de semestre cuando conectemos con los datos.
        </p>
      )}
    </div>
  );
}
