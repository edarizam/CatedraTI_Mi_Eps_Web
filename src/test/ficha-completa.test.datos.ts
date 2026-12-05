import type { RespuestaFicha, MotivoPrincipalDto } from "@/lib/tipos-api";

export const fichaCompleta: RespuestaFicha = {
  data: {
    epsId: "savia", nombre: "Savia Salud",
    resumen: "Prueba: resumen de la ficha de Savia Salud en 2026-S1.",
    semestre: "2026-S1", semestreBase: "2025-S1", semestresDisponibles: ["2026-S1", "2025-S2", "2025-S1"],
    indicadores: [{ serieId: "savia", etiqueta: "Savia Salud", valor: 440.9, texto: "440,9", variacion: { porcentaje: 48.1, texto: "+48,1 %", tendencia: "sube" } }],
    serie: { serieId: "savia", etiqueta: "Savia Salud", puntos: [
      { mes: "2026-01", valor: 70.1, texto: "70,1" }, { mes: "2026-02", valor: 68.3, texto: "68,3" },
      { mes: "2026-03", valor: null, texto: "0,0" }, { mes: "2026-04", valor: 75, texto: "75,0" },
      { mes: "2026-05", valor: 74.2, texto: "74,2" }, { mes: "2026-06", valor: 77.7, texto: "77,7" } ] },
    motivos: [
      { codigo: "1", etiqueta: "Negación de servicios o medicamentos", porcentaje: 35.2, texto: "35,2 %" },
      { codigo: "2", etiqueta: "Demora en servicios o entregas", porcentaje: 22.5, texto: "22,5 %" },
      { codigo: "3", etiqueta: "Demora en autorizaciones", porcentaje: 14.1, texto: "14,1 %" } ],
    motivosEspecificos: [
      { codigo: "1.1", etiqueta: "Medicamentos no entregados", porcentaje: 18.4, texto: "18,4 %" },
      { codigo: "2.3", etiqueta: "Citas con especialista", porcentaje: null, texto: "0,0 %" } ],
    riesgo: [
      { nivel: "simple", porcentaje: 70.4, texto: "70,4 %" },
      { nivel: "priorizado", porcentaje: 26.3, texto: "26,3 %" },
      { nivel: "vital", porcentaje: 3.3, texto: "3,3 %" } ],
  },
  meta: { datosHasta: "2026-06", unidad: "reclamos por cada 10.000 afiliados" },
};

export function varianteFicha(cambios: { epsId?: string; nombre?: string; datosHasta?: string; motivosEspecificos?: MotivoPrincipalDto[] }): RespuestaFicha {
  return {
    data: {
      ...fichaCompleta.data,
      epsId: cambios.epsId ?? fichaCompleta.data.epsId,
      nombre: cambios.nombre ?? fichaCompleta.data.nombre,
      motivosEspecificos: cambios.motivosEspecificos ?? fichaCompleta.data.motivosEspecificos,
    },
    meta: { ...fichaCompleta.meta, datosHasta: cambios.datosHasta ?? fichaCompleta.meta.datosHasta },
  };
}
