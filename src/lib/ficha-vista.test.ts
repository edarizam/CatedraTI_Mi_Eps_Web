import { describe, expect, it } from "vitest";
import { clasificacionesDe, esFichaValida, motivosComoSerie, principalesDe, rutaComparar, rutaFicha, riesgoComoSerie, seriesTendencia } from "@/lib/ficha-vista";
import { fichaCompleta } from "@/test/ficha-completa.test.datos";

describe("ficha-vista: validación", () => {
  it("acepta la ficha completa y rechaza formas incompletas (RF-12)", () => {
    expect(esFichaValida(fichaCompleta)).toBe(true);
    expect(esFichaValida(null)).toBe(false);
    expect(esFichaValida({})).toBe(false);
    expect(esFichaValida({ data: {}, meta: { datosHasta: "x" } })).toBe(false);
    expect(esFichaValida({ data: { resumen: "r", semestre: "s" }, meta: {} })).toBe(false);
  });
});

describe("ficha-vista: rutas", () => {
  it("construye las rutas de la ficha y de la comparación (RF-5, RF-18)", () => {
    expect(rutaFicha("savia")).toBe("/eps/savia");
    expect(rutaComparar("nueva-eps")).toBe("/?eps=nueva-eps");
  });
});

describe("ficha-vista: adaptadores (RNF-1)", () => {
  it("la serie de tendencia es la misma serie recibida", () => {
    const series = seriesTendencia(fichaCompleta);
    expect(series).toHaveLength(1);
    expect(series[0]).toBe(fichaCompleta.data.serie);
  });

  it("sin puntos no hay serie de tendencia", () => {
    const sinPuntos = { ...fichaCompleta, data: { ...fichaCompleta.data, serie: { ...fichaCompleta.data.serie, puntos: [] } } };
    expect(seriesTendencia(sinPuntos)).toEqual([]);
  });

  it("sin serie en el cuerpo recibido no hay serie de tendencia", () => {
    const sinSerie = JSON.parse(JSON.stringify(fichaCompleta)) as Record<string, unknown>;
    delete (sinSerie.data as Record<string, unknown>).serie;
    expect(esFichaValida(sinSerie)).toBe(true);
    expect(seriesTendencia(sinSerie as typeof fichaCompleta)).toEqual([]);
  });

  it("principalesDe y clasificacionesDe toleran series ausentes", () => {
    expect(principalesDe(fichaCompleta.data.motivos)).toBe(fichaCompleta.data.motivos.principales);
    expect(principalesDe(undefined)).toEqual([]);
    expect(clasificacionesDe(fichaCompleta.data.riesgo)).toBe(fichaCompleta.data.riesgo.clasificaciones);
    expect(clasificacionesDe(null)).toEqual([]);
  });

  it("envuelve los motivos en una sola serie con el nombre de la EPS", () => {
    const principales = fichaCompleta.data.motivosEspecificos.principales;
    expect(motivosComoSerie(fichaCompleta, principales)).toEqual([{ serieId: "savia", etiqueta: "Savia Salud", principales, nota: null }]);
    expect(motivosComoSerie(fichaCompleta, [])).toEqual([{ serieId: "savia", etiqueta: "Savia Salud", principales: [], nota: null }]);
  });

  it("envuelve el riesgo en una sola serie con el nombre de la EPS", () => {
    expect(riesgoComoSerie(fichaCompleta)).toEqual([
      { serieId: "savia", etiqueta: "Savia Salud", clasificaciones: fichaCompleta.data.riesgo.clasificaciones, nota: null },
    ]);
  });
});
