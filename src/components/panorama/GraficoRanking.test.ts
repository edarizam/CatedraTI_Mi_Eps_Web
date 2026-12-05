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
    const { container } = render(createElement(GraficoRanking, { ranking: ranking(), comparando: false }));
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
    const { container } = render(createElement(GraficoRanking, { ranking: ranking(), comparando: false }));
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
        comparando: false,
      }),
    );
    const texto = container.textContent ?? "";
    expect(texto).toContain("menos de 5 reclamos");
    expect(texto).not.toContain("0,0");
    expect(container.querySelectorAll("[style]")).toHaveLength(0);
  });

  it("enlaza a la ficha las EPS del catálogo (RF-18)", () => {
    const { container } = render(createElement(GraficoRanking, { ranking: panoramaCompleto.data.ranking, comparando: false }));
    expect(container.querySelectorAll("a")).toHaveLength(6);
    const enlace = container.querySelector('a[href="/eps/savia"]');
    expect(enlace?.getAttribute("aria-label")).toBe("3. Savia Salud, ver ficha");
    expect(enlace?.textContent).toBe("Savia Salud");
  });

  it("no enlaza un epsId fuera del catálogo (RF-18)", () => {
    const { container } = render(
      createElement(GraficoRanking, {
        ranking: [{ epsId: "otra", nombre: "Otra", posicion: 1, valor: 10, texto: "10,0", variacion: null, elegida: false }],
        comparando: false,
      }),
    );
    expect(container.querySelectorAll("a")).toHaveLength(0);
    expect(container.textContent).toContain("Otra");
  });

  it("muestra los elementos en el orden recibido", () => {
    const { container } = render(createElement(GraficoRanking, { ranking: panoramaCompleto.data.ranking, comparando: false }));
    const items = Array.from(container.querySelectorAll("li")).map((li) => li.textContent ?? "");
    const nombres = ["1Coosalud", "2Nueva EPS", "3Savia Salud", "4Sanitas", "5Salud Total", "6Sura"];
    nombres.forEach((nombre, i) => expect(items[i].startsWith(nombre)).toBe(true));
  });

  it("atenúa las no elegidas en comparación (RF-27)", () => {
    const rank = panoramaCompleto.data.ranking.map((r) => ({ ...r, elegida: r.epsId === "savia" }));
    const a = render(createElement(GraficoRanking, { ranking: rank, comparando: true }));
    expect(a.container.querySelectorAll(".opacity-30")).toHaveLength(4);
    cleanup();
    const b = render(createElement(GraficoRanking, { ranking: rank, comparando: false }));
    expect(b.container.querySelectorAll(".opacity-30")).toHaveLength(0);
  });

  it("muestra el chip de variación por fila (RF-25)", () => {
    const { container } = render(createElement(GraficoRanking, { ranking: panoramaCompleto.data.ranking, comparando: false }));
    const filas = Array.from(container.querySelectorAll("li"));
    const nueva = filas.find((li) => (li.textContent ?? "").includes("Nueva EPS"));
    const total = filas.find((li) => (li.textContent ?? "").includes("Salud Total"));
    expect(nueva?.textContent).toContain("▼");
    expect(nueva?.textContent).toContain("-28,9 %");
    expect(total?.textContent).toContain("Sin dato");
  });
});
