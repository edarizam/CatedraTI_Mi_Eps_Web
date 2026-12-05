import { cleanup, fireEvent, render } from "@testing-library/react";
import { createElement } from "react";
import { afterEach, describe, expect, it } from "vitest";
import { GraficoTendencia } from "@/components/panorama/GraficoTendencia";
import type { SerieDto } from "@/lib/tipos-api";
import { panoramaCompleto } from "@/test/panorama-completo.test.datos";

afterEach(() => cleanup());

const ETIQUETA_SVG = "Gráfico de líneas de la tendencia mensual; los valores están en la tabla";
const TEXTO_NO_ALINEADAS = "No podemos dibujar el gráfico de estos datos; aquí están en tabla.";

function serieSentinela(): SerieDto[] {
  return [
    {
      serieId: "medellin",
      etiqueta: "Medellín",
      puntos: [
        { periodo: "$1", etiqueta: "E$1", semestre: "S", valor: 777.125, texto: "AAA" },
        { periodo: "$1", etiqueta: "E$1", semestre: "S", valor: 333.5, texto: "BBB" },
      ],
    },
  ];
}

describe("GraficoTendencia", () => {
  it("el svg es una imagen con su aria-label fijo y no expone cifras sentinela (RNF-1, RF-50)", () => {
    const { container } = render(createElement(GraficoTendencia, { series: serieSentinela() }));
    const svg = container.querySelector("svg");
    expect(svg?.getAttribute("role")).toBe("img");
    expect(svg?.getAttribute("aria-label")).toBe(ETIQUETA_SVG);
    const texto = container.textContent ?? "";
    expect(texto).not.toContain("777");
    expect(texto).not.toContain("333");
    for (const el of Array.from(container.querySelectorAll("*"))) {
      for (const attr of Array.from(el.attributes)) {
        if (attr.name.startsWith("aria-") || attr.name === "title" || attr.name === "alt") {
          expect(attr.value).not.toContain("777");
          expect(attr.value).not.toContain("333");
        }
      }
    }
  });

  it("el botón abre y cierra la tabla con aria-expanded", () => {
    const { container, getByRole } = render(createElement(GraficoTendencia, { series: serieSentinela() }));
    const boton = getByRole("button", { name: "Ver datos en tabla" });
    expect(boton.getAttribute("aria-expanded")).toBe("false");
    const tabla = document.getElementById(boton.getAttribute("aria-controls") ?? "");
    expect(tabla?.hidden).toBe(true);
    fireEvent.click(boton);
    expect(boton.getAttribute("aria-expanded")).toBe("true");
    expect(tabla?.hidden).toBe(false);
    expect(container.querySelectorAll("tbody tr")).toHaveLength(2);
  });

  it("un valor nulo muestra el texto fijo en su celda", () => {
    const { container } = render(
      createElement(GraficoTendencia, {
        series: [{ serieId: "medellin", etiqueta: "Medellín", puntos: [{ periodo: "$1", etiqueta: "E$1", semestre: "S", valor: null, texto: "0,0" }, { periodo: "$1", etiqueta: "E$1", semestre: "S", valor: 5, texto: "5,0" }] }],
      }),
    );
    const celdas = Array.from(container.querySelectorAll("tbody td")).map((td) => td.textContent);
    expect(celdas).toContain("menos de 5 reclamos");
    expect(celdas).not.toContain("0,0");
  });

  it("series no alineadas: sin svg ni botón, con dos tablas visibles", () => {
    const { container, queryByRole } = render(
      createElement(GraficoTendencia, {
        series: [
          { serieId: "medellin", etiqueta: "Medellín", puntos: [{ periodo: "$1", etiqueta: "E$1", semestre: "S", valor: 1, texto: "1,0" }, { periodo: "$1", etiqueta: "E$1", semestre: "S", valor: 2, texto: "2,0" }] },
          { serieId: "savia", etiqueta: "Savia Salud", puntos: [{ periodo: "$1", etiqueta: "E$1", semestre: "S", valor: 1, texto: "1,0" }, { periodo: "$1", etiqueta: "E$1", semestre: "S", valor: 2, texto: "2,0" }, { periodo: "$1", etiqueta: "E$1", semestre: "S", valor: 3, texto: "3,0" }] },
        ],
      }),
    );
    expect(container.querySelector("svg")).toBeNull();
    expect(container.textContent).toContain(TEXTO_NO_ALINEADAS);
    expect(container.querySelectorAll("table")).toHaveLength(2);
    expect(queryByRole("button", { name: "Ver datos en tabla" })).toBeNull();
  });

  it("la leyenda muestra la etiqueta de cada serie", () => {
    const dosSeries: SerieDto[] = [
      { serieId: "medellin", etiqueta: "Medellín", puntos: [{ periodo: "$1", etiqueta: "E$1", semestre: "S", valor: 1, texto: "1,0" }] },
      { serieId: "savia", etiqueta: "Savia Salud", puntos: [{ periodo: "$1", etiqueta: "E$1", semestre: "S", valor: 2, texto: "2,0" }] },
    ];
    const { container } = render(createElement(GraficoTendencia, { series: dosSeries }));
    const leyenda = container.querySelector("ul")?.textContent ?? "";
    expect(leyenda).toContain("Medellín");
    expect(leyenda).toContain("Savia Salud");
    expect(panoramaCompleto.data.series).toHaveLength(1);
  });

  it("el eje y la tabla muestran la etiqueta de cada punto y no su periodo (RF-45 de la 002)", () => {
    const { container, getByRole } = render(
      createElement(GraficoTendencia, {
        series: [
          {
            serieId: "medellin",
            etiqueta: "Medellín",
            puntos: [
              { periodo: "2025-01", etiqueta: "ene 2025", semestre: "2025-S1", valor: 45.7, texto: "45,7" },
              { periodo: "2025-02", etiqueta: "feb 2025", semestre: "2025-S1", valor: 45, texto: "45,0" },
            ],
          },
        ],
      }),
    );
    fireEvent.click(getByRole("button", { name: "Ver datos en tabla" }));
    const meses = Array.from(container.querySelectorAll("tbody tr")).map((tr) => tr.querySelector("td")?.textContent);
    expect(meses).toEqual(["ene 2025", "feb 2025"]);
    expect(container.textContent).not.toContain("2025-01");
    expect(container.textContent).not.toContain("2025-02");
  });
});
