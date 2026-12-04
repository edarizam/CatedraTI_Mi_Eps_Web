import { cleanup, render } from "@testing-library/react";
import { createElement } from "react";
import { afterEach, describe, expect, it } from "vitest";
import FichaNoEncontrada from "@/app/eps/[epsId]/not-found";

afterEach(() => cleanup());

describe("página no encontrada de la ficha (RF-2)", () => {
  it("muestra el encabezado, las seis EPS y el enlace al panorama", () => {
    const { container } = render(createElement(FichaNoEncontrada));
    expect(container.querySelector("h1")?.textContent).toBe("No encontramos esa EPS");
    const enlaces = Array.from(container.querySelectorAll("a"));
    expect(enlaces).toHaveLength(7);
    const esperados: [string, string][] = [
      ["/eps/coosalud", "Coosalud"],
      ["/eps/nueva-eps", "Nueva EPS"],
      ["/eps/savia", "Savia Salud"],
      ["/eps/sanitas", "Sanitas"],
      ["/eps/salud-total", "Salud Total"],
      ["/eps/sura", "EPS Sura"],
    ];
    esperados.forEach(([href, texto], i) => {
      expect(enlaces[i].getAttribute("href")).toBe(href);
      expect(enlaces[i].textContent).toBe(texto);
    });
    expect(enlaces[6].getAttribute("href")).toBe("/");
    expect(enlaces[6].textContent).toBe("Ver el panorama de Medellín");
  });
});
