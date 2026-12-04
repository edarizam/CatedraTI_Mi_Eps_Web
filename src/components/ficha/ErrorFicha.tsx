import type { ReactElement } from "react";
import { CLASE_BOTON } from "@/lib/panorama-vista";
import { TEXTO_ERROR_FICHA } from "@/lib/ficha-vista";

// RF-12: error de la ficha con "Reintentar".
export function ErrorFicha({ onReintentar }: { onReintentar: () => void }): ReactElement {
  return (
    <div className="flex flex-col items-start gap-3 rounded-md border border-gray-300 bg-white p-4">
      <p className="text-base text-gray-900">{TEXTO_ERROR_FICHA}</p>
      <button type="button" onClick={onReintentar} className={CLASE_BOTON}>
        Reintentar
      </button>
    </div>
  );
}
