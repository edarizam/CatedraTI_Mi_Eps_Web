import { describe, expect, it } from "vitest";
import { REPOSITORIOS, SECCIONES_ANTES, SECCIONES_DESPUES, esMetadatosValido } from "@/lib/sobre-vista";

const valido = {
  data: { territorio: "Medellín", periodo: { desde: "2025-01", hasta: "2026-06", texto: "enero de 2025 a junio de 2026" }, fuentes: [{ nombre: "Supersalud", licencia: "CC BY 4.0" }] },
  meta: { datosHasta: "2026-06" },
};

describe("sobre-vista", () => {
  it("V-1: las secciones fijas tienen título y contenido", () => {
    expect(SECCIONES_ANTES.map((s) => s.titulo)).toEqual(["La pregunta", "Qué encuentras"]);
    expect(SECCIONES_DESPUES.map((s) => s.titulo)).toEqual(["Cómo leer las cifras", "Privacidad", "Importante"]);
    for (const s of [...SECCIONES_ANTES, ...SECCIONES_DESPUES]) {
      expect(s.parrafos.length + (s.items?.length ?? 0)).toBeGreaterThan(0);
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
    expect(esMetadatosValido({ data: { ...valido.data, periodo: { desde: "2025-01" } } })).toBe(false);
    expect(esMetadatosValido({ data: { territorio: "Medellín", mesDesde: "2025-01", mesHasta: "2026-06", fuentes: [] } })).toBe(false);
  });
});
