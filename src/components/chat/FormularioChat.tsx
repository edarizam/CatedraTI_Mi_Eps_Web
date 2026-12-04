import { type KeyboardEvent, type ReactElement, type RefObject, useId } from "react";
import { ETIQUETA_CAJA, LIMITE_CARACTERES, TEXTO_AVISO_GEMINI, TEXTO_AYUDA_LIMITE, TEXTO_ENVIAR } from "@/lib/chat-vista";
import { CLASE_BOTON_DESHABILITABLE } from "@/lib/panorama-vista";

interface Props {
  readonly borrador: string;
  readonly habilitado: boolean;
  readonly puedeEnviar: boolean;
  readonly idAviso: string;
  readonly refCaja: RefObject<HTMLTextAreaElement | null>;
  readonly onCambiar: (texto: string) => void;
  readonly onEnviar: () => void;
}

export function FormularioChat({ borrador, habilitado, puedeEnviar, idAviso, refCaja, onCambiar, onEnviar }: Props): ReactElement {
  const idCaja = useId();
  const idAyuda = useId();

  // RF-15: Enter envía; Mayúsculas + Enter hace un salto de línea.
  const alPulsar = (e: KeyboardEvent<HTMLTextAreaElement>): void => {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      onEnviar();
    }
  };

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onEnviar();
      }}
      className="flex flex-col gap-2 border-t border-gray-200 bg-white px-4 py-3"
    >
      <p id={idAviso} className="text-base text-gray-700">
        {TEXTO_AVISO_GEMINI}
      </p>
      <label htmlFor={idCaja} className="sr-only">
        {ETIQUETA_CAJA}
      </label>
      <div className="flex items-end gap-2">
        <textarea
          id={idCaja}
          ref={refCaja}
          value={borrador}
          onChange={(e) => onCambiar(e.target.value)}
          onKeyDown={alPulsar}
          maxLength={LIMITE_CARACTERES}
          rows={2}
          disabled={!habilitado}
          aria-describedby={idAyuda}
          placeholder={ETIQUETA_CAJA}
          className="min-h-11 w-full min-w-0 flex-1 resize-none rounded-md border border-gray-400 bg-white px-3 py-2 text-base text-gray-900 placeholder:text-gray-600 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-700"
        />
        <button type="submit" disabled={!puedeEnviar} className={CLASE_BOTON_DESHABILITABLE}>
          {TEXTO_ENVIAR}
        </button>
      </div>
      <p id={idAyuda} className="text-base text-gray-700">
        {TEXTO_AYUDA_LIMITE}
      </p>
    </form>
  );
}
