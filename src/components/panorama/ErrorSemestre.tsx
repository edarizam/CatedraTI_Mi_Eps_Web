import type { ReactElement } from "react";
import { CLASE_BOTON } from "@/lib/panorama-vista";

interface Props {
  readonly semestre: string;
  readonly onReintentar: () => void;
}

export function ErrorSemestre({ semestre, onReintentar }: Props): ReactElement {
  return (
    <div className="flex flex-col items-start gap-3 rounded-md border border-gray-300 bg-white p-4">
      <p className="text-base text-gray-900">{`No pudimos cargar el semestre ${semestre}.`}</p>
      <button type="button" className={CLASE_BOTON} onClick={onReintentar}>
        Reintentar
      </button>
    </div>
  );
}
