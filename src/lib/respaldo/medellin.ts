import type { RespuestaPanorama } from "@/lib/tipos-api";

// Copia de EJEMPLO armada con docs/proyecto/arquitectura.md (spec 002, S-2).
// No son datos reales. Al reemplazarla por una respuesta real de
// GET /panorama/medellin, meta.datosHasta pasa a ser el valor real (RF-22).
export const respaldoMedellin: RespuestaPanorama = {
  data: {
    alcance: { tipo: "medellin", eps: [] },
    titulo: "Todo Medellín",
    resumen: "Datos de ejemplo: el panorama real aparece cuando el servidor de datos responda.",
    semestre: "2026-S1",
    semestreBase: "2025-S1",
    semestresDisponibles: [{ codigo: "2026-S1", etiqueta: "Primer semestre de 2026" }, { codigo: "2025-S1", etiqueta: "Primer semestre de 2025" }],
    indicadores: [
      {
        serieId: "medellin",
        etiqueta: "Medellín",
        valor: 319.4,
        texto: "319,4", reclamos: 92396, reclamosTexto: "92.396", afiliados: 2892394, afiliadosTexto: "2.892.394",
        variacion: { porcentaje: 8.4, texto: "+8,4 %", tendencia: "sube" },
      },
    ],
    ranking: [
      {
        epsId: "savia",
        nombre: "Savia Salud",
        posicion: 1,
        valor: 440.9,
        texto: "440,9",
        variacion: { porcentaje: 48.1, texto: "+48,1 %", tendencia: "sube" },
        elegida: false,
      },
    ],
    series: [],
    motivos: [],
    riesgo: [],
  },
  meta: { datosHasta: "ejemplo", unidad: "reclamos por cada 10.000 afiliados" },
};
