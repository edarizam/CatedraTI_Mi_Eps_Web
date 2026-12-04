// Aviso discreto cerrado: memoria del módulo + localStorage en try/catch (spec 007, RF-10 a RF-13).
export const CLAVE_AVISO_CERRADO = "mieps:aviso-cerrado";

let cerrado = false;
let leidoDeAlmacenamiento = false;
const oyentes = new Set<() => void>();

function leerAlmacenamiento(): boolean {
  try {
    return window.localStorage.getItem(CLAVE_AVISO_CERRADO) === "1";
  } catch {
    return false; // Almacenamiento bloqueado: el aviso se muestra.
  }
}

export function obtenerAvisoCerrado(): boolean {
  if (typeof window === "undefined") return false;
  if (!leidoDeAlmacenamiento) {
    leidoDeAlmacenamiento = true;
    cerrado = cerrado || leerAlmacenamiento();
  }
  return cerrado;
}

export function obtenerAvisoCerradoServidor(): boolean {
  return false;
}

export function suscribirAviso(oyente: () => void): () => void {
  oyentes.add(oyente);
  return () => {
    oyentes.delete(oyente);
  };
}

export function cerrarAviso(): void {
  cerrado = true;
  leidoDeAlmacenamiento = true;
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(CLAVE_AVISO_CERRADO, "1");
    } catch {
      // Almacenamiento bloqueado o cuota llena: queda cerrado en memoria hasta recargar (RF-12).
    }
  }
  oyentes.forEach((oyente) => oyente());
}

export function reiniciarAvisoParaPruebas(): void {
  cerrado = false;
  leidoDeAlmacenamiento = false;
  oyentes.clear();
}
