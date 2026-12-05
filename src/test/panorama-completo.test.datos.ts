import type { RespuestaPanorama } from "@/lib/tipos-api";

export const panoramaCompleto: RespuestaPanorama = {
  data: {
    alcance: { tipo: "medellin", eps: [] },
    titulo: "Todo Medellín",
    resumen: "Prueba: resumen del panorama de 2026-S1.",
    semestre: "2026-S1",
    semestreBase: "2025-S1",
    semestresDisponibles: ["2026-S1", "2025-S2", "2025-S1"],
    indicadores: [
      { serieId: "medellin", etiqueta: "Medellín", valor: 319.4, texto: "319,4", variacion: { porcentaje: 8.4, texto: "+8,4 %", tendencia: "sube" } },
    ],
    ranking: [
      { epsId: "coosalud", nombre: "Coosalud", posicion: 1, tasa: 519.3, texto: "519,3", variacion: { porcentaje: 4.8, texto: "+4,8 %", tendencia: "estable" }, elegida: false },
      { epsId: "nueva-eps", nombre: "Nueva EPS", posicion: 2, tasa: 488.5, texto: "488,5", variacion: { porcentaje: -28.9, texto: "-28,9 %", tendencia: "baja" }, elegida: false },
      { epsId: "savia", nombre: "Savia Salud", posicion: 3, tasa: 440.9, texto: "440,9", variacion: { porcentaje: 48.1, texto: "+48,1 %", tendencia: "sube" }, elegida: false },
      { epsId: "sanitas", nombre: "Sanitas", posicion: 4, tasa: 404.5, texto: "404,5", variacion: { porcentaje: 28, texto: "+28,0 %", tendencia: "sube" }, elegida: false },
      { epsId: "salud-total", nombre: "Salud Total", posicion: 5, tasa: 250.1, texto: "250,1", variacion: null, elegida: false },
      { epsId: "sura", nombre: "Sura", posicion: 6, tasa: null, texto: "0,0", variacion: null, elegida: false },
    ],
    series: [
      {
        serieId: "medellin",
        etiqueta: "Medellín",
        puntos: [
          { mes: "2026-01", valor: 52.1, texto: "52,1" },
          { mes: "2026-02", valor: 50.3, texto: "50,3" },
          { mes: "2026-03", valor: null, texto: "0,0" },
          { mes: "2026-04", valor: 55, texto: "55,0" },
          { mes: "2026-05", valor: 54.2, texto: "54,2" },
          { mes: "2026-06", valor: 57.7, texto: "57,7" },
        ],
      },
    ],
    motivos: [
      {
        serieId: "medellin",
        etiqueta: "Medellín",
        motivos: [
          { codigo: "1", etiqueta: "Negación de servicios o medicamentos", porcentaje: 31.2, texto: "31,2 %" },
          { codigo: "2", etiqueta: "Demora en servicios o entregas", porcentaje: 24.5, texto: "24,5 %" },
          { codigo: "3", etiqueta: "Demora en autorizaciones", porcentaje: 15.1, texto: "15,1 %" },
          { codigo: "5", etiqueta: "Trámites administrativos", porcentaje: 9.8, texto: "9,8 %" },
          { codigo: "7", etiqueta: "Trato del personal de salud", porcentaje: null, texto: "0,0 %" },
        ],
      },
    ],
    riesgo: [
      {
        serieId: "medellin",
        etiqueta: "Medellín",
        niveles: [
          { nivel: "simple", porcentaje: 71.4, texto: "71,4 %" },
          { nivel: "priorizado", porcentaje: 25.3, texto: "25,3 %" },
          { nivel: "vital", porcentaje: 3.3, texto: "3,3 %" },
        ],
      },
    ],
  },
  meta: { datosHasta: "2026-06", unidad: "reclamos por cada 10.000 afiliados" },
};

export function variantePanorama(cambios: { semestre: string; datosHasta?: string; semestresDisponibles?: string[] }): RespuestaPanorama {
  return {
    data: {
      ...panoramaCompleto.data,
      semestre: cambios.semestre,
      resumen: `Prueba: resumen del panorama de ${cambios.semestre}.`,
      semestresDisponibles: cambios.semestresDisponibles ?? panoramaCompleto.data.semestresDisponibles,
    },
    meta: { ...panoramaCompleto.meta, datosHasta: cambios.datosHasta ?? panoramaCompleto.meta.datosHasta },
  };
}

export function panoramaComparacion(cambios: { eps: string[]; titulo: string; semestre?: string }): RespuestaPanorama {
  const semestre = cambios.semestre ?? panoramaCompleto.data.semestre;
  return {
    data: {
      ...panoramaCompleto.data,
      alcance: { tipo: "comparacion", eps: cambios.eps },
      titulo: cambios.titulo,
      resumen: `Prueba: comparación en ${semestre}.`,
      semestre,
    },
    meta: panoramaCompleto.meta,
  };
}
