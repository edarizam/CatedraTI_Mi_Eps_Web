// @vitest-environment jsdom
import { cleanup, render } from "@testing-library/react";
import { createElement } from "react";
import { afterEach, describe, expect, it } from "vitest";
import { ChipVariacion } from "@/components/panorama/ChipVariacion";
import type { VariacionDto } from "@/lib/tipos-api";

afterEach(() => cleanup());

function montar(variacion: VariacionDto | null, variante: "chip" | "hero"): HTMLElement {
  const { container } = render(createElement(ChipVariacion, { variacion, variante }));
  const el = container.firstElementChild;
  if (!(el instanceof HTMLElement)) throw new Error("sin elemento");
  return el;
}

describe("ChipVariacion (RF-25)", () => {
  it("sube: flecha, texto para lector y fondo rojo suave", () => {
    const el = montar({ porcentaje: 48.1, texto: "+48,1 %", tendencia: "sube" }, "chip");
    expect(el.textContent).toBe("▲ sube +48,1 %");
    expect(el.className).toContain("bg-[#FDECEA]");
    expect(el.querySelector("span")?.getAttribute("aria-hidden")).toBe("true");
  });
  it("baja", () => {
    const el = montar({ porcentaje: -28.9, texto: "-28,9 %", tendencia: "baja" }, "chip");
    expect(el.textContent).toContain("▼");
    expect(el.className).toContain("bg-[#E6F4EE]");
  });
  it("estable", () => {
    const el = montar({ porcentaje: 4.8, texto: "+4,8 %", tendencia: "estable" }, "chip");
    expect(el.textContent).toContain("●");
    expect(el.className).toContain("bg-[#EEF1F5]");
  });
  it("sin variación en chip", () => {
    expect(montar(null, "chip").textContent).toBe("Sin dato");
  });
  it("sin variación en hero", () => {
    expect(montar(null, "hero").textContent).toBe("Sin dato para comparar");
  });
  it("sube en hero", () => {
    expect(montar({ porcentaje: 8.4, texto: "+8,4 %", tendencia: "sube" }, "hero").className).toContain("text-[#FFB4A8]");
  });
});
