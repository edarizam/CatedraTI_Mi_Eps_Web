import { cleanup, render } from "@testing-library/react";
import { createElement } from "react";
import { afterEach, describe, expect, it } from "vitest";
import { GraficoRanking } from "@/components/panorama/GraficoRanking";
import type { PuestoRankingDto } from "@/lib/tipos-api";
import { panoramaCompleto } from "@/test/panorama-completo.test.datos";

afterEach(() => cleanup());

const SENTINELAS = ["777", "333", "42.91", "100"];

function ranking(): PuestoRankingDto[] {
  return [
    { epsId: "savia", nombre: "Uno", posicion: 1, valor: 777.125, texto: "AAA", variacion: null, elegida: false },
    { epsId: "sura", nombre: "Dos", posicion: 2, valor: 333.5, texto: "BBB", variacion: null, elegida: false },
  ];
}

describe("GraficoRanking", () => {
  it("no muestra ni expone en atributos las cifras sentinela ni sus proporciones (RNF-1)", () => {
    const { container } = render(createElement(GraficoRanking, { ranking: ranking(), semestreBase: "S0" }));
    const texto = container.textContent ?? "";
    for (const s of SENTINELAS) expect(texto).not.toContain(s);
    for (const el of Array.from(container.querySelectorAll("*"))) {
      for (const attr of Array.from(el.attributes)) {
        if (attr.name.startsWith("aria-") || attr.name === "title" || attr.name === "alt") {
          for (const s of SENTINELAS) expect(attr.value).not.toContain(s);
        }
      }
    }
  });

  it("dibuja las barras con proporciones solo en style y ocultas a la tecnología de apoyo", () => {
    const { container } = render(createElement(GraficoRanking, { ranking: ranking(), semestreBase: "S0" }));
    const conEstilo = Array.from(container.querySelectorAll<HTMLElement>("[style]"));
    expect(conEstilo).toHaveLength(2);
    expect(conEstilo.map((el) => el.style.width)).toEqual(["100%", "42.91%"]);
    for (const el of conEstilo) {
      expect(el.closest('[aria-hidden="true"]')).not.toBeNull();
    }
  });

  it("una tasa nula muestra el texto fijo y no dibuja barra", () => {
    const { container } = render(
      createElement(GraficoRanking, {
        ranking: [{ epsId: "sura", nombre: "Sura", posicion: 1, valor: null, texto: "0,0", variacion: null, elegida: false }],
        semestreBase: "S0",
      }),
    );
    const texto = container.textContent ?? "";
    expect(texto).toContain("menos de 5 reclamos");
    expect(texto).not.toContain("0,0");
    expect(container.querySelectorAll("[style]")).toHaveLength(0);
  });

  it("enlaza a la ficha las EPS del catálogo (RF-18)", () => {
    const { container } = render(createElement(GraficoRanking, { ranking: panoramaCompleto.data.ranking, semestreBase: "2025-S1" }));
    expect(container.querySelectorAll("a")).toHaveLength(6);
    expect(container.querySelector('a[href="/eps/savia"]')?.textContent).toBe("3. Savia Salud, ver ficha");
  });

  it("no enlaza un epsId fuera del catálogo (RF-18)", () => {
    const { container } = render(
      createElement(GraficoRanking, {
        ranking: [{ epsId: "otra", nombre: "Otra", posicion: 1, valor: 10, texto: "10,0", variacion: null, elegida: false }],
        semestreBase: "S0",
      }),
    );
    expect(container.querySelectorAll("a")).toHaveLength(0);
    expect(container.textContent).toContain("1. Otra");
  });

  it("muestra los elementos en el orden recibido", () => {
    const { container } = render(createElement(GraficoRanking, { ranking: panoramaCompleto.data.ranking, semestreBase: "2025-S1" }));
    const items = Array.from(container.querySelectorAll("li")).map((li) => li.textContent ?? "");
    const nombres = ["1. Coosalud", "2. Nueva EPS", "3. Savia Salud", "4. Sanitas", "5. Salud Total", "6. Sura"];
    nombres.forEach((nombre, i) => expect(items[i].startsWith(nombre)).toBe(true));
  });
});
