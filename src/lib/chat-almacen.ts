import { enviarChat } from "@/lib/api-client";
import { aMensajeAsistente, clasificarError, epsDelContexto, esRespuestaChatValida, type InstantaneaChat, mensajesParaEnviar } from "@/lib/chat-vista";
import { obtenerInstantanea } from "@/lib/estado-back";
import type { ChatRequest, MensajeChat } from "@/lib/tipos-api";
import { obtenerUbicacionActual } from "@/lib/url-navegador";

// Conversación en memoria (spec 006, RF-10, RF-43). Un solo envío a la vez (RF-20). Sin almacenamiento ni consola.

const INICIAL: InstantaneaChat = Object.freeze({ abierta: false, mensajes: [], enCurso: false, error: null, borrador: "" });
let instantanea: InstantaneaChat = INICIAL;
const oyentes = new Set<() => void>();
let siguienteId = 1;
let controladorActual: AbortController | null = null;

function publicar(cambios: Partial<InstantaneaChat>): void {
  instantanea = Object.freeze({ ...instantanea, ...cambios });
  for (const oyente of oyentes) oyente();
}

function nuevoId(): number {
  const id = siguienteId;
  siguienteId += 1;
  return id;
}

export function suscribirChat(oyente: () => void): () => void {
  oyentes.add(oyente);
  return () => {
    oyentes.delete(oyente);
  };
}

export function obtenerInstantaneaChat(): InstantaneaChat {
  return instantanea;
}

export function obtenerInstantaneaChatServidor(): InstantaneaChat {
  return INICIAL;
}

export function chatHabilitado(): boolean {
  return obtenerInstantanea().estado === "listo";
}

export function abrirChat(): void {
  if (!instantanea.abierta) publicar({ abierta: true });
}

// RF-5; D-2.
export function abrirChatConPregunta(pregunta: string): void {
  if (chatHabilitado() && !instantanea.enCurso) {
    abrirChat();
    enviarPregunta(pregunta);
  } else {
    publicar({ abierta: true, borrador: pregunta });
  }
}

// RF-8; no cancela (RF-22).
export function cerrarChat(): void {
  if (instantanea.abierta) publicar({ abierta: false });
}

export function escribirBorrador(texto: string): void {
  publicar({ borrador: texto });
}

// RF-15.
export function enviarBorrador(): void {
  const t = instantanea.borrador.trim();
  if (t === "" || instantanea.enCurso || !chatHabilitado()) return;
  publicar({ borrador: "" });
  enviarPregunta(t);
}

// RF-13, RF-15, RF-20, RF-38.
export function enviarPregunta(texto: string): void {
  const t = texto.trim();
  if (t === "" || instantanea.enCurso || !chatHabilitado()) return;
  publicar({ mensajes: [...instantanea.mensajes, { id: nuevoId(), rol: "usuario", texto: t }], error: null });
  void pedir();
}

// RF-37.
export function reintentarEnvio(): void {
  if (instantanea.error === null || instantanea.enCurso || !chatHabilitado()) return;
  void pedir();
}

// RF-17 a RF-23, RF-31 a RF-36, RF-44.
async function pedir(): Promise<void> {
  const historial: MensajeChat[] = [];
  for (const m of instantanea.mensajes) historial.push({ rol: m.rol, texto: m.texto });
  const cuerpo: ChatRequest = { mensajes: mensajesParaEnviar(historial) };
  const { ruta, busqueda } = obtenerUbicacionActual();
  const eps = epsDelContexto(ruta, busqueda);
  if (eps.length > 0) cuerpo.epsSeleccionadas = [...eps];

  const controlador = new AbortController();
  controladorActual = controlador;
  publicar({ enCurso: true, error: null });
  const r = await enviarChat(cuerpo, controlador.signal);
  if (controladorActual !== controlador) return;
  controladorActual = null;
  if (r.ok) {
    if (esRespuestaChatValida(r.datos)) {
      publicar({ enCurso: false, mensajes: [...instantanea.mensajes, aMensajeAsistente(r.datos, nuevoId())] });
    } else {
      publicar({ enCurso: false, error: "general" });
    }
    return;
  }
  publicar({ enCurso: false, error: clasificarError(r.error) });
}

export function reiniciarChatParaPruebas(): void {
  controladorActual?.abort();
  controladorActual = null;
  instantanea = INICIAL;
  siguienteId = 1;
  oyentes.clear();
}
