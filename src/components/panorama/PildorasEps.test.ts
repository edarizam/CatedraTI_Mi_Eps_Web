// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { createElement } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { PildorasEps } from "@/components/panorama/PildorasEps";
import type { IdEps } from "@/lib/catalogo-eps";

afterEach(() => cleanup());

function montar(seleccion: IdEps[], habilitado: boolean, ayuda: string | null, onAlternar: (id: IdEps) => void = () => undefined) {
  return render(createElement(PildorasEps, { seleccion, habilitado, ayuda, onAlternar }));
}
function grupo(): HTMLElement {
  return screen.getByRole("group", { name: "Comparar EPS" });
}
function boton(nombre: string): HTMLElement {
  return within(grupo()).getByRole("button", { name: nombre });
}

describe("PildorasEps (RF-17 a RF-20)", () => {
  it("sin selección y deshabilitadas: seis píldoras en orden, sin presionar", () => {
    montar([], false, "X");
    const botones = within(grupo()).getAllByRole("button");
    expect(botones.map((b) => b.textContent)).toEqual(["Coosalud", "Nueva EPS", "Savia Salud", "Sanitas", "Salud Total", "EPS Sura"]);
    for (const b of botones) {
      expect(b).toHaveProperty("disabled", true);
      expect(b.getAttribute("aria-pressed")).toBe("false");
    }
    const ayuda = screen.getByText("X");
    expect(grupo().getAttribute("aria-describedby")).toBe(ayuda.id);
  });
  it("la elegida lleva el color de la EPS y borde grueso", () => {
    montar(["savia"], true, null);
    const savia = boton("Savia Salud");
    expect(savia.getAttribute("aria-pressed")).toBe("true");
    expect(savia.style.borderColor).toBe("rgb(127, 119, 221)");
    expect(savia.className).toContain("border-2");
    const sura = boton("EPS Sura");
    expect(sura.getAttribute("aria-pressed")).toBe("false");
    expect(sura.hasAttribute("style")).toBe(false);
  });
  it("al hacer clic llama a onAlternar con el id", () => {
    const onAlternar = vi.fn();
    montar([], true, null, onAlternar);
    fireEvent.click(boton("Sanitas"));
    expect(onAlternar).toHaveBeenCalledTimes(1);
    expect(onAlternar).toHaveBeenCalledWith("sanitas");
  });
  it("los puntos de color están ocultos a lectores", () => {
    montar(["savia"], true, null);
    const puntos = Array.from(grupo().querySelectorAll("button[aria-pressed='false'] span[style*='background-color']"));
    expect(puntos.length).toBe(5);
    for (const p of puntos) expect(p.getAttribute("aria-hidden")).toBe("true");
  });
  it("sin ayuda, el grupo no tiene aria-describedby", () => {
    montar([], true, null);
    expect(grupo().hasAttribute("aria-describedby")).toBe(false);
  });
});
