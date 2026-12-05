import { cleanup, render } from "@testing-library/react";
import { createElement } from "react";
import { afterEach, describe, expect, it } from "vitest";
import { RepartoRiesgo } from "@/components/panorama/RepartoRiesgo";
import type { SerieRiesgoDto } from "@/lib/tipos-api";

afterEach(() => cleanup());

const RIESGO: SerieRiesgoDto[] = [
  {
    serieId: "medellin",
    etiqueta: "Medellín",
    nota: null,
    clasificaciones: [
      { clasificacion: "simple", etiqueta: "Riesgo bajo (texto del back)", reclamos: 10, reclamosTexto: "10", porcentaje: 74.6, porcentajeTexto: "74,6 %" },
      { clasificacion: "vital", etiqueta: "Riesgo vital (texto del back)", reclamos: 5, reclamosTexto: "5", porcentaje: 0.2, porcentajeTexto: "0,2 %" },
    ],
  },
];

describe("RepartoRiesgo", () => {
  it("muestra la etiqueta y el porcentajeTexto que manda el back (RF-45 de la 002)", () => {
    const { container } = render(createElement(RepartoRiesgo, { riesgo: RIESGO }));
    const texto = container.textContent ?? "";
    expect(texto).toContain("Riesgo bajo (texto del back)");
    expect(texto).toContain("Riesgo vital (texto del back)");
    expect(texto).toContain("74,6 %");
    expect(texto).not.toContain("Simple");
    expect(texto).not.toContain("Vital");
  });
});
