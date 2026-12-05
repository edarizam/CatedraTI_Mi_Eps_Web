import type { ErrorApi } from "@/lib/api-client";
import { esObjeto } from "@/lib/cache-medellin";
import { esIdEps, type IdEps } from "@/lib/catalogo-eps";
import { listaSegura } from "@/lib/panorama-vista";
import { escribirBusqueda, leerSeleccion } from "@/lib/seleccion-url";
import type { ChatResponse, MensajeChat } from "@/lib/tipos-api";

export const LIMITE_MENSAJES = 12;
export const LIMITE_CARACTERES = 1000;
export const ID_BOTON_CHAT = "boton-chat";

export const TITULO_CHAT = "Pregúntale a los datos";
export const ETIQUETA_BOTON_CHAT = "Pregúntale a los datos";
export const ETIQUETA_CERRAR_CHAT = "Cerrar el chat";
export const TEXTO_MI_RECLAMO = "Mi reclamo";
export const TEXTO_AVISO_INICIO = "¿Tienes un problema con tu EPS?";
export const TEXTO_BOTON_AVISO = "Te orientamos";
export const PREGUNTA_MI_RECLAMO = "¿Cómo reclamo a mi EPS?";
export const PREGUNTA_AVISO = "¿Cómo reclamo a mi EPS?";
export const TEXTO_AVISO_GEMINI = "Tu texto se envía a Google Gemini; no escribas datos personales.";
export const TEXTO_BIENVENIDA = "Respondo preguntas sobre los reclamos a las EPS en Medellín y te oriento para reclamar. Prueba con una de estas:";
export const PREGUNTAS_SUGERIDAS: readonly string[] = [
  "¿Qué EPS tiene más reclamos en Medellín?",
  "¿Qué EPS tiene más reclamos por medicamentos?",
  "¿Qué hago si me niegan un medicamento?",
];
export const ETIQUETA_CAJA = "Escribe tu pregunta";
export const TEXTO_AYUDA_LIMITE = "Máximo 1.000 caracteres.";
export const TEXTO_ENVIAR = "Enviar";
export const TEXTO_ESPERA_CHAT = "Podrás preguntar cuando conectemos con los datos.";
export const TEXTO_PENSANDO = "Buscando la respuesta…";
export const TEXTO_RESPALDO = "Respuesta automática de respaldo, sin IA.";
export const TEXTO_REINTENTAR = "Reintentar";
export const NOMBRE_REGISTRO = "Conversación";
export const NOMBRE_SUGERENCIAS = "Preguntas sugeridas";
export const PREFIJO_PERSONA = "Tú:";
export const PREFIJO_ASISTENTE = "Respuesta:";

export type TipoErrorChat = "limite" | "tiempo" | "red" | "general";
export const TEXTOS_ERROR_CHAT: Readonly<Record<TipoErrorChat, string>> = {
  limite: "Has hecho muchas preguntas seguidas. Espera un minuto y vuelve a intentarlo.",
  tiempo: "La respuesta tardó demasiado. Vuelve a intentarlo.",
  red: "No pudimos comunicarnos con el servidor. Revisa tu conexión y vuelve a intentarlo.",
  general: "No pudimos responder tu pregunta. Vuelve a intentarlo.",
};

export const ETIQUETAS_HERRAMIENTA: Readonly<Record<string, string>> = {
  panorama_medellin: "Panorama de Medellín",
  comparar_eps: "Comparación de EPS",
  ficha_eps: "Ficha de la EPS",
  ranking: "Ranking de EPS",
  motivos: "Motivos de reclamo",
  guia_reclamo: "Guía de reclamo",
};

export interface AccionVista { readonly ruta: string; readonly texto: string; }
export interface MensajeUsuarioVista { readonly id: number; readonly rol: "usuario"; readonly texto: string; }
export interface MensajeAsistenteVista {
  readonly id: number;
  readonly rol: "asistente";
  readonly texto: string;
  readonly fuentes: string | null;
  readonly sugerencias: readonly string[];
  readonly accion: AccionVista | null;
  readonly respaldo: boolean;
}
export type MensajeVista = MensajeUsuarioVista | MensajeAsistenteVista;

export interface InstantaneaChat {
  readonly abierta: boolean;
  readonly mensajes: readonly MensajeVista[];
  readonly enCurso: boolean;
  readonly error: TipoErrorChat | null;
  readonly borrador: string;
}

