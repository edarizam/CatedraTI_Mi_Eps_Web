import type { ReactElement } from "react";
import { AvisoErrorChat } from "@/components/chat/AvisoErrorChat";
import { MensajeAsistente } from "@/components/chat/MensajeAsistente";
import { type MensajeVista, NOMBRE_REGISTRO, PREFIJO_PERSONA, TEXTO_PENSANDO, type TipoErrorChat } from "@/lib/chat-vista";

interface Props {
  readonly mensajes: readonly MensajeVista[];
  readonly enCurso: boolean;
  readonly error: TipoErrorChat | null;
  readonly onReintentar: () => void;
  readonly onAccion: () => void;
}

export function ListaMensajes({ mensajes, enCurso, error, onReintentar, onAccion }: Props): ReactElement {
  return (
    <div role="log" aria-label={NOMBRE_REGISTRO} className="flex flex-col gap-3">
      {mensajes.map((m) =>
        m.rol === "usuario" ? (
          <p key={m.id} className="max-w-[85%] self-end whitespace-pre-line rounded-lg bg-gray-100 px-3 py-2 text-base text-gray-900 [overflow-wrap:anywhere]">
            <span className="sr-only">{PREFIJO_PERSONA} </span>
            {m.texto}
          </p>
        ) : (
          <MensajeAsistente key={m.id} mensaje={m} onAccion={onAccion} />
        ),
      )}
      {enCurso && <p className="self-start text-base text-gray-700">{TEXTO_PENSANDO}</p>}
      {error !== null && <AvisoErrorChat tipo={error} onReintentar={onReintentar} />}
    </div>
  );
}
