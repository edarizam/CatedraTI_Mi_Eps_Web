import { describe, expect, it } from "vitest";
import { respaldoMedellin } from "@/lib/respaldo/medellin";

describe("respaldo de Medellín", () => {
  it("lleva datosHasta 'ejemplo'", () => {
    expect(respaldoMedellin.meta.datosHasta).toBe("ejemplo");
  });
  it("es el panorama de Medellín sin EPS elegidas", () => {
    expect(respaldoMedellin.data.alcance).toEqual({ tipo: "medellin", eps: [] });
  });
});
