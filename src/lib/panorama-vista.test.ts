import { describe, expect, it } from "vitest";
import {
  CLASE_BOTON_DESHABILITABLE,
  esCopiaEjemplo,
  lineaFuente,
  listaSegura,
  nombreNivel,
  TENDENCIAS,
  TEXTO_AYUDA_CON_SELECCION,
  TEXTO_AYUDA_SIN_SELECCION,
  TEXTO_ERROR_COMPARACION,
  TEXTOS_ANUNCIO,
  TEXTOS_ANUNCIO_COMPARACION,
  TITULO_COMPARACION,
  textoCifra,
} from "@/lib/panorama-vista";
import { respaldoMedellin } from "@/lib/respaldo/medellin";
import { panoramaCompleto } from "@/test/panorama-completo.test.datos";

describe("panorama-vista", () => {
  it("textoCifra pone el texto fijo solo para null", () => {
    expect(textoCifra(null, "0,0")).toBe("menos de 5 reclamos");
    expect(textoCifra(12.5, "12,5")).toBe("12,5");
    expect(textoCifra(0, "0,0")).toBe("0,0");
  });
  it("detecta la copia de ejemplo por su datosHasta", () => {
    expect(esCopiaEjemplo(respaldoMedellin)).toBe(true);
    expect(esCopiaEjemplo(panoramaCompleto)).toBe(false);
  });
  it("arma la línea de fuente según la copia", () => {
    expect(lineaFuente(panoramaCompleto)).toBe("Fuente: Supersalud y ADRES · Semestre 2026-S1");
    expect(lineaFuente(respaldoMedellin)).toBe("Cifras de ejemplo, no son datos reales");
  });
  it("listaSegura devuelve lista vacía si no es lista", () => {
    expect(listaSegura(undefined)).toEqual([]);
    expect(listaSegura(null)).toEqual([]);
    expect(listaSegura([1])).toEqual([1]);
  });
  it("nombreNivel traduce los tres niveles y deja los demás", () => {
    expect(nombreNivel("vital")).toBe("Vital");
    expect(nombreNivel("otro")).toBe("otro");
  });
  it("textos fijos de tendencia y de estado", () => {
    expect(TENDENCIAS.estable.lector).toBe("se mantiene");
    expect(TEXTOS_ANUNCIO["sin-conexion"]).toBe("No pudimos conectar");
  });
  it("textos fijos de la comparación", () => {
    expect(TITULO_COMPARACION).toBe("Comparación de EPS");
    expect(TEXTO_AYUDA_SIN_SELECCION).toBe("Podrás comparar EPS cuando conectemos con los datos.");
    expect(TEXTO_AYUDA_CON_SELECCION).toBe("La comparación aparecerá cuando conectemos con los datos.");
    expect(TEXTO_ERROR_COMPARACION).toBe("No pudimos cargar la comparación.");
    expect(TEXTOS_ANUNCIO_COMPARACION).toEqual({
      cargando: "Cargando comparación",
      lista: "Comparación lista",
      error: "No pudimos cargar la comparación",
    });
    expect(CLASE_BOTON_DESHABILITABLE).toContain("disabled:cursor-not-allowed");
    expect(CLASE_BOTON_DESHABILITABLE).toContain("min-h-11");
  });
});
