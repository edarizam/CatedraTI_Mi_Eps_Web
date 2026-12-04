import { describe, expect, it } from "vitest";
import { COLORES_EPS, colorSerie, esIdColor } from "@/lib/eps-colores";

describe("colorSerie", () => {
  it("devuelve el color fijo de un epsId conocido", () => {
    expect(colorSerie("savia")).toBe(COLORES_EPS.savia);
  });
  it("usa el gris de Medellín para un id desconocido", () => {
    expect(colorSerie("desconocida")).toBe(COLORES_EPS.medellin);
  });
  it("esIdColor distingue ids con color", () => {
    expect(esIdColor("sura")).toBe(true);
    expect(esIdColor("x")).toBe(false);
  });
});
