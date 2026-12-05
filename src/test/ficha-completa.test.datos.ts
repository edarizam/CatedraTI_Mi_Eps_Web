import type { MotivoPrincipalDto, RespuestaFicha } from "@/lib/tipos-api";
import { opcionSemestre } from "@/test/panorama-completo.test.datos";

export const fichaCompleta: RespuestaFicha = {
  data: {
    epsId: "savia",
    nombre: "Savia Salud",
    resumen: "Prueba: resumen de la ficha de Savia Salud en 2026-S1.",
    semestre: "2026-S1",
    semestreBase: "2025-S1",
    semestresDisponibles: [opcionSemestre("2026-S1"), opcionSemestre("2025-S2"), opcionSemestre("2025-S1")],
    indicador: { serieId: "savia", etiqueta: "Savia Salud", valor: 440.9, texto: "440,9", reclamos: 11997, reclamosTexto: "11.997", afiliados: 272102, afiliadosTexto: "272.102", variacion: { porcentaje: 48.1, texto: "+48,1 %", tendencia: "sube" } },
    serie: {
      serieId: "savia",
      etiqueta: "Savia Salud",
      puntos: [
        { periodo: "2026-01", etiqueta: "ene 2026", semestre: "2026-S1", valor: 70.1, texto: "70,1" },
        { periodo: "2026-02", etiqueta: "feb 2026", semestre: "2026-S1", valor: 68.3, texto: "68,3" },
        { periodo: "2026-03", etiqueta: "mar 2026", semestre: "2026-S1", valor: null, texto: "0,0" },
        { periodo: "2026-04", etiqueta: "abr 2026", semestre: "2026-S1", valor: 75, texto: "75,0" },
        { periodo: "2026-05", etiqueta: "may 2026", semestre: "2026-S1", valor: 74.2, texto: "74,2" },
        { periodo: "2026-06", etiqueta: "jun 2026", semestre: "2026-S1", valor: 77.7, texto: "77,7" },
      ],
    },
    motivos: {
      serieId: "savia",
      etiqueta: "Savia Salud",
      principales: [
        { codigo: "1", etiqueta: "Negación de servicios o medicamentos", reclamos: 4223, reclamosTexto: "4.223", porcentaje: 35.2, porcentajeTexto: "35,2 %" },
        { codigo: "2", etiqueta: "Demora en servicios o entregas", reclamos: 2699, reclamosTexto: "2.699", porcentaje: 22.5, porcentajeTexto: "22,5 %" },
        { codigo: "3", etiqueta: "Demora en autorizaciones", reclamos: 1692, reclamosTexto: "1.692", porcentaje: 14.1, porcentajeTexto: "14,1 %" },
      ],
      nota: null,
    },
    motivosEspecificos: {
      serieId: "savia",
      etiqueta: "Savia Salud",
      principales: [
        { codigo: "1.1", etiqueta: "Medicamentos no entregados", reclamos: 2207, reclamosTexto: "2.207", porcentaje: 18.4, porcentajeTexto: "18,4 %" },
        { codigo: "2.3", etiqueta: "Citas con especialista", reclamos: 0, reclamosTexto: "0", porcentaje: null, porcentajeTexto: "0,0 %" },
      ],
      nota: null,
    },
    riesgo: {
      serieId: "savia",
      etiqueta: "Savia Salud",
      clasificaciones: [
        { clasificacion: "simple", etiqueta: "Simple", reclamos: 8446, reclamosTexto: "8.446", porcentaje: 70.4, porcentajeTexto: "70,4 %" },
        { clasificacion: "priorizado", etiqueta: "Priorizado", reclamos: 3155, reclamosTexto: "3.155", porcentaje: 26.3, porcentajeTexto: "26,3 %" },
        { clasificacion: "vital", etiqueta: "Vital", reclamos: 396, reclamosTexto: "396", porcentaje: 3.3, porcentajeTexto: "3,3 %" },
      ],
      nota: null,
    },
  },
  meta: { datosHasta: "2026-06", unidad: "reclamos por cada 10.000 afiliados" },
};

export function varianteFicha(cambios: { epsId?: string; nombre?: string; datosHasta?: string; motivosEspecificos?: MotivoPrincipalDto[] }): RespuestaFicha {
  return {
    data: {
      ...fichaCompleta.data,
      epsId: cambios.epsId ?? fichaCompleta.data.epsId,
      nombre: cambios.nombre ?? fichaCompleta.data.nombre,
      motivosEspecificos: {
        ...fichaCompleta.data.motivosEspecificos,
        principales: cambios.motivosEspecificos ?? fichaCompleta.data.motivosEspecificos.principales,
      },
    },
    meta: { ...fichaCompleta.meta, datosHasta: cambios.datosHasta ?? fichaCompleta.meta.datosHasta },
  };
}
