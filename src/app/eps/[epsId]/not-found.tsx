import Link from "next/link";
import type { ReactElement } from "react";
import { MuestraColor } from "@/components/panorama/MuestraColor";
import { CATALOGO_EPS } from "@/lib/catalogo-eps";
import { CLASE_PAGINA } from "@/lib/estilo-vista";
import { rutaFicha } from "@/lib/ficha-vista";
import { CLASE_BOTON } from "@/lib/panorama-vista";

// D-2: página "no encontrada" de la ficha, en español y con salidas útiles.
export default function FichaNoEncontrada(): ReactElement {
  return (
    <div className={CLASE_PAGINA}>
    <div className="flex flex-col gap-6 rounded-2xl bg-white p-6 sm:p-8">
      <h1 className="text-2xl font-semibold text-tinta sm:text-3xl">No encontramos esa EPS</h1>
      <p className="text-base text-tinta">Revisa el enlace o elige una de estas EPS:</p>
      <ul className="flex flex-col gap-1">
        {CATALOGO_EPS.map((e) => (
          <li key={e.epsId}>
            <Link
              href={rutaFicha(e.epsId)}
              className="inline-flex min-h-11 items-center gap-3 text-base text-enlace underline underline-offset-4 hover:text-[#1E3A8A]"
            >
              <MuestraColor epsId={e.epsId} />
              {e.nombre}
            </Link>
          </li>
        ))}
      </ul>
      <div>
        <Link href="/" className={CLASE_BOTON}>
          Ver el panorama de Medellín
        </Link>
      </div>
    </div>
    </div>
  );
}
