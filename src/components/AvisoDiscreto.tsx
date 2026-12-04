"use client";

import { useState, type ReactElement } from "react";
import { abrirChatConPregunta } from "@/lib/chat-almacen";
import { PREGUNTA_AVISO, TEXTO_AVISO_INICIO, TEXTO_BOTON_AVISO } from "@/lib/chat-vista";

export function AvisoDiscreto(): ReactElement | null {
  const [visible, setVisible] = useState<boolean>(true);

  if (!visible) {
    return null;
  }

  return (
    <section aria-label="Aviso" className="border-b border-gray-200 bg-gray-100">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-2 px-4 py-1">
        <p className="text-base">
          {TEXTO_AVISO_INICIO}{" "}
          <button
            type="button"
            aria-haspopup="dialog"
            onClick={() => abrirChatConPregunta(PREGUNTA_AVISO)}
            className="inline-flex min-h-11 items-center font-medium underline underline-offset-2 hover:text-gray-700"
          >
            {TEXTO_BOTON_AVISO}
          </button>
        </p>
        <button
          type="button"
          aria-label="Cerrar aviso"
          onClick={() => setVisible(false)}
          className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded text-2xl leading-none"
        >
          <span aria-hidden="true">×</span>
        </button>
      </div>
    </section>
  );
}
