import type { ReactElement } from "react";
import { TEXTO_REINTENTAR, TEXTOS_ERROR_CHAT, type TipoErrorChat } from "@/lib/chat-vista";
import { CLASE_BOTON } from "@/lib/panorama-vista";

interface Props {
  readonly tipo: TipoErrorChat;
  readonly onReintentar: () => void;
}

export function AvisoErrorChat({ tipo, onReintentar }: Props): ReactElement {
  return (
    <div className="flex flex-col items-start gap-2 self-stretch rounded-md border border-gray-300 bg-gray-50 p-3">
      <p className="text-base text-gray-900">{TEXTOS_ERROR_CHAT[tipo]}</p>
      <button type="button" onClick={onReintentar} className={CLASE_BOTON}>
        {TEXTO_REINTENTAR}
      </button>
    </div>
  );
}
