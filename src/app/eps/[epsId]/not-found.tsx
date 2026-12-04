import Link from "next/link";
import type { ReactElement } from "react";
import { MuestraColor } from "@/components/panorama/MuestraColor";
import { CATALOGO_EPS } from "@/lib/catalogo-eps";
import { rutaFicha } from "@/lib/ficha-vista";
import { CLASE_BOTON } from "@/lib/panorama-vista";

// D-2: página "no encontrada" de la ficha, en español y con salidas útiles.
export default function FichaNoEncontrada(): ReactElement {
  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-semibold text-gray-900 sm:text-3xl">No encontramos esa EPS</h1>
      <p className="text-base text-gray-900">Revisa el enlace o elige una de estas EPS:</p>
      <ul className="flex flex-col gap-1">
        {CATALOGO_EPS.map((e) => (
          <li key={e.epsId}>
            <Link
              href={rutaFicha(e.epsId)}
              className="inline-flex min-h-11 items-center gap-3 text-base text-gray-900 underline underline-offset-4 hover:text-gray-700"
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
  );
}
