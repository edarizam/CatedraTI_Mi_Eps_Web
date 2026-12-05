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
      className="inline-flex min-h-11 items-center self-start rounded-full bg-ambar px-4.5 text-base font-semibold text-tinta hover:bg-[#F5C870] sm:self-auto"
    >
      {TEXTO_MI_RECLAMO}
    </button>
  );
}
