import { type ReactElement, type ReactNode, useId } from "react";
import { TEXTO_SIN_DATOS } from "@/lib/panorama-vista";

export type AnchoBloque = "completo" | "ancho" | "angosto";

interface Props {
  readonly titulo: string;
  readonly subtitulo?: string;
  readonly linea: string;
  readonly vacio: boolean;
  readonly ancho?: AnchoBloque;
  readonly children: ReactNode;
}

const CLASE_SECCION: Readonly<Record<AnchoBloque, string>> = {
  completo: "flex min-w-0 flex-col gap-4 rounded-2xl bg-white p-4 sm:p-6",
  ancho: "flex min-w-0 flex-col gap-4 rounded-2xl bg-white p-4 sm:p-6 lg:col-span-7",
  angosto: "flex min-w-0 flex-col gap-4 rounded-2xl bg-white p-4 sm:p-6 lg:col-span-5",
};

export function BloquePanorama({ titulo, subtitulo, linea, vacio, ancho = "completo", children }: Props): ReactElement {
  const id = useId();
  return (
    <section aria-labelledby={id} className={CLASE_SECCION[ancho]}>
      <div className="flex flex-col gap-1">
        <h2 id={id} className="text-xl font-semibold text-tinta">
          {titulo}
        </h2>
        {subtitulo !== undefined && <p className="text-sm text-suave">{subtitulo}</p>}
      </div>
      {vacio ? <p className="text-base text-suave">{TEXTO_SIN_DATOS}</p> : children}
      <p className="mt-auto text-sm text-suave">{linea}</p>
    </section>
  );
}
