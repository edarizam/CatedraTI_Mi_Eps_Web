"use client";

import type { ReactElement } from "react";
import { abrirChatConPregunta } from "@/lib/chat-almacen";
import { PREGUNTA_MI_RECLAMO, TEXTO_MI_RECLAMO } from "@/lib/chat-vista";

export function BotonMiReclamo(): ReactElement {
  return (
    <button
      type="button"
      aria-haspopup="dialog"
      onClick={() => abrirChatConPregunta(PREGUNTA_MI_RECLAMO)}
      className="inline-flex min-h-11 items-center rounded-md border border-gray-400 bg-white px-3 text-base font-medium text-gray-900 hover:bg-gray-100"
    >
      {TEXTO_MI_RECLAMO}
    </button>
  );
}
