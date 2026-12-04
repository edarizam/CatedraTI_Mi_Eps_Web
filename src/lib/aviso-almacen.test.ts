// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  CLAVE_AVISO_CERRADO,
  cerrarAviso,
  obtenerAvisoCerrado,
  obtenerAvisoCerradoServidor,
  reiniciarAvisoParaPruebas,
  suscribirAviso,
} from "@/lib/aviso-almacen";

beforeEach(() => {
  window.localStorage.clear();
  reiniciarAvisoParaPruebas();
});
afterEach(() => {
  vi.restoreAllMocks();
  window.localStorage.clear();
  reiniciarAvisoParaPruebas();
});

describe("almacén del aviso (RF-10 a RF-13)", () => {
  it("A-1: sin valor guardado el aviso no está cerrado; el servidor siempre lo muestra", () => {
    expect(obtenerAvisoCerrado()).toBe(false);
    expect(obtenerAvisoCerradoServidor()).toBe(false);
  });

  it("A-2: con la clave en '1' arranca cerrado", () => {
    window.localStorage.setItem(CLAVE_AVISO_CERRADO, "1");
    reiniciarAvisoParaPruebas();
    expect(obtenerAvisoCerrado()).toBe(true);
  });

  it("A-3: cualquier otro valor lo deja visible", () => {
    window.localStorage.setItem(CLAVE_AVISO_CERRADO, "si");
    reiniciarAvisoParaPruebas();
    expect(obtenerAvisoCerrado()).toBe(false);
  });

  it("A-4: cerrar guarda '1', avisa a los oyentes y queda cerrado", () => {
    const oyente = vi.fn();
    const baja = suscribirAviso(oyente);
    cerrarAviso();
    expect(window.localStorage.getItem(CLAVE_AVISO_CERRADO)).toBe("1");
    expect(oyente).toHaveBeenCalledTimes(1);
    expect(obtenerAvisoCerrado()).toBe(true);
    baja();
    cerrarAviso();
    expect(oyente).toHaveBeenCalledTimes(1);
  });

  it("A-5: si leer falla, queda visible sin lanzar", () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("bloqueado");
    });
    expect(obtenerAvisoCerrado()).toBe(false);
  });

  it("A-6: si escribir falla, cerrar no lanza y queda cerrado en memoria", () => {
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("cuota");
    });
    expect(() => cerrarAviso()).not.toThrow();
    expect(obtenerAvisoCerrado()).toBe(true);
  });

  it("A-7: si window.localStorage lanza al acceder, no se rompe nada", () => {
    vi.spyOn(window, "localStorage", "get").mockImplementation(() => {
      throw new Error("sin acceso");
    });
    expect(obtenerAvisoCerrado()).toBe(false);
    expect(() => cerrarAviso()).not.toThrow();
    expect(obtenerAvisoCerrado()).toBe(true);
  });
});
