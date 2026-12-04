import { type ReactElement, useEffect, useId, useRef } from "react";
import { AvisoConexion } from "@/components/panorama/AvisoConexion";
import { ListaMensajes } from "@/components/chat/ListaMensajes";
import { PreguntasSugeridas } from "@/components/chat/PreguntasSugeridas";
import { FormularioChat } from "@/components/chat/FormularioChat";
import { useChat } from "@/hooks/useChat";
import { ETIQUETA_CERRAR_CHAT, ID_BOTON_CHAT, TEXTO_BIENVENIDA, TEXTO_ESPERA_CHAT, TITULO_CHAT } from "@/lib/chat-vista";

// Ventana del chat (spec 006, sección 4.3): <dialog> modal nativo, foco, Escape, retorno del foco y desplazamiento.
export function VentanaChat(): ReactElement {
  const vista = useChat();
  const refDialogo = useRef<HTMLDialogElement>(null);
  const refCaja = useRef<HTMLTextAreaElement>(null);
  const refCerrar = useRef<HTMLButtonElement>(null);
  const refOrigen = useRef<HTMLElement | null>(null);
  const refFin = useRef<HTMLDivElement>(null);
  const idTitulo = useId();
  const idAviso = useId();

  // RF-8: devuelve el foco al control que abrió la ventana, o al botón flotante si ya no está.
  const devolverFoco = (): void => {
    const origen = refOrigen.current;
    refOrigen.current = null;
    if (origen !== null && origen.isConnected) {
      origen.focus();
      return;
    }
    document.getElementById(ID_BOTON_CHAT)?.focus();
  };

  const alCerrar = (): void => {
    vista.cerrar();
    devolverFoco();
  };

  // RF-4, RF-6: abrir y cerrar el diálogo nativo y llevar el foco a la caja o a "Cerrar el chat".
  useEffect(() => {
    const dialogo = refDialogo.current;
    if (dialogo === null) return;
    if (vista.abierta && !dialogo.open) {
      const activo = document.activeElement;
      refOrigen.current = activo instanceof HTMLElement && activo !== document.body ? activo : null;
      dialogo.showModal();
      if (vista.habilitado) refCaja.current?.focus();
      else refCerrar.current?.focus();
    }
    if (!vista.abierta && dialogo.open) dialogo.close();
  }, [vista.abierta, vista.habilitado]);

  // RF-7: la página de detrás no se desplaza mientras la ventana está abierta.
  useEffect(() => {
    if (!vista.abierta) return;
    const html = document.documentElement;
    const previo = html.style.overflow;
    html.style.overflow = "hidden";
    return () => {
      html.style.overflow = previo;
    };
  }, [vista.abierta]);

  // Lleva a la vista lo último de la conversación.
  useEffect(() => {
    const fin = refFin.current;
    if (fin !== null && typeof fin.scrollIntoView === "function") fin.scrollIntoView({ block: "end" });
  }, [vista.abierta, vista.mensajes.length, vista.enCurso, vista.error]);

  return (
    <dialog
      ref={refDialogo}
      aria-labelledby={idTitulo}
      aria-describedby={idAviso}
      onClose={alCerrar}
      onClick={(e) => {
        if (e.target === e.currentTarget) vista.cerrar();
      }}
      className="m-0 h-dvh max-h-none w-full max-w-none overflow-hidden border-0 bg-white p-0 text-gray-900 backdrop:bg-gray-900/30 sm:mt-auto sm:mr-4 sm:mb-4 sm:ml-auto sm:h-[min(40rem,calc(100dvh_-_2rem))] sm:w-96 sm:rounded-xl sm:border sm:border-gray-300 sm:shadow-xl"
    >
      {vista.abierta && (
        <div className="flex h-full flex-col">
          <div className="flex items-center justify-between gap-2 border-b border-gray-200 px-4 py-2">
            <h2 id={idTitulo} className="text-lg font-semibold text-gray-900">
              {TITULO_CHAT}
            </h2>
            <button
              ref={refCerrar}
              type="button"
              aria-label={ETIQUETA_CERRAR_CHAT}
              onClick={vista.cerrar}
              className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded text-2xl leading-none text-gray-900 hover:bg-gray-100"
            >
              <span aria-hidden="true">×</span>
            </button>
          </div>
          <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-4 py-4">
            {vista.montado && (
              <AvisoConexion
                estado={vista.estado}
                contador={vista.contador}
                copiaEsEjemplo={true}
                datosHasta=""
                puedeReintentar={vista.puedeReintentarConexion}
                onReintentar={vista.reintentarConexion}
              />
            )}
            {!vista.habilitado && <p className="text-base text-gray-700">{TEXTO_ESPERA_CHAT}</p>}
            {vista.mensajes.length === 0 && <p className="text-base text-gray-900">{TEXTO_BIENVENIDA}</p>}
            <ListaMensajes mensajes={vista.mensajes} enCurso={vista.enCurso} error={vista.error} onReintentar={vista.reintentar} onAccion={vista.cerrar} />
            <PreguntasSugeridas preguntas={vista.sugerencias} habilitadas={vista.habilitado && !vista.enCurso} onPreguntar={vista.preguntar} />
            <div ref={refFin} />
          </div>
          <FormularioChat
            borrador={vista.borrador}
            habilitado={vista.habilitado}
            puedeEnviar={vista.puedeEnviar}
            idAviso={idAviso}
            refCaja={refCaja}
            onCambiar={vista.escribir}
            onEnviar={vista.enviar}
          />
        </div>
      )}
    </dialog>
  );
}
