import { describe, expect, it } from "vitest";
import { DIMENSIONES_TENDENCIA, etiquetasEje, largoPorcentaje, largosRelativos, trazarTendencia } from "@/lib/geometria-dibujo";

const dim = { ancho: 100, alto: 100, margen: 0 };

describe("largosRelativos", () => {
  it("proporciona cada valor frente a la mayor, nulos sin barra", () => {
    expect(largosRelativos([519.3, 488.5, null])).toEqual(["100%", "94.07%", null]);
  });
  it("sin mayor positivo no hay barras", () => {
    expect(largosRelativos([0, null])).toEqual([null, null]);
    expect(largosRelativos([null])).toEqual([null]);
    expect(largosRelativos([])).toEqual([]);
  });
  it("descarta no finitos y recorta negativos", () => {
    expect(largosRelativos([NaN, 10])).toEqual([null, "100%"]);
    expect(largosRelativos([Infinity, 10])).toEqual([null, "100%"]);
    expect(largosRelativos([-5, 10])).toEqual(["0%", "100%"]);
  });
});

describe("largoPorcentaje", () => {
  it("recorta a 0 a 100 y descarta lo que no es finito", () => {
    expect(largoPorcentaje(31.2)).toBe("31.2%");
    expect(largoPorcentaje(33.333)).toBe("33.33%");
    expect(largoPorcentaje(120)).toBe("100%");
    expect(largoPorcentaje(-5)).toBe("0%");
    expect(largoPorcentaje(null)).toBeNull();
    expect(largoPorcentaje(NaN)).toBeNull();
  });
});

describe("trazarTendencia", () => {
  it("corta la línea donde hay un hueco", () => {
    expect(trazarTendencia([[10, 20, null, 40]], dim)).toEqual({
      alineadas: true,
      lineas: [{ segmentos: ["0,75 33.33,50", "100,0 100,0"] }],
    });
  });
  it("marca como no alineadas las series de distinto largo", () => {
    expect(trazarTendencia([[1, 2], [1, 2, 3]], dim)).toEqual({ alineadas: false, lineas: [] });
  });
  it("sin valores positivos no traza segmentos", () => {
    expect(trazarTendencia([[null, null]], dim)).toEqual({ alineadas: true, lineas: [{ segmentos: [] }] });
    expect(trazarTendencia([[0, 0]], dim)).toEqual({ alineadas: true, lineas: [{ segmentos: [] }] });
  });
  it("sin series no traza nada", () => {
    expect(trazarTendencia([], dim)).toEqual({ alineadas: true, lineas: [] });
  });
  it("un solo punto se dibuja como punto", () => {
    expect(trazarTendencia([[5]], dim)).toEqual({ alineadas: true, lineas: [{ segmentos: ["50,0 50,0"] }] });
  });
  it("nunca produce NaN ni Infinity", () => {
    const casos = [trazarTendencia([[10, 20, null, 40]], dim), trazarTendencia([[null, null]], dim), trazarTendencia([[0, 0]], dim), trazarTendencia([[5]], dim)];
    const texto = JSON.stringify(casos);
    expect(texto).not.toContain("NaN");
    expect(texto).not.toContain("Infinity");
  });
  it("usa las dimensiones de la tendencia por defecto sin errores", () => {
    expect(trazarTendencia([[1, 2, 3]], DIMENSIONES_TENDENCIA).alineadas).toBe(true);
  });
});

describe("etiquetasEje", () => {
  it("muestra cada cuarto mes con 18 meses en celular", () => {
    const etiquetas = etiquetasEje(18, 4, dim);
    expect(etiquetas.map((e) => e.indice)).toEqual([0, 5, 10, 15]);
    expect(etiquetas.map((e) => e.izquierda)).toEqual(["0%", "29.41%", "58.82%", "88.24%"]);
    expect(etiquetas.map((e) => e.alineacion)).toEqual(["inicio", "centro", "centro", "centro"]);
  });
  it("con 6 meses en escritorio la última queda al final", () => {
    const etiquetas = etiquetasEje(6, 12, dim);
    expect(etiquetas).toHaveLength(6);
    expect(etiquetas[5]).toEqual({ indice: 5, izquierda: "100%", alineacion: "fin" });
  });
  it("con uno o cero meses", () => {
    expect(etiquetasEje(1, 4, dim)).toEqual([{ indice: 0, izquierda: "50%", alineacion: "centro" }]);
    expect(etiquetasEje(0, 4, dim)).toEqual([]);
  });
});
