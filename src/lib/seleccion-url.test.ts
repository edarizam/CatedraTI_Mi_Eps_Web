import { describe, expect, it } from "vitest";
import type { IdEps } from "@/lib/catalogo-eps";
import { alternarEnSeleccion, escribirBusqueda, leerSeleccion, quitarDeSeleccion } from "@/lib/seleccion-url";

const LIMPIA = (b: string): string => escribirBusqueda(b, leerSeleccion(b));

describe("leerSeleccion", () => {
  it.each(["", "?eps=", "?eps=,,", "?eps=medellin", "?x=1", "?eps=%E0%A4%A"])("%s devuelve lista vacía", (entrada) => {
    expect(leerSeleccion(entrada)).toEqual([]);
  });
  it.each<[string, readonly IdEps[]]>([
    ["?eps=savia,sura", ["savia", "sura"]],
    ["?eps=savia,savia", ["savia"]],
    ["?eps=foo,sura", ["sura"]],
    ["?eps=sura,,savia", ["sura", "savia"]],
    ["?eps=Savia", ["savia"]],
    ["?eps=savia,%20sura", ["savia", "sura"]],
    ["?eps=savia,+sura", ["savia", "sura"]],
    ["?eps=savia%2Csura", ["savia", "sura"]],
    ["?eps=savia&eps=sura", ["savia"]],
    ["?x=1&eps=sura", ["sura"]],
  ])("%s → %j", (entrada, esperado) => {
    expect(leerSeleccion(entrada)).toEqual(esperado);
  });
});

describe("escribirBusqueda", () => {
  it.each<[string, readonly IdEps[], string]>([
    ["", [], ""],
    ["", ["savia", "sura"], "?eps=savia,sura"],
    ["?eps=sura&x=1", ["sura", "savia"], "?eps=sura,savia&x=1"],
    ["?x=1&eps=savia&y=2", [], "?x=1&y=2"],
    ["?eps=savia&eps=sura", ["savia"], "?eps=savia"],
    ["?x=a%20b", ["sura"], "?x=a%20b&eps=sura"],
  ])("(%s, %j) → %s", (busqueda, seleccion, esperado) => {
    expect(escribirBusqueda(busqueda, seleccion)).toBe(esperado);
  });
});

describe("URL limpia", () => {
  it.each<[string, string]>([
    ["?eps=", ""],
    ["?eps=,,", ""],
    ["?eps=savia,savia", "?eps=savia"],
    ["?eps=foo,sura", "?eps=sura"],
    ["?eps=sura,,savia", "?eps=sura,savia"],
    ["?eps=Savia", "?eps=savia"],
    ["?eps=savia,%20sura", "?eps=savia,sura"],
    ["?eps=savia%2Csura", "?eps=savia,sura"],
    ["?eps=savia&eps=sura", "?eps=savia"],
    ["?eps=medellin", ""],
    ["?eps=sura&x=1", "?eps=sura&x=1"],
  ])("%s → %s", (entrada, esperado) => {
    expect(LIMPIA(entrada)).toBe(esperado);
  });
});

describe("alternarEnSeleccion y quitarDeSeleccion", () => {
  it("agrega al final y quita si ya está", () => {
    expect(alternarEnSeleccion(["savia"], "sura")).toEqual(["savia", "sura"]);
    expect(alternarEnSeleccion(["savia", "sura"], "savia")).toEqual(["sura"]);
  });
  it("quitarDeSeleccion conserva el orden de los demás", () => {
    expect(quitarDeSeleccion(["sura", "savia", "sanitas"], "savia")).toEqual(["sura", "sanitas"]);
  });
  it("admite las seis EPS (RF-6)", () => {
    const cinco: readonly IdEps[] = ["coosalud", "nueva-eps", "savia", "sanitas", "salud-total"];
    expect(alternarEnSeleccion(cinco, "sura")).toHaveLength(6);
  });
});
