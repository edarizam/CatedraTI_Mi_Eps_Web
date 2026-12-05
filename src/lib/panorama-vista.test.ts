import { describe, expect, it } from "vitest";
import {
  CLASE_BOTON_DESHABILITABLE,
  esComparacion,
  etiquetaSemestre,
  notaRanking,
  TITULOS_BLOQUE,
  lineaFuente,
  listaSegura,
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
import { panoramaCompleto, panoramaComparacion } from "@/test/panorama-completo.test.datos";

describe("panorama-vista", () => {
  it("textoCifra pone el texto fijo solo para null", () => {
    expect(textoCifra(null, "0,0")).toBe("menos de 5 reclamos");
    expect(textoCifra(12.5, "12,5")).toBe("12,5");
    expect(textoCifra(0, "0,0")).toBe("0,0");
  });
  it("arma la misma línea de fuente para cualquier copia (RF-48)", () => {
    expect(lineaFuente(panoramaCompleto)).toBe("Fuente: Supersalud y ADRES · Semestre 2026-S1");
    expect(lineaFuente(respaldoMedellin)).toBe("Fuente: Supersalud y ADRES · Semestre 2026-S1");
  });
  it("listaSegura devuelve lista vacía si no es lista", () => {
    expect(listaSegura(undefined)).toEqual([]);
    expect(listaSegura(null)).toEqual([]);
    expect(listaSegura([1])).toEqual([1]);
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
  it("flechas nuevas de tendencia", () => {
    expect(TENDENCIAS.sube.flecha).toBe("▲");
    expect(TENDENCIAS.baja.flecha).toBe("▼");
    expect(TENDENCIAS.estable.flecha).toBe("●");
    expect(TENDENCIAS.sube.lector).toBe("sube");
  });
  it("etiquetaSemestre", () => {
    expect(etiquetaSemestre(panoramaCompleto.data.semestresDisponibles, "2025-S1")).toBe("Primer semestre de 2025");
    expect(etiquetaSemestre(panoramaCompleto.data.semestresDisponibles, "2024-S2")).toBe("2024-S2");
    expect(etiquetaSemestre(null, "2026-S1")).toBe("2026-S1");
  });
  it("notaRanking", () => {
    expect(notaRanking(panoramaCompleto)).toBe("Toca una EPS para ver su ficha. Variación frente al semestre base: Primer semestre de 2025.");
    expect(notaRanking({ ...panoramaCompleto, data: { ...panoramaCompleto.data, semestreBase: null } })).toBe("Toca una EPS para ver su ficha. Sin dato para comparar.");
  });
  it("esComparacion", () => {
    expect(esComparacion(panoramaCompleto)).toBe(false);
    expect(esComparacion(panoramaComparacion({ eps: ["savia"], titulo: "x" }))).toBe(true);
  });
  it("títulos de bloque", () => {
    expect(TITULOS_BLOQUE).toEqual({ ranking: "¿Qué EPS recibe más reclamos?", tendencia: "Mes a mes", motivos: "¿Por qué reclama la gente?", riesgo: "¿Qué tan urgentes son?" });
  });
});
