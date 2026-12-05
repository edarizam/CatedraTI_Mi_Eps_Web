import { cleanup, render } from "@testing-library/react";
import { createElement } from "react";
import { afterEach, describe, expect, it } from "vitest";
import { GraficoRanking } from "@/components/panorama/GraficoRanking";
import { ListaMotivos } from "@/components/panorama/ListaMotivos";
import { RepartoRiesgo } from "@/components/panorama/RepartoRiesgo";
import { TarjetaIndicador } from "@/components/panorama/TarjetaIndicador";
import type { IndicadorDto, PuestoRankingDto } from "@/lib/tipos-api";

afterEach(() => cleanup());

const PUESTO_SIN_POSICION: PuestoRankingDto = { epsId: "sura", nombre: "EPS Sura", posicion: null, valor: null, texto: "0,0", variacion: null, elegida: false };
const INDICADOR: IndicadorDto = {
  serieId: "medellin", etiqueta: "Medellín", valor: null, texto: "0,0", reclamos: null, reclamosTexto: "0",
  afiliados: 2892394, afiliadosTexto: "2.892.394", variacion: { porcentaje: 8.4, texto: "+8,4 %", tendencia: "sube" },
};
const UNIDAD = "reclamos por cada 10.000 afiliados";

describe("valores nulos del contrato real (spec 002)", () => {
  it("un puesto sin posición muestra el nombre sin número (RF-49)", () => {
    const { container } = render(createElement(GraficoRanking, { ranking: [PUESTO_SIN_POSICION], semestreBase: "2025-S1" }));
    const enlace = container.querySelector('a[href="/eps/sura"]');
    expect(enlace?.textContent).toBe("EPS Sura, ver ficha");
    expect(enlace?.getAttribute("aria-label")).toBe("EPS Sura, ver ficha");
    expect(container.textContent).not.toContain("null");
  });

  it("un valor nulo en el ranking muestra 'menos de 5 reclamos' (RF-46)", () => {
    const { container } = render(createElement(GraficoRanking, { ranking: [PUESTO_SIN_POSICION], semestreBase: "2025-S1" }));
    expect(container.textContent).toContain("menos de 5 reclamos");
    expect(container.textContent).not.toContain("0,0");
  });

  it("semestreBase nulo dice 'Sin dato para comparar' sin nombrar semestre (RF-49, RF-46)", () => {
    const { container } = render(createElement(TarjetaIndicador, { indicador: INDICADOR, unidad: UNIDAD, semestreBase: null }));
    const texto = container.textContent ?? "";
    expect(texto).toContain("Sin dato para comparar");
    expect(texto).not.toContain("Sin dato para comparar con");
    expect(texto).not.toContain("frente a");
    expect(texto).not.toContain("null");
    expect(texto).toContain("menos de 5 reclamos");
  });

  it("con semestreBase y sin variación nombra el semestre base", () => {
    const { container } = render(createElement(TarjetaIndicador, { indicador: { ...INDICADOR, variacion: null }, unidad: UNIDAD, semestreBase: "2025-S1" }));
    expect(container.textContent).toContain("Sin dato para comparar con 2025-S1");
  });

  it("un porcentaje nulo en motivos y riesgo muestra 'menos de 5 reclamos' (RF-46)", () => {
    const motivos = render(
      createElement(ListaMotivos, {
        motivos: [{ serieId: "medellin", etiqueta: "Medellín", nota: null, principales: [{ codigo: "7", etiqueta: "Trato", reclamos: 0, reclamosTexto: "0", porcentaje: null, porcentajeTexto: "0,0 %" }] }],
      }),
    );
    expect(motivos.container.textContent).toContain("menos de 5 reclamos");
    expect(motivos.container.textContent).not.toContain("0,0 %");
    cleanup();
    const riesgo = render(
      createElement(RepartoRiesgo, {
        riesgo: [{ serieId: "medellin", etiqueta: "Medellín", nota: null, clasificaciones: [{ clasificacion: "vital", etiqueta: "Vital", reclamos: null, reclamosTexto: "0", porcentaje: null, porcentajeTexto: "0,0 %" }] }],
      }),
    );
    expect(riesgo.container.textContent).toContain("menos de 5 reclamos");
    expect(riesgo.container.textContent).not.toContain("0,0 %");
  });
});
