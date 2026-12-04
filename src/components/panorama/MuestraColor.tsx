import type { ReactElement } from "react";
import { colorSerie } from "@/lib/eps-colores";

export function MuestraColor({ epsId }: { epsId: string }): ReactElement {
  return <span aria-hidden="true" className="inline-block size-3 shrink-0 rounded-sm" style={{ backgroundColor: colorSerie(epsId) }} />;
}
