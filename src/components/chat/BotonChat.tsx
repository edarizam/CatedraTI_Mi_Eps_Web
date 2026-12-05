import type { ReactElement } from "react";
import { abrirChat } from "@/lib/chat-almacen";
import { ETIQUETA_BOTON_CHAT, ID_BOTON_CHAT } from "@/lib/chat-vista";

export function BotonChat(): ReactElement {
  return (
    <button
      id={ID_BOTON_CHAT}
      type="button"
      aria-haspopup="dialog"
      onClick={() => abrirChat()}
      className="fixed right-4 bottom-4 z-40 inline-flex min-h-13 items-center gap-2.5 rounded-full bg-tinta pr-5.5 pl-4.5 text-base font-semibold text-white shadow-[0_10px_24px_rgba(15,27,45,0.25)] hover:bg-[#1B2B44] sm:right-6 sm:bottom-6 sm:min-h-14"
    >
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="#F2B84B" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="size-5.5 shrink-0">
        <path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z" />
      </svg>
      {ETIQUETA_BOTON_CHAT}
    </button>
  );
}
