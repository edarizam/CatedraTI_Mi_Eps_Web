import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { ReactElement } from "react";
import { PanelFicha } from "@/components/ficha/PanelFicha";
import { CATALOGO_EPS, esIdEps, nombreEps } from "@/lib/catalogo-eps";
import { CLASE_PAGINA } from "@/lib/estilo-vista";

// Desviación aprobada del plan (3.6): Next valida en desarrollo que `params` se lea dentro de Suspense
// para la navegación instantánea. Sin esta exportación, la consola de `next dev` muestra un error.
// No cambia el build ni la página, que sigue prerenderizada.
export const instant = false;

interface Props {
  readonly params: Promise<{ epsId: string }>;
}

export function generateStaticParams(): { epsId: string }[] {
  return CATALOGO_EPS.map((e) => ({ epsId: e.epsId }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { epsId } = await params;
  return esIdEps(epsId) ? { title: `${nombreEps(epsId)} · Mi EPS en cifras` } : {};
}

export default async function PaginaFicha({ params }: Props): Promise<ReactElement> {
  const { epsId } = await params;
  if (!esIdEps(epsId)) notFound();
  return (
    <div className={CLASE_PAGINA}>
      <PanelFicha epsId={epsId} />
    </div>
  );
}
