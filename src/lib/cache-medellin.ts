import { respaldoMedellin } from "@/lib/respaldo/medellin";
import type { RespuestaPanorama } from "@/lib/tipos-api";

export const CLAVE_CACHE_MEDELLIN = "mieps:medellin";

export function esObjeto(valor: unknown): valor is Record<string, unknown> {
  return typeof valor === "object" && valor !== null && !Array.isArray(valor);
}

export function esCopiaValida(valor: unknown): valor is RespuestaPanorama {
  return esObjeto(valor) && esObjeto(valor.data) && esObjeto(valor.meta) && typeof valor.meta.datosHasta === "string";
}

export function leerCopiaMedellin(): RespuestaPanorama {
  if (typeof window === "undefined") return respaldoMedellin;
  try {
    const texto = window.localStorage.getItem(CLAVE_CACHE_MEDELLIN);
    if (texto === null) return respaldoMedellin;
    const valor: unknown = JSON.parse(texto);
    return esCopiaValida(valor) ? valor : respaldoMedellin;
  } catch {
    return respaldoMedellin;
  }
}

export function guardarCopiaMedellin(copia: RespuestaPanorama): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(CLAVE_CACHE_MEDELLIN, JSON.stringify(copia));
  } catch {
    // Almacenamiento bloqueado, cuota llena o navegación privada: la copia queda en uso hasta recargar (RF-26).
  }
}
