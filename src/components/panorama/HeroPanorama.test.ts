// @vitest-environment jsdom
import { cleanup, render } from "@testing-library/react";
import { createElement } from "react";
import { afterEach, describe, expect, it } from "vitest";
import { HeroPanorama } from "@/components/panorama/HeroPanorama";
import type { RespuestaPanorama } from "@/lib/tipos-api";
import { panoramaCompleto } from "@/test/panorama-completo.test.datos";

afterEach(() => cleanup());

function conIndicadores(indicadores: RespuestaPanorama["data"]["indicadores"]): RespuestaPanorama {
  return { ...panoramaCompleto, data: { ...panoramaCompleto.data, indicadores } };
}
function montar(panorama: RespuestaPanorama | null, cargando = false, titulo: string | null = "Todo Medellín", semestre: string | null = "Primer semestre de 2026") {
  return render(createElement(HeroPanorama, { titulo, etiquetaSemestre: semestre, panorama, cargando }));
}

describe("HeroPanorama (RF-12 a RF-16)", () => {
  it("Medellín: título, semestre, cifra, unidad, resumen y datos", () => {
    const { container } = montar(panoramaCompleto);
    expect(container.querySelector("h1")?.textContent).toBe("Todo Medellín");
    const texto = container.textContent ?? "";
    for (const t of ["Primer semestre de 2026", "319,4", "reclamos por cada 10.000 afiliados", "Prueba: resumen del panorama de 2026-S1.", "Variación anual", "▲", "+8,4 %", "92.396", "2.892.394"]) {
      expect(texto).toContain(t);
    }
    expect(container.querySelector('ul[aria-label="EPS en la comparación"]')).toBeNull();
  });
  it("cifra nula: texto fijo y sin variación", () => {
    const base = panoramaCompleto.data.indicadores[0];
    const { container } = montar(conIndicadores([{ ...base, valor: null, reclamos: null, variacion: null }]));
    const texto = container.textContent ?? "";
    expect(texto.split("menos de 5 reclamos").length - 1).toBe(2);
    expect(texto).toContain("Sin dato para comparar");
    expect(texto).not.toContain("319,4");
  });
  it("comparación: una tarjeta por EPS elegida y etiqueta sobre la cifra", () => {
    const base = panoramaCompleto.data.indicadores[0];
    const savia = { serieId: "savia", etiqueta: "Savia Salud", valor: 440.9, texto: "440,9", reclamos: 1, reclamosTexto: "1", afiliados: 1, afiliadosTexto: "1", variacion: { porcentaje: 48.1, texto: "+48,1 %", tendencia: "sube" as const } };
    const { container } = montar(conIndicadores([base, savia]));
    const lista = container.querySelector('ul[aria-label="EPS en la comparación"]');
    expect(lista).not.toBeNull();
    const items = lista?.querySelectorAll("li") ?? [];
    expect(items).toHaveLength(1);
    for (const t of ["Savia Salud", "440,9", "+48,1 %"]) expect(items[0].textContent).toContain(t);
    expect(container.textContent).toContain("Medellín");
  });
  it("sin indicadores: texto de sin datos y sin lista de datos", () => {
    const { container } = montar(conIndicadores([]));
    expect(container.textContent).toContain("No hay datos para este semestre.");
    expect(container.querySelector("dl")).toBeNull();
  });
  it("cargando: sin h1, con aria-busy y sin dígitos", () => {
    const { container } = montar(null, true, null, null);
    expect(container.querySelector("h1")).toBeNull();
    expect(container.querySelector('[aria-busy="true"]')).not.toBeNull();
    expect(/\d/.test(container.textContent ?? "")).toBe(false);
  });
});
