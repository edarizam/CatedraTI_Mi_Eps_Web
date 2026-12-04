import { describe, expect, it } from "vitest";
import { REPOSITORIOS, SECCIONES_FIJAS, esMetadatosValido } from "@/lib/sobre-vista";

const valido = {
  data: { territorio: "Medellín", mesDesde: "2025-01", mesHasta: "2026-06", fuentes: [{ nombre: "Supersalud", url: "https://x", licencia: "CC BY 4.0" }] },
  meta: { datosHasta: "2026-06" },
};

describe("sobre-vista", () => {
  it("V-1: las cuatro secciones fijas tienen título y texto, sin cifras", () => {
    expect(SECCIONES_FIJAS.map((s) => s.titulo)).toEqual(["Quiénes somos", "Objetivo", "Método", "Límites"]);
    for (const s of SECCIONES_FIJAS) {
      expect(s.parrafos.length).toBeGreaterThan(0);
      expect(s.parrafos.join(" ")).not.toMatch(/\d/);
    }
  });

  it("V-2: dos repositorios con enlace https", () => {
    expect(REPOSITORIOS).toHaveLength(2);
    for (const r of REPOSITORIOS) expect(r.url).toMatch(/^https:\/\/github\.com\//);
  });

  it("V-3: acepta una respuesta válida y una con fuentes vacías", () => {
    expect(esMetadatosValido(valido)).toBe(true);
    expect(esMetadatosValido({ ...valido, data: { ...valido.data, fuentes: [] } })).toBe(true);
  });

  it("V-4: rechaza formas incorrectas", () => {
    expect(esMetadatosValido(null)).toBe(false);
    expect(esMetadatosValido({})).toBe(false);
    expect(esMetadatosValido({ data: { ...valido.data, territorio: 3 } })).toBe(false);
    expect(esMetadatosValido({ data: { ...valido.data, fuentes: "x" } })).toBe(false);
    expect(esMetadatosValido({ data: { ...valido.data, fuentes: [{ nombre: "a" }] } })).toBe(false);
  });
});
