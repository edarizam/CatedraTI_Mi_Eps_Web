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
    <section aria-label="Aviso" data-fondo="oscuro" className="border-t border-white/10 bg-tinta text-hero-texto">
      <div className="mx-auto flex w-full max-w-[1200px] items-center justify-between gap-2 px-4 py-1 sm:px-8">
        <p className="text-base">
          {TEXTO_AVISO_INICIO}{" "}
          <button
            type="button"
            aria-haspopup="dialog"
            onClick={() => abrirChatConPregunta(PREGUNTA_AVISO)}
            className="inline-flex min-h-11 items-center font-semibold text-ambar underline underline-offset-2 hover:text-white"
          >
            {TEXTO_BOTON_AVISO}
          </button>
        </p>
        <button
          type="button"
          aria-label="Cerrar aviso"
          onClick={cerrarAviso}
          className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-lg text-2xl leading-none text-white hover:bg-white/10"
        >
          <span aria-hidden="true">×</span>
        </button>
      </div>
    </section>
  );
}
