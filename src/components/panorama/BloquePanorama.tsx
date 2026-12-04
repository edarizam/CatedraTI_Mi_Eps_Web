import { type ReactElement, type ReactNode, useId } from "react";

interface Props {
  readonly titulo: string;
  readonly linea: string;
  readonly vacio: boolean;
  readonly children: ReactNode;
}

export function BloquePanorama({ titulo, linea, vacio, children }: Props): ReactElement {
  const id = useId();
  return (
    <section aria-labelledby={id} className="flex flex-col gap-4">
      <h2 id={id} className="text-xl font-semibold text-gray-900">
        {titulo}
      </h2>
      {vacio ? <p className="text-base text-gray-700">No hay datos para este semestre.</p> : children}
      <p className="text-base text-gray-700">{linea}</p>
    </section>
  );
}
