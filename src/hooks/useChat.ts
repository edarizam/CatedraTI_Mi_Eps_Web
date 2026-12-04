import { useSyncExternalStore } from "react";
import { useCopiaLeida } from "@/hooks/useCopiaLeida";
import { useEstadoBack } from "@/hooks/useEstadoBack";
import { tieneUrlBase } from "@/lib/api-client";
import { cerrarChat, enviarBorrador, enviarPregunta, escribirBorrador, obtenerInstantaneaChat, obtenerInstantaneaChatServidor, reintentarEnvio, suscribirChat } from "@/lib/chat-almacen";
import { type MensajeVista, sugerenciasVigentes, type TipoErrorChat } from "@/lib/chat-vista";
import type { EstadoBack } from "@/lib/estado-back";

export interface VistaChat {
  readonly abierta: boolean;
  readonly mensajes: readonly MensajeVista[];
  readonly enCurso: boolean;
  readonly error: TipoErrorChat | null;
  readonly borrador: string;
  readonly montado: boolean;
  readonly estado: EstadoBack;
  readonly contador: number;
  readonly habilitado: boolean;
  readonly puedeEnviar: boolean;
  readonly sugerencias: readonly string[];
  readonly puedeReintentarConexion: boolean;
  readonly reintentarConexion: () => void;
  readonly cerrar: () => void;
  readonly escribir: (texto: string) => void;
  readonly enviar: () => void;
  readonly preguntar: (texto: string) => void;
  readonly reintentar: () => void;
}

// Une el almacén del chat, el estado del back y la página montada (spec 006, RF-16, RF-30, RF-39 a RF-42).
export function useChat(): VistaChat {
  const { estado, contador, reintentar } = useEstadoBack();
  const montado = useCopiaLeida();
  const chat = useSyncExternalStore(suscribirChat, obtenerInstantaneaChat, obtenerInstantaneaChatServidor);
  const habilitado = montado && estado === "listo";
  return {
    abierta: chat.abierta,
    mensajes: chat.mensajes,
    enCurso: chat.enCurso,
    error: chat.error,
    borrador: chat.borrador,
    montado,
    estado,
    contador,
    habilitado,
    puedeEnviar: habilitado && !chat.enCurso && chat.borrador.trim() !== "",
    sugerencias: sugerenciasVigentes(chat),
    puedeReintentarConexion: tieneUrlBase(),
    reintentarConexion: reintentar,
    cerrar: cerrarChat,
    escribir: escribirBorrador,
    enviar: enviarBorrador,
    preguntar: enviarPregunta,
    reintentar: reintentarEnvio,
  };
}
