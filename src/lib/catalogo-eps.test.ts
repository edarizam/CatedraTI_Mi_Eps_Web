import { describe, expect, it } from "vitest";
import { CATALOGO_EPS, esIdEps, nombreEps } from "@/lib/catalogo-eps";

describe("catalogo-eps", () => {
  it("lista las seis EPS en el orden del catálogo", () => {
    expect(CATALOGO_EPS.map((e) => e.epsId)).toEqual(["coosalud", "nueva-eps", "savia", "sanitas", "salud-total", "sura"]);
    expect(CATALOGO_EPS.map((e) => e.nombre)).toEqual(["Coosalud", "Nueva EPS", "Savia Salud", "Sanitas", "Salud Total", "EPS Sura"]);
  });
  it("esIdEps acepta solo ids del catálogo, en minúsculas", () => {
    expect(esIdEps("savia")).toBe(true);
    expect(esIdEps("medellin")).toBe(false);
    expect(esIdEps("Savia")).toBe(false);
    expect(esIdEps("")).toBe(false);
  });
  it("nombreEps devuelve el nombre visible", () => {
    expect(nombreEps("sura")).toBe("EPS Sura");
  });
});
