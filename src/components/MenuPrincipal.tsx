"use client";

import { type ReactElement, Suspense, useId, useState } from "react";
import { EnlaceNav, EnlaceNavVista } from "@/components/EnlaceNav";
import { BotonMiReclamo } from "@/components/chat/BotonMiReclamo";

export const TEXTO_MENU = "Menú";
const CLASE_NAV_CERRADA = "hidden w-full flex-col gap-1 pb-2 sm:flex sm:w-auto sm:flex-row sm:items-center sm:gap-2 sm:pb-0";
const CLASE_NAV_ABIERTA = "flex w-full flex-col gap-1 pb-2 sm:w-auto sm:flex-row sm:items-center sm:gap-2 sm:pb-0";

export function MenuPrincipal(): ReactElement {
  const [abierto, setAbierto] = useState(false);
  const idMenu = useId();
  const cerrar = (): void => setAbierto(false);
  return (
    <>
      <button
        type="button"
        aria-expanded={abierto}
        aria-controls={idMenu}
        onClick={() => setAbierto((a) => !a)}
        className="inline-flex min-h-11 min-w-11 items-center gap-2 rounded-[10px] bg-white/10 px-3 text-base font-semibold text-white sm:hidden"
      >
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" className="size-5">
          <path d="M4 7h16M4 12h16M4 17h16" />
        </svg>
        {TEXTO_MENU}
      </button>
      <nav id={idMenu} aria-label="Principal" className={abierto ? CLASE_NAV_ABIERTA : CLASE_NAV_CERRADA}>
        <Suspense fallback={<EnlaceNavVista href="/" texto="Panorama" activo={false} onNavegar={cerrar} />}>
          <EnlaceNav href="/" texto="Panorama" onNavegar={cerrar} />
        </Suspense>
        <Suspense fallback={<EnlaceNavVista href="/sobre" texto="Sobre el proyecto" activo={false} onNavegar={cerrar} />}>
          <EnlaceNav href="/sobre" texto="Sobre el proyecto" onNavegar={cerrar} />
        </Suspense>
        <BotonMiReclamo />
      </nav>
    </>
  );
}
