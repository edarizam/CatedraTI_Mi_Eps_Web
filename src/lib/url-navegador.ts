// Almacén de `location.search` para useSyncExternalStore. Único archivo de src que toca window.location o history.
//
// Next (con cacheComponents) escribe el historial en cada navegación sin emitir eventos, dentro de useInsertionEffect.
// Por eso se envuelven pushState y replaceState una sola vez, sin restaurarlos nunca (D-P11, B-1). El aviso se
// programa en una microtarea porque React no admite actualizaciones síncronas desde useInsertionEffect.

const RUTA_SELECCION = "/";

const oyentes = new Set<() => void>();
let ultimaBusquedaInicio = "";
let vigilanciaInstalada = false;
let escrituraPropia = false;
let avisoPendiente = false;

function notificar(): void {
  for (const oyente of oyentes) oyente();
}

function alPopstate(): void {
  notificar();
}

function programarAviso(): void {
  if (avisoPendiente) return;
  avisoPendiente = true;
  queueMicrotask(() => {
    avisoPendiente = false;
    notificar();
  });
}

function instalarVigilancia(): void {
  if (vigilanciaInstalada) return;
  vigilanciaInstalada = true;
  const pushAnterior = window.history.pushState;
  const replaceAnterior = window.history.replaceState;
  window.history.pushState = function pushStateVigilado(this: History, datos: unknown, titulo: string, url?: string | URL | null): void {
    pushAnterior.call(this, datos, titulo, url);
    if (!escrituraPropia) programarAviso();
  };
  window.history.replaceState = function replaceStateVigilado(this: History, datos: unknown, titulo: string, url?: string | URL | null): void {
    replaceAnterior.call(this, datos, titulo, url);
    if (!escrituraPropia) programarAviso();
  };
}

export function suscribirUrl(oyente: () => void): () => void {
  instalarVigilancia();
  oyentes.add(oyente);
  if (oyentes.size === 1) window.addEventListener("popstate", alPopstate);
  return () => {
    oyentes.delete(oyente);
    if (oyentes.size === 0) window.removeEventListener("popstate", alPopstate);
  };
}

// Solo sigue la URL mientras está en la ruta de la selección; fuera de ella conserva el último valor.
export function obtenerBusqueda(): string {
  if (window.location.pathname === RUTA_SELECCION) ultimaBusquedaInicio = window.location.search;
  return ultimaBusquedaInicio;
}

export function obtenerBusquedaServidor(): string {
  return "";
}

export function reemplazarBusqueda(busqueda: string): void {
  if (window.location.pathname !== RUTA_SELECCION) return;
  if (busqueda === window.location.search) return;
  escrituraPropia = true;
  try {
    window.history.replaceState(null, "", `${window.location.pathname}${busqueda}${window.location.hash}`);
  } finally {
    escrituraPropia = false;
  }
  notificar();
}

export interface UbicacionActual {
  readonly ruta: string;
  readonly busqueda: string;
}

// Ruta y búsqueda reales en este instante, en cualquier ruta (spec 006, RF-19). Solo se llama desde manejadores.
export function obtenerUbicacionActual(): UbicacionActual {
  return { ruta: window.location.pathname, busqueda: window.location.search };
}