const SIN_SUGERENCIAS: readonly string[] = [];

// RF-17, RF-18; D-1. Los últimos LIMITE_MENSAJES, cada texto recortado a LIMITE_CARACTERES.
export function mensajesParaEnviar(historial: readonly MensajeChat[]): MensajeChat[] {
  const inicio = historial.length > LIMITE_MENSAJES ? historial.length - LIMITE_MENSAJES : 0;
  const resultado: MensajeChat[] = [];
  for (let i = inicio; i < historial.length; i += 1) {
    const m = historial[i];
    const texto = m.texto.length > LIMITE_CARACTERES ? m.texto.substring(0, LIMITE_CARACTERES) : m.texto;
    resultado.push({ rol: m.rol, texto });
  }
  return resultado;
}

// RF-19; D-3.
export function epsDelContexto(ruta: string, busqueda: string): readonly IdEps[] {
  if (ruta === "/") return leerSeleccion(busqueda);
  const prefijo = "/eps/";
  if (ruta.startsWith(prefijo)) {
    const id = ruta.substring(prefijo.length);
    if (esIdEps(id)) return [id];
  }
  return [];
}

// RF-26, RF-27.
export function rutaAccion(accion: unknown): string | null {
  if (!esObjeto(accion) || typeof accion.texto !== "string" || accion.texto.trim() === "" || !Array.isArray(accion.eps)) return null;
  const ids: IdEps[] = [];
  const lista: readonly unknown[] = accion.eps;
  for (const x of lista) {
    if (typeof x === "string" && esIdEps(x) && !ids.includes(x)) ids.push(x);
  }
  if (ids.length === 0) return null;
  if (accion.tipo === "ver-ficha") return `/eps/${ids[0]}`;
  if (accion.tipo === "comparar") return `/${escribirBusqueda("", ids)}`;
  return null;
}

// RF-24; D-4.
export function textoFuentes(fuentes: readonly unknown[]): string | null {
  const partes: string[] = [];
  for (const f of fuentes) {
    if (!esObjeto(f) || typeof f.herramienta !== "string" || typeof f.semestre !== "string") continue;
    const etiqueta = Object.hasOwn(ETIQUETAS_HERRAMIENTA, f.herramienta) ? ETIQUETAS_HERRAMIENTA[f.herramienta] : f.herramienta;
    partes.push(f.semestre === "" ? etiqueta : `${etiqueta} (${f.semestre})`);
  }
  return partes.length === 0 ? null : `Fuentes: ${partes.join(" · ")}`;
}

// RF-31 a RF-35; D-5.
export function clasificarError(error: ErrorApi): TipoErrorChat | null {
  if (error.tipo === "cancelada") return null;
  if (error.tipo === "tiempo-agotado") return "tiempo";
  if (error.tipo === "sin-red") return "red";
  if (error.tipo === "problema") return error.estadoHttp === 429 ? "limite" : "general";
  return "general";
}

export function esRespuestaChatValida(valor: unknown): valor is ChatResponse {
  return esObjeto(valor) && esObjeto(valor.data) && typeof valor.data.respuesta === "string";
}

// RF-23 a RF-26, RF-29.
export function aMensajeAsistente(respuesta: ChatResponse, id: number): MensajeAsistenteVista {
  const d = respuesta.data;
  const sugerencias: string[] = [];
  for (const s of listaSegura(d.sugerencias)) {
    if (typeof s === "string" && s.trim() !== "") sugerencias.push(s);
  }
  const ruta = rutaAccion(d.accion);
  return {
    id,
    rol: "asistente",
    texto: d.respuesta,
    fuentes: textoFuentes(listaSegura(d.fuentes)),
    sugerencias,
    accion: ruta !== null && d.accion !== null ? { ruta, texto: d.accion.texto } : null,
    respaldo: d.generadoPor === "respaldo",
  };
}

// RF-12, RF-30.
export function sugerenciasVigentes(estado: Pick<InstantaneaChat, "mensajes" | "enCurso" | "error">): readonly string[] {
  if (estado.mensajes.length === 0) return PREGUNTAS_SUGERIDAS;
  if (estado.enCurso || estado.error !== null) return SIN_SUGERENCIAS;
  const ultimo = estado.mensajes[estado.mensajes.length - 1];
  return ultimo.rol === "asistente" ? ultimo.sugerencias : SIN_SUGERENCIAS;
}
