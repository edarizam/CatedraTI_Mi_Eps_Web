"use client";

import { useSyncExternalStore, type ReactElement } from "react";
import { cerrarAviso, obtenerAvisoCerrado, obtenerAvisoCerradoServidor, suscribirAviso } from "@/lib/aviso-almacen";
import { abrirChatConPregunta } from "@/lib/chat-almacen";
import { PREGUNTA_AVISO, TEXTO_AVISO_INICIO, TEXTO_BOTON_AVISO } from "@/lib/chat-vista";

export function AvisoDiscreto(): ReactElement | null {
  // Visible en el servidor y en la hidratación; luego aplica lo recordado (spec 007, RF-13).
  const cerrado = useSyncExternalStore(suscribirAviso, obtenerAvisoCerrado, obtenerAvisoCerradoServidor);

  if (cerrado) {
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
          onClick={cerrarAviso}
          className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded text-2xl leading-none"
        >
          <span aria-hidden="true">×</span>
        </button>
      </div>
    </section>
  );
}
