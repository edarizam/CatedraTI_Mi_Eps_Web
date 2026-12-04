import type { ReactElement } from "react";
import { MuestrarioColores } from "@/components/MuestrarioColores";

export default function Inicio(): ReactElement {
  return (
    <>
      <h1 className="text-xl font-semibold">El panorama de Medellín estará aquí pronto</h1>
      <MuestrarioColores />
    </>
  );
}
