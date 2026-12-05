import type { ChatRequest, ChatResponse, RespuestaFicha, RespuestaMetadatos, RespuestaPanorama, ProblemaDto, RespuestaSalud } from "@/lib/tipos-api";

export const LIMITE_GET_MS = 10_000;
export const LIMITE_CHAT_MS = 25_000;

export type ErrorApi =
  | { readonly tipo: "sin-configuracion" | "peticion-invalida" | "cancelada" | "tiempo-agotado" | "sin-red" | "respuesta-invalida" }
  | { readonly tipo: "problema"; readonly estadoHttp: number; readonly problema: ProblemaDto | null };

export type ResultadoApi<T> =
  | { readonly ok: true; readonly datos: T }
  | { readonly ok: false; readonly error: ErrorApi };

interface OpcionesPeticion {
  readonly metodo: "GET" | "POST";
  readonly ruta: string;
  readonly consulta: ReadonlyArray<readonly [string, string]>;
  readonly limiteMs: number;
  readonly cuerpo?: string;
  readonly sinCache?: boolean;
  readonly signal?: AbortSignal;
}

function leerUrlBase(): string | null {
  const valor = process.env.NEXT_PUBLIC_API_URL;
  if (valor === undefined || valor.trim() === "") return null;
  return valor.trim();
}

function construirUrl(base: string, ruta: string, consulta: ReadonlyArray<readonly [string, string]>): string {
  let url = base.replace(/\/+$/, "") + ruta;
  if (consulta.length > 0) url += "?" + consulta.map(([nombre, valor]) => nombre + "=" + valor).join("&");
  return url;
}

function consultaSemestre(semestre?: string): ReadonlyArray<readonly [string, string]> {
  return semestre === undefined ? [] : [["semestre", encodeURIComponent(semestre)]];
}

async function ejecutar(url: string, init: RequestInit): Promise<{ respuesta: Response; texto: string }> {
  const respuesta = await fetch(url, init);
  const texto = await respuesta.text();
  return { respuesta, texto };
}

async function pedir<T>(op: OpcionesPeticion): Promise<ResultadoApi<T>> {
  const base = leerUrlBase();
  if (base === null) return { ok: false, error: { tipo: "sin-configuracion" } };
  if (op.signal?.aborted === true) return { ok: false, error: { tipo: "cancelada" } };
  const url = construirUrl(base, op.ruta, op.consulta);

  const controlador = new AbortController();
  let agotado = false;
  const temporizador = setTimeout(() => {
    agotado = true;
    controlador.abort();
  }, op.limiteMs);
  const alAbortar = () => controlador.abort();
  op.signal?.addEventListener("abort", alAbortar, { once: true });

  const init: RequestInit = { method: op.metodo, signal: controlador.signal };
  if (op.metodo === "POST") {
    init.headers = { "Content-Type": "application/json" };
    init.body = op.cuerpo;
  }
  if (op.sinCache === true) init.cache = "no-store";

  let resultado: { respuesta: Response; texto: string };
  try {
    resultado = await ejecutar(url, init);
  } catch {
    if (op.signal?.aborted) return { ok: false, error: { tipo: "cancelada" } };
    if (agotado) return { ok: false, error: { tipo: "tiempo-agotado" } };
    return { ok: false, error: { tipo: "sin-red" } };
  } finally {
    clearTimeout(temporizador);
    op.signal?.removeEventListener("abort", alAbortar);
  }
  const { respuesta, texto } = resultado;

  if (!respuesta.ok) {
    let problema: ProblemaDto | null = null;
    if ((respuesta.headers.get("content-type") ?? "").includes("application/problem+json")) {
      try {
        problema = JSON.parse(texto);
      } catch {
        problema = null;
      }
    }
    return { ok: false, error: { tipo: "problema", estadoHttp: respuesta.status, problema } };
  }

  let datos: T;
  try {
    datos = JSON.parse(texto);
  } catch {
    return { ok: false, error: { tipo: "respuesta-invalida" } };
  }
  return { ok: true, datos };
}

export function tieneUrlBase(): boolean {
  return leerUrlBase() !== null;
}

export async function obtenerSalud(signal?: AbortSignal): Promise<ResultadoApi<RespuestaSalud>> {
  return pedir<RespuestaSalud>({ metodo: "GET", ruta: "/salud", consulta: [], limiteMs: LIMITE_GET_MS, signal });
}

export async function obtenerPanoramaMedellin(semestre?: string, signal?: AbortSignal): Promise<ResultadoApi<RespuestaPanorama>> {
  return pedir<RespuestaPanorama>({ metodo: "GET", ruta: "/panorama/medellin", consulta: consultaSemestre(semestre), limiteMs: LIMITE_GET_MS, signal });
}

export async function obtenerPanoramaMedellinSinCache(signal?: AbortSignal): Promise<ResultadoApi<RespuestaPanorama>> {
  return pedir<RespuestaPanorama>({ metodo: "GET", ruta: "/panorama/medellin", consulta: [], limiteMs: LIMITE_GET_MS, sinCache: true, signal });
}

export async function compararEps(eps: readonly string[], semestre?: string, signal?: AbortSignal): Promise<ResultadoApi<RespuestaPanorama>> {
  if (!tieneUrlBase()) return { ok: false, error: { tipo: "sin-configuracion" } };
  if (eps.length === 0) return { ok: false, error: { tipo: "peticion-invalida" } };
  const consulta: ReadonlyArray<readonly [string, string]> = [["eps", eps.map((id) => encodeURIComponent(id)).join(",")], ...consultaSemestre(semestre)];
  return pedir<RespuestaPanorama>({ metodo: "GET", ruta: "/panorama/comparacion", consulta, limiteMs: LIMITE_GET_MS, signal });
}

export async function obtenerFicha(epsId: string, semestre?: string, signal?: AbortSignal): Promise<ResultadoApi<RespuestaFicha>> {
  return pedir<RespuestaFicha>({ metodo: "GET", ruta: "/eps/" + encodeURIComponent(epsId), consulta: consultaSemestre(semestre), limiteMs: LIMITE_GET_MS, signal });
}

export async function obtenerMetadatos(signal?: AbortSignal): Promise<ResultadoApi<RespuestaMetadatos>> {
  return pedir<RespuestaMetadatos>({ metodo: "GET", ruta: "/metadatos", consulta: [], limiteMs: LIMITE_GET_MS, signal });
}

export async function enviarChat(cuerpo: ChatRequest, signal?: AbortSignal): Promise<ResultadoApi<ChatResponse>> {
  return pedir<ChatResponse>({ metodo: "POST", ruta: "/chat", consulta: [], limiteMs: LIMITE_CHAT_MS, cuerpo: JSON.stringify(cuerpo), signal });
}
