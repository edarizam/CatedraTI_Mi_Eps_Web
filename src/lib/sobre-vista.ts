import { esObjeto } from "@/lib/cache-medellin";
import type { RespuestaMetadatos } from "@/lib/tipos-api";

export interface SeccionFija {
  readonly titulo: string;
  readonly parrafos: readonly string[];
  readonly items?: readonly string[];
}

// Texto de Andrés (cambio a la spec 007, 2026-12-04). Copy fijo de la interfaz.
export const INTRO_SOBRE =
  "Mi EPS en cifras muestra cómo les va a las EPS en reclamos de salud en Medellín. Es un proyecto de la Cátedra Industria TI de la Universidad Nacional de Colombia, Sede Medellín, hecho por Juan José González Morales, Gerson Bedoya Hinestroza, María Camila Agudelo Espinosa, José Miguel Pulgarín Agudelo y Edinson Andrés Ariza Mendoza.";

// Van antes de "De dónde salen los datos".
export const SECCIONES_ANTES: readonly SeccionFija[] = [
  {
    titulo: "La pregunta",
    parrafos: [
      "¿Qué EPS acumulan más reclamos por cada 10.000 afiliados en Medellín, y mejoraron o empeoraron entre el primer semestre de 2025 y el de 2026?",
    ],
  },
  {
    titulo: "Qué encuentras",
    parrafos: [],
    items: [
      "El panorama de la ciudad y la comparación entre EPS.",
      "La ficha de cada EPS: tendencia mensual, motivos más frecuentes y nivel de riesgo.",
      "Un chat para preguntarle a los datos y orientarte sobre cómo reclamar.",
    ],
  },
];

export const TITULO_FUENTES = "De dónde salen los datos";

// Texto fijo que va debajo de la lista de fuentes (la lista viene de /metadatos).
export const PARRAFO_ALCANCE =
  "Incluimos los reclamos de residentes de Medellín a las seis EPS con 1.000 afiliados o más: EPS Sura, Savia Salud, Salud Total, Nueva EPS, Sanitas y Coosalud. Periodo: enero de 2025 a junio de 2026.";

// Van después de "De dónde salen los datos".
export const SECCIONES_DESPUES: readonly SeccionFija[] = [
  {
    titulo: "Cómo leer las cifras",
    parrafos: [],
    items: [
      "Comparamos por cada 10.000 afiliados para que EPS de distinto tamaño se puedan mirar juntas.",
      "Los afiliados son una foto reciente y se usan para todos los semestres. Si una EPS ganó o perdió afiliados, el cambio de su tasa se distorsiona.",
      "Los afiliados superan la población que proyecta el DANE para 2026: las tasas sirven para comparar EPS, no como porcentaje de la población.",
      "Más reclamos puede reflejar peor servicio o más uso del canal de Supersalud.",
    ],
  },
  {
    titulo: "Privacidad",
    parrafos: [
      "Solo publicamos totales, nunca datos de personas. No se muestran conteos de 1 a 4. Los mensajes del chat no los guardamos. Cuando el chat responde con inteligencia artificial, tus preguntas se procesan con Gemini, de Google: no escribas datos personales ni de salud que te identifiquen.",
    ],
  },
  {
    titulo: "Importante",
    parrafos: [
      "Esta app orienta; no es asesoría legal ni médica. Si hay riesgo para la vida o la integridad, acude primero a urgencias.",
    ],
  },
];

export interface Repositorio {
  readonly nombre: string;
  readonly url: string;
}

export const REPOSITORIOS: readonly Repositorio[] = [
  { nombre: "Repositorio del front (CatedraTI_Mi_Eps_Web)", url: "https://github.com/edarizam/CatedraTI_Mi_Eps_Web" },
  { nombre: "Repositorio del back (CatedraTI_Mi_Eps_Api)", url: "https://github.com/edarizam/CatedraTI_Mi_Eps_Api" },
];

export const TEXTO_CARGANDO_FUENTES = "Cargando las fuentes…";
export const TEXTO_ESPERA_FUENTES = "Las fuentes aparecerán cuando conectemos con los datos.";
export const TEXTO_ERROR_FUENTES = "No pudimos cargar las fuentes.";
export const TEXTO_SIN_FUENTES = "Aún no hay fuentes para mostrar.";

function esFuenteValida(valor: unknown): boolean {
  return esObjeto(valor) && typeof valor.nombre === "string" && typeof valor.url === "string" && typeof valor.licencia === "string";
}

export function esMetadatosValido(valor: unknown): valor is RespuestaMetadatos {
  if (!esObjeto(valor) || !esObjeto(valor.data)) return false;
  const d = valor.data;
  return (
    typeof d.territorio === "string" &&
    typeof d.mesDesde === "string" &&
    typeof d.mesHasta === "string" &&
    Array.isArray(d.fuentes) &&
    d.fuentes.every(esFuenteValida)
  );
}
