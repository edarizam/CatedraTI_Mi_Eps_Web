"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactElement } from "react";

export type RutaNav = "/" | "/sobre";
interface PropsVista {
  readonly href: RutaNav;
  readonly texto: string;
  readonly activo: boolean;
  readonly onNavegar: () => void;
}

export function EnlaceNavVista({ href, texto, activo, onNavegar }: PropsVista): ReactElement {
  return (
    <Link
      href={href}
      aria-current={activo ? "page" : undefined}
      onClick={onNavegar}
      className={activo
        ? "inline-flex min-h-11 items-center rounded-lg bg-white/10 px-3.5 text-base font-semibold text-white"
        : "inline-flex min-h-11 items-center rounded-lg px-3.5 text-base font-medium text-hero-suave hover:bg-white/5 hover:text-white"}
    >
      {texto}
    </Link>
  );
}

export function EnlaceNav({ href, texto, onNavegar }: Omit<PropsVista, "activo">): ReactElement {
  const ruta = usePathname();
  return <EnlaceNavVista href={href} texto={texto} activo={ruta === href} onNavegar={onNavegar} />;
}
