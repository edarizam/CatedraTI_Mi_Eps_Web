import { afterEach, describe, expect, it, vi } from "vitest";
import { CLAVE_CACHE_MEDELLIN, esCopiaValida, guardarCopiaMedellin, leerCopiaMedellin } from "@/lib/cache-medellin";
import { respaldoMedellin } from "@/lib/respaldo/medellin";
import type { RespuestaPanorama } from "@/lib/tipos-api";

const COPIA_2026_06: RespuestaPanorama = { ...respaldoMedellin, meta: { ...respaldoMedellin.meta, datosHasta: "2026-06" } };

afterEach(() => {
  vi.restoreAllMocks();
  localStorage.clear();
});

describe("cache-medellin", () => {
  it("acepta solo la forma válida de copia", () => {
    expect(esCopiaValida(respaldoMedellin)).toBe(true);
    expect(esCopiaValida({ data: {}, meta: { datosHasta: "x" } })).toBe(true);
    expect(esCopiaValida(null)).toBe(false);
    expect(esCopiaValida("x")).toBe(false);
    expect(esCopiaValida({ data: {}, meta: {} })).toBe(false);
    expect(esCopiaValida({ data: {}, meta: { datosHasta: 5 } })).toBe(false);
    expect(esCopiaValida({ data: [], meta: { datosHasta: "x" } })).toBe(false);
    expect(esCopiaValida({ meta: { datosHasta: "x" } })).toBe(false);
  });

  it("el respaldo tiene forma válida y datosHasta ejemplo", () => {
    expect(esCopiaValida(respaldoMedellin)).toBe(true);
    expect(respaldoMedellin.meta.datosHasta).toBe("ejemplo");
  });

  it("lee la copia guardada válida", () => {
    localStorage.setItem(CLAVE_CACHE_MEDELLIN, JSON.stringify(COPIA_2026_06));
    expect(leerCopiaMedellin()).toEqual(COPIA_2026_06);
  });

  it("devuelve el respaldo si no hay copia, si está corrupta o si su forma no es válida", () => {
    expect(leerCopiaMedellin()).toBe(respaldoMedellin);

    localStorage.setItem(CLAVE_CACHE_MEDELLIN, "{roto");
    expect(leerCopiaMedellin()).toBe(respaldoMedellin);

    localStorage.setItem(CLAVE_CACHE_MEDELLIN, '{"data":{}}');
    expect(leerCopiaMedellin()).toBe(respaldoMedellin);
  });

  it("devuelve el respaldo si leer localStorage lanza", () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new DOMException("Bloqueado", "SecurityError");
    });
    expect(leerCopiaMedellin()).toBe(respaldoMedellin);
  });

  it("guarda la copia completa bajo mieps:medellin y ninguna otra clave", () => {
    guardarCopiaMedellin(COPIA_2026_06);
    expect(localStorage.getItem("mieps:medellin")).toBe(JSON.stringify(COPIA_2026_06));
    expect(Object.keys(localStorage)).toEqual(["mieps:medellin"]);
  });

  it("no lanza si escribir en localStorage falla", () => {
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new DOMException("Lleno", "QuotaExceededError");
    });
    expect(() => guardarCopiaMedellin(COPIA_2026_06)).not.toThrow();
  });
});
