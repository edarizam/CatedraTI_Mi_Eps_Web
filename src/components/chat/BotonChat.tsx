import type { ReactElement } from "react";
import { abrirChat } from "@/lib/chat-almacen";
import { ETIQUETA_BOTON_CHAT, ID_BOTON_CHAT } from "@/lib/chat-vista";

export function BotonChat(): ReactElement {
  return (
    <button
      id={ID_BOTON_CHAT}
      type="button"
      aria-label={ETIQUETA_BOTON_CHAT}
      aria-haspopup="dialog"
      onClick={() => abrirChat()}
      className="fixed right-4 bottom-4 z-40 inline-flex size-14 items-center justify-center rounded-full bg-gray-900 text-white shadow-lg hover:bg-gray-700"
    >
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="size-7">
        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
      </svg>
    </button>
  );
}
