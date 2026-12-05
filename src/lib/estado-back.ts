import { obtenerPanoramaMedellinSinCache, obtenerSalud, tieneUrlBase } from "@/lib/api-client";
import { esCopiaValida, esObjeto, guardarCopiaMedellin, leerCopiaMedellin } from "@/lib/cache-medellin";
import { respaldoMedellin } from "@/lib/respaldo/medellin";
import type { RespuestaPanorama } from "@/lib/tipos-api";

export type EstadoBack = "conectando" | "listo" | "sin-conexion";

export interface InstantaneaBack {
  readonly estado: EstadoBack;
  readonly contador: number;
  readonly copiaMedellin: RespuestaPanorama;
}

export const VENTANA_MS = 90_000;
export const PAUSA_MS = 2_000;
export const TICK_MS = 1_000;
export const CONTADOR_MAXIMO = 90;

let instantanea: InstantaneaBack | null = null;
let instantaneaServidor: InstantaneaBack | null = null;
const oyentes = new Set<() => void>();
let iniciada = false;
let idVentana = 0;
let inicioVentana = 0;
let intervalo: ReturnType<typeof setInterval> | null = null;
let temporizadorVentana: ReturnType<typeof setTimeout> | null = null;
let temporizadorPausa: ReturnType<typeof setTimeout> | null = null;
let controladorIntento: AbortController | null = null;

function crearInicial(): InstantaneaBack {
  return Object.freeze({
    estado: tieneUrlBase() ? "conectando" : "sin-conexion",
    contador: 0,
    copiaMedellin: respaldoMedellin,
  });
}

export function obtenerInstantaneaServidor(): InstantaneaBack {
  if (instantaneaServidor === null) instantaneaServidor = crearInicial();
  return instantaneaServidor;
}

export function obtenerInstantanea(): InstantaneaBack {
  return instantanea ?? obtenerInstantaneaServidor();
}

export function suscribir(oyente: () => void): () => void {
  oyentes.add(oyente);
  return () => {
    oyentes.delete(oyente);
  };
}

function publicar(cambios: Partial<InstantaneaBack>): void {
  instantanea = Object.freeze({ ...obtenerInstantanea(), ...cambios });
  for (const oyente of oyentes) oyente();
}

function segundos(): number {
  return Math.min(CONTADOR_MAXIMO, Math.floor((performance.now() - inicioVentana) / 1000));
}

function limpiarTemporizadores(): void {
  if (intervalo !== null) clearInterval(intervalo);
  if (temporizadorVentana !== null) clearTimeout(temporizadorVentana);
  if (temporizadorPausa !== null) clearTimeout(temporizadorPausa);
  intervalo = null;
  temporizadorVentana = null;
  temporizadorPausa = null;
}

export function iniciarSecuencia(): void {
  if (iniciada) return;
  iniciada = true;
  publicar({ copiaMedellin: leerCopiaMedellin() });
  if (!tieneUrlBase()) {
    publicar({ estado: "sin-conexion", contador: 0 });
    return;
  }
  abrirVentana();
}

function abrirVentana(): void {
  limpiarTemporizadores();
  idVentana += 1;
  const id = idVentana;
  inicioVentana = performance.now();
  publicar({ estado: "conectando", contador: 0 });
  intervalo = setInterval(alPasarSegundo, TICK_MS);
  temporizadorVentana = setTimeout(() => vencerVentana(id), VENTANA_MS);
  void intentar(id);
}

function alPasarSegundo(): void {
  if (obtenerInstantanea().estado !== "conectando") return;
  const s = segundos();
  if (s !== obtenerInstantanea().contador) publicar({ contador: s });
}

async function intentar(id: number): Promise<void> {
  temporizadorPausa = null;
  const controlador = new AbortController();
  controladorIntento = controlador;
  const r = await obtenerSalud(controlador.signal);
  if (id !== idVentana || obtenerInstantanea().estado !== "conectando") return;
  if (r.ok) {
    const contador = segundos();
    limpiarTemporizadores();
    controladorIntento = null;
    publicar({ estado: "listo", contador });
    void actualizarCopia(r.datos);
    return;
  }
  if (r.error.tipo === "cancelada") return;
  temporizadorPausa = setTimeout(() => {
    void intentar(id);
  }, PAUSA_MS);
}

function vencerVentana(id: number): void {
  if (id !== idVentana || obtenerInstantanea().estado !== "conectando") return;
  limpiarTemporizadores();
  controladorIntento?.abort();
  controladorIntento = null;
  publicar({ estado: "sin-conexion", contador: CONTADOR_MAXIMO });
}

export function reintentar(): void {
  if (!iniciada || obtenerInstantanea().estado !== "sin-conexion" || !tieneUrlBase()) return;
  abrirVentana();
}

function leerDatosHastaSalud(salud: unknown): string | null {
  if (!esObjeto(salud) || !esObjeto(salud.data)) return null;
  const v = salud.data.datosHasta;
  return typeof v === "string" ? v : null;
}

async function actualizarCopia(salud: unknown): Promise<void> {
  const datosHasta = leerDatosHastaSalud(salud);
  if (datosHasta !== null && datosHasta === obtenerInstantanea().copiaMedellin.meta.datosHasta) return;
  const r = await obtenerPanoramaMedellinSinCache();
  if (!r.ok || !esCopiaValida(r.datos)) return;
  guardarCopiaMedellin(r.datos);
  publicar({ copiaMedellin: r.datos });
}

export function reiniciarParaPruebas(): void {
  limpiarTemporizadores();
  controladorIntento?.abort();
  controladorIntento = null;
  idVentana += 1;
  iniciada = false;
  instantanea = null;
  instantaneaServidor = null;
  oyentes.clear();
}
