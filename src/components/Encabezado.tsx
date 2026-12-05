import Link from "next/link";
import type { ReactElement } from "react";
import { MenuPrincipal } from "@/components/MenuPrincipal";

function IconoMarca(): ReactElement {
  return (
    <svg aria-hidden="true" viewBox="0 0 28 28" className="size-6 shrink-0 sm:size-7">
      <rect x="2" y="14" width="6" height="12" rx="2" fill="#F2B84B" />
      <rect x="11" y="8" width="6" height="18" rx="2" fill="#FFFFFF" />
      <rect x="20" y="2" width="6" height="24" rx="2" fill="#FFFFFF" opacity="0.6" />
    </svg>
  );
}

export function Encabezado(): ReactElement {
  return (
    <header data-fondo="oscuro" className="bg-tinta text-white">
      <div className="mx-auto flex w-full max-w-[1200px] flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 py-3 sm:px-8 sm:py-4">
        <Link href="/" className="inline-flex min-h-11 items-center gap-2.5 text-lg font-bold text-white sm:text-xl">
          <IconoMarca />
          Mi EPS en cifras
        </Link>
        <MenuPrincipal />
      </div>
    </header>
  );
}
