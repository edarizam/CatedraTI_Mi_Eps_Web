import type { OpcionSemestreDto, RespuestaPanorama } from "@/lib/tipos-api";

const ETIQUETAS_SEMESTRE: Readonly<Record<string, string>> = {
  "2026-S2": "Segundo semestre de 2026",
  "2026-S1": "Primer semestre de 2026",
  "2025-S2": "Segundo semestre de 2025",
  "2025-S1": "Primer semestre de 2025",
};

export function opcionSemestre(codigo: string): OpcionSemestreDto {
  return { codigo, etiqueta: ETIQUETAS_SEMESTRE[codigo] ?? codigo };
}

export const panoramaCompleto: RespuestaPanorama = {
  data: {
    alcance: { tipo: "medellin", eps: [] },
    titulo: "Todo Medellín",
    resumen: "Prueba: resumen del panorama de 2026-S1.",
    semestre: "2026-S1",
    semestreBase: "2025-S1",
    semestresDisponibles: [opcionSemestre("2026-S1"), opcionSemestre("2025-S2"), opcionSemestre("2025-S1")],
    indicadores: [
      { serieId: "medellin", etiqueta: "Medellín", valor: 319.4, texto: "319,4", reclamos: 92396, reclamosTexto: "92.396", afiliados: 2892394, afiliadosTexto: "2.892.394", variacion: { porcentaje: 8.4, texto: "+8,4 %", tendencia: "sube" } },
    ],
    ranking: [
      { epsId: "coosalud", nombre: "Coosalud", posicion: 1, valor: 519.3, texto: "519,3", variacion: { porcentaje: 4.8, texto: "+4,8 %", tendencia: "estable" }, elegida: false },
      { epsId: "nueva-eps", nombre: "Nueva EPS", posicion: 2, valor: 488.5, texto: "488,5", variacion: { porcentaje: -28.9, texto: "-28,9 %", tendencia: "baja" }, elegida: false },
      { epsId: "savia", nombre: "Savia Salud", posicion: 3, valor: 440.9, texto: "440,9", variacion: { porcentaje: 48.1, texto: "+48,1 %", tendencia: "sube" }, elegida: false },
      { epsId: "sanitas", nombre: "Sanitas", posicion: 4, valor: 404.5, texto: "404,5", variacion: { porcentaje: 28, texto: "+28,0 %", tendencia: "sube" }, elegida: false },
      { epsId: "salud-total", nombre: "Salud Total", posicion: 5, valor: 250.1, texto: "250,1", variacion: null, elegida: false },
      { epsId: "sura", nombre: "Sura", posicion: 6, valor: null, texto: "0,0", variacion: null, elegida: false },
    ],
    series: [
      {
        serieId: "medellin",
        etiqueta: "Medellín",
        puntos: [
          { periodo: "2026-01", etiqueta: "ene 2026", semestre: "2026-S1", valor: 52.1, texto: "52,1" },
          { periodo: "2026-02", etiqueta: "feb 2026", semestre: "2026-S1", valor: 50.3, texto: "50,3" },
          { periodo: "2026-03", etiqueta: "mar 2026", semestre: "2026-S1", valor: null, texto: "0,0" },
          { periodo: "2026-04", etiqueta: "abr 2026", semestre: "2026-S1", valor: 55, texto: "55,0" },
          { periodo: "2026-05", etiqueta: "may 2026", semestre: "2026-S1", valor: 54.2, texto: "54,2" },
          { periodo: "2026-06", etiqueta: "jun 2026", semestre: "2026-S1", valor: 57.7, texto: "57,7" },
        ],
      },
    ],
    motivos: [
      {
        serieId: "medellin",
        etiqueta: "Medellín",
        principales: [
          { codigo: "1", etiqueta: "Negación de servicios o medicamentos", reclamos: 2883, reclamosTexto: "2.883", porcentaje: 31.2, porcentajeTexto: "31,2 %" },
          { codigo: "2", etiqueta: "Demora en servicios o entregas", reclamos: 2264, reclamosTexto: "2.264", porcentaje: 24.5, porcentajeTexto: "24,5 %" },
          { codigo: "3", etiqueta: "Demora en autorizaciones", reclamos: 1395, reclamosTexto: "1.395", porcentaje: 15.1, porcentajeTexto: "15,1 %" },
          { codigo: "5", etiqueta: "Trámites administrativos", reclamos: 906, reclamosTexto: "906", porcentaje: 9.8, porcentajeTexto: "9,8 %" },
          { codigo: "7", etiqueta: "Trato del personal de salud", reclamos: 0, reclamosTexto: "0", porcentaje: null, porcentajeTexto: "0,0 %" },
        ],
        nota: null,
      },
    ],
    riesgo: [
      {
        serieId: "medellin",
        etiqueta: "Medellín",
        clasificaciones: [
          { clasificacion: "simple", etiqueta: "Simple", reclamos: 6597, reclamosTexto: "6.597", porcentaje: 71.4, porcentajeTexto: "71,4 %" },
          { clasificacion: "priorizado", etiqueta: "Priorizado", reclamos: 2338, reclamosTexto: "2.338", porcentaje: 25.3, porcentajeTexto: "25,3 %" },
          { clasificacion: "vital", etiqueta: "Vital", reclamos: 305, reclamosTexto: "305", porcentaje: 3.3, porcentajeTexto: "3,3 %" },
        ],
        nota: null,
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
      semestresDisponibles: cambios.semestresDisponibles?.map((codigo) => opcionSemestre(codigo)) ?? panoramaCompleto.data.semestresDisponibles,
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
