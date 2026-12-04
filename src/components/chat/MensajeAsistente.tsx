import Link from "next/link";
import type { ReactElement } from "react";
import { type MensajeAsistenteVista, PREFIJO_ASISTENTE, TEXTO_RESPALDO } from "@/lib/chat-vista";
import { CLASE_BOTON } from "@/lib/panorama-vista";

interface Props {
  readonly mensaje: MensajeAsistenteVista;
  readonly onAccion: () => void;
}

export function MensajeAsistente({ mensaje, onAccion }: Props): ReactElement {
  return (
    <div className="flex max-w-[85%] flex-col gap-2 self-start rounded-lg border border-gray-200 bg-white px-3 py-2">
      <p className="whitespace-pre-line text-base text-gray-900 [overflow-wrap:anywhere]">
        <span className="sr-only">{PREFIJO_ASISTENTE} </span>
        {mensaje.texto}
      </p>
      {mensaje.fuentes !== null && <p className="text-base text-gray-700 [overflow-wrap:anywhere]">{mensaje.fuentes}</p>}
      {mensaje.respaldo && <p className="text-base text-gray-700">{TEXTO_RESPALDO}</p>}
      {mensaje.accion !== null && (
        <div>
          <Link href={mensaje.accion.ruta} onClick={onAccion} className={CLASE_BOTON}>
            {mensaje.accion.texto}
          </Link>
        </div>
      )}
    </div>
  );
}
