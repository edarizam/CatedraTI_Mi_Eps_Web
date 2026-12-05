import type { ReactElement } from "react";

function BloquesGrises(): ReactElement {
  return (
    <>
      <div aria-hidden="true" className="h-32 w-full animate-pulse rounded-md bg-gray-200 motion-reduce:animate-none" />
      <div aria-hidden="true" className="h-64 w-full animate-pulse rounded-md bg-gray-200 motion-reduce:animate-none" />
      <div aria-hidden="true" className="h-56 w-full animate-pulse rounded-md bg-gray-200 motion-reduce:animate-none" />
      <div aria-hidden="true" className="h-48 w-full animate-pulse rounded-md bg-gray-200 motion-reduce:animate-none" />
      <div aria-hidden="true" className="h-32 w-full animate-pulse rounded-md bg-gray-200 motion-reduce:animate-none" />
    </>
  );
}

export function EsqueletoPanorama(): ReactElement {
  return (
    <div aria-busy="true" className="flex flex-col gap-6">
      <p className="sr-only">Cargando el panorama…</p>
      <div aria-hidden="true" className="h-9 w-48 animate-pulse rounded-md bg-gray-200 motion-reduce:animate-none" />
      <div aria-hidden="true" className="h-6 w-full max-w-xl animate-pulse rounded-md bg-gray-200 motion-reduce:animate-none" />
      <BloquesGrises />
    </div>
  );
}

export function EsqueletoResumen(): ReactElement {
  return (
    <div aria-busy="true">
      <p className="sr-only">Cargando el panorama…</p>
      <div aria-hidden="true" className="h-6 w-full max-w-xl animate-pulse rounded-md bg-gray-200 motion-reduce:animate-none" />
    </div>
  );
}

export function EsqueletoHero(): ReactElement {
  return (
    <div aria-busy="true" className="flex flex-col gap-4">
      <p className="sr-only">Cargando el panorama…</p>
      <div aria-hidden="true" className="h-[76px] w-56 animate-pulse rounded-lg bg-white/10 motion-reduce:animate-none sm:h-[114px] sm:w-80" />
      <div aria-hidden="true" className="h-6 w-full max-w-xl animate-pulse rounded-md bg-white/10 motion-reduce:animate-none" />
    </div>
  );
}

export function EsqueletoBloques({ texto = "Cargando el panorama…" }: { readonly texto?: string }): ReactElement {
  return (
    <div aria-busy="true" className="flex flex-col gap-8">
      <p className="sr-only">{texto}</p>
      <BloquesGrises />
    </div>
  );
}
