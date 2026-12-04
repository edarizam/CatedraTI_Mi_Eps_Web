import type { ReactElement } from "react";
import { CLASE_BOTON, TEXTO_ERROR_COMPARACION } from "@/lib/panorama-vista";

// RF-30: error de la comparación con "Reintentar".
export function ErrorComparacion({ onReintentar }: { onReintentar: () => void }): ReactElement {
  return (
    <div className="flex flex-col items-start gap-3 rounded-md border border-gray-300 bg-white p-4">
      <p className="text-base text-gray-900">{TEXTO_ERROR_COMPARACION}</p>
      <button type="button" onClick={onReintentar} className={CLASE_BOTON}>
        Reintentar
      </button>
    </div>
  );
}
