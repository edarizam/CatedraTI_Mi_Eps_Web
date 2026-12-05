import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { respaldoMedellin } from "@/lib/respaldo/medellin";

describe("respaldo de Medellín", () => {
  it("es igual, campo por campo, a la respuesta real guardada en contrato/ (RF-21)", () => {
    const fuente: unknown = JSON.parse(readFileSync("contrato/respaldo_panorama_medellin.json", "utf8"));
    expect(respaldoMedellin).toStrictEqual(fuente);
  });
  it("lleva el datosHasta real 2026-06 (RF-22)", () => {
    expect(respaldoMedellin.meta.datosHasta).toBe("2026-06");
  });
  it("es el panorama de Medellín sin EPS elegidas", () => {
    expect(respaldoMedellin.data.alcance).toEqual({ tipo: "medellin", eps: [] });
  });
});
