import { esObjeto } from "@/lib/cache-medellin";
import type { MetadatosResponse } from "@/lib/tipos-api";

export interface SeccionFija {
  readonly titulo: string;
  readonly parrafos: readonly string[];
}

// TEXTO PROVISIONAL (spec 007, S-1): reemplazar por el texto de Andrés. Sin cifras.
export const SECCIONES_FIJAS: readonly SeccionFija[] = [
  {
    titulo: "Quiénes somos",
    parrafos: ["Somos un equipo de la Cátedra Industria TI de la Universidad Nacional de Colombia, Sede Medellín."],
  },
  {
    titulo: "Objetivo",
    parrafos: [
      "Ayudar a las personas afiliadas en Medellín a entender cómo se reparten los reclamos contra las EPS, comparar entre ellas y saber cómo reclamar.",
    ],
  },
  {
    titulo: "Método",
    parrafos: [
      "Usamos datos abiertos de reclamos y de afiliados. Todas las cifras se calculan en nuestro servidor a partir de esos datos y la interfaz solo las muestra.",
      "El chat responde con esas mismas cifras; la inteligencia artificial solo redacta la respuesta.",
    ],
  },
  {
    titulo: "Límites",
    parrafos: [
      "Solo mostramos datos agregados de Medellín. Los conteos muy pequeños no se publican para proteger la privacidad.",
      "Esta herramienta es informativa: no reemplaza la asesoría de la Superintendencia Nacional de Salud ni de tu EPS.",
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

export function esMetadatosValido(valor: unknown): valor is MetadatosResponse {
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
