import type { ReactElement } from "react";
import { colorSerie } from "@/lib/eps-colores";

export function MuestraColor({ epsId }: { epsId: string }): ReactElement {
  return <span aria-hidden="true" className="inline-block size-2.5 shrink-0 rounded-full" style={{ backgroundColor: colorSerie(epsId) }} />;
}
