import type { ReactElement } from "react";
import { NOMBRE_SUGERENCIAS } from "@/lib/chat-vista";

interface Props {
  readonly preguntas: readonly string[];
  readonly habilitadas: boolean;
  readonly onPreguntar: (texto: string) => void;
}

export function PreguntasSugeridas({ preguntas, habilitadas, onPreguntar }: Props): ReactElement | null {
  if (preguntas.length === 0) return null;
  return (
    <ul aria-label={NOMBRE_SUGERENCIAS} className="flex flex-col items-start gap-2">
      {preguntas.map((p, i) => (
        <li key={`${i}-${p}`}>
          <button
            type="button"
            disabled={!habilitadas}
            onClick={() => onPreguntar(p)}
            className="inline-flex min-h-11 items-center rounded-full border border-gray-400 bg-white px-4 py-2 text-left text-base text-gray-900 hover:bg-gray-100 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-700"
          >
            {p}
          </button>
        </li>
      ))}
    </ul>
  );
}
