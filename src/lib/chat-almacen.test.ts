import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  abrirChat,
  abrirChatConPregunta,
  cerrarChat,
  chatHabilitado,
  enviarBorrador,
  enviarPregunta,
  escribirBorrador,
  obtenerInstantaneaChat,
  obtenerInstantaneaChatServidor,
  reintentarEnvio,
  reiniciarChatParaPruebas,
  suscribirChat,
} from "@/lib/chat-almacen";
import { PREGUNTA_MI_RECLAMO, TEXTOS_ERROR_CHAT } from "@/lib/chat-vista";
import { iniciarSecuencia, obtenerInstantanea, reiniciarParaPruebas } from "@/lib/estado-back";
import type { ChatRequest } from "@/lib/tipos-api";

const BASE = "https://x/api/v1";

interface PeticionChat {
  readonly cuerpo: ChatRequest;
  readonly signal: AbortSignal | undefined;
  readonly resolver: (r: Response) => void;
}

let chats: PeticionChat[] = [];
let chatSinRed = false;

const fetchFalso = vi.fn<typeof fetch>();

function respuestaJson(cuerpo: unknown, estado = 200): Response {
  return new Response(JSON.stringify(cuerpo), { status: estado, headers: { "Content-Type": "application/json" } });
}
function salud(datosHasta: string): Response {
  return respuestaJson({ data: { estado: "ok", datosHasta }, meta: { datosHasta } });
}
function problema(estado: number): Response {
  return new Response(JSON.stringify({ type: "about:blank", title: "x", status: estado }), {
    status: estado,
    headers: { "Content-Type": "application/problem+json" },
  });
}
function respuestaChat(data: Record<string, unknown> = {}): Response {
  return respuestaJson({
    data: { respuesta: "R", fuentes: [], sugerencias: [], accion: null, generadoPor: "ia", ...data },
    meta: { datosHasta: "2026-06" },
  });
}
function nuncaResponde(_url: RequestInfo | URL, init?: RequestInit): Promise<Response> {
  return new Promise((_resolver, rechazar) => {
    init?.signal?.addEventListener("abort", () => rechazar(new DOMException("Abortada", "AbortError")));
  });
}
function enrutador(url: RequestInfo | URL, init?: RequestInit): Promise<Response> {
  const texto = String(url);
  if (texto.endsWith("/salud")) return Promise.resolve(salud("2026-06"));
  if (texto.endsWith("/chat")) {
    if (chatSinRed) return Promise.reject(new TypeError("Failed to fetch"));
    return new Promise((resolver, rechazar) => {
      chats.push({ cuerpo: JSON.parse(String(init?.body)) as ChatRequest, signal: init?.signal ?? undefined, resolver });
      init?.signal?.addEventListener("abort", () => rechazar(new DOMException("Abortada", "AbortError")));
    });
  }
  return nuncaResponde(url, init);
}
async function avanzar(ms: number): Promise<void> {
  await vi.advanceTimersByTimeAsync(ms);
  for (let i = 0; i < 5; i += 1) await vi.advanceTimersByTimeAsync(0);
}
async function resolverChat(i: number, r: Response): Promise<void> {
  chats[i].resolver(r);
  await avanzar(0);
}
async function listo(): Promise<void> {
  iniciarSecuencia();
  await avanzar(0);
  expect(obtenerInstantanea().estado).toBe("listo");
}

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout", "setInterval", "clearInterval", "Date", "performance"] });
  vi.stubEnv("NEXT_PUBLIC_API_URL", BASE);
  chats = [];
  chatSinRed = false;
  fetchFalso.mockReset();
  fetchFalso.mockImplementation(enrutador);
  vi.stubGlobal("fetch", fetchFalso);
  localStorage.clear();
  sessionStorage.clear();
  window.history.replaceState(null, "", "/");
});

afterEach(() => {
  reiniciarChatParaPruebas();
  reiniciarParaPruebas();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.useRealTimers();
  localStorage.clear();
  window.history.replaceState(null, "", "/");
  document.documentElement.style.overflow = "";
});

describe("chat-almacen: estado inicial y apertura (RF-4, RF-10)", () => {
  it("A-1: la instantánea inicial es vacía y la del servidor es siempre la misma referencia", () => {
    const vacia = { abierta: false, mensajes: [], enCurso: false, error: null, borrador: "" };
    expect(obtenerInstantaneaChat()).toEqual(vacia);
    expect(obtenerInstantaneaChatServidor()).toBe(obtenerInstantaneaChatServidor());
    expect(obtenerInstantaneaChatServidor()).toEqual(vacia);
  });

  it("A-2: abrir dos veces notifica una sola vez; cerrar notifica de nuevo", () => {
    const oyente = vi.fn();
    const quitar = suscribirChat(oyente);
    abrirChat();
    expect(obtenerInstantaneaChat().abierta).toBe(true);
    expect(oyente).toHaveBeenCalledTimes(1);
    abrirChat();
    expect(oyente).toHaveBeenCalledTimes(1);
    cerrarChat();
    expect(obtenerInstantaneaChat().abierta).toBe(false);
    expect(oyente).toHaveBeenCalledTimes(2);
    quitar();
  });
});

describe("chat-almacen: habilitación y envío (RF-13, RF-15, RF-20, RF-39)", () => {
  it("A-3: sin URL base el chat no está habilitado y no envía", async () => {
    vi.stubEnv("NEXT_PUBLIC_API_URL", "");
    iniciarSecuencia();
    await avanzar(0);
    expect(chatHabilitado()).toBe(false);
    enviarPregunta("Hola");
    expect(obtenerInstantaneaChat().mensajes).toEqual([]);
    expect(fetchFalso.mock.calls.some(([u]) => String(u).endsWith("/chat"))).toBe(false);
  });

  it("A-4: recorta los espacios, envía solo el mensaje y no manda epsSeleccionadas en /", async () => {
    await listo();
    enviarPregunta("  Hola  ");
    const instantanea = obtenerInstantaneaChat();
    expect(instantanea.mensajes).toEqual([{ id: 1, rol: "usuario", texto: "Hola" }]);
    expect(instantanea.enCurso).toBe(true);
    expect(chats).toHaveLength(1);
    expect(chats[0].cuerpo).toEqual({ mensajes: [{ rol: "usuario", texto: "Hola" }] });
    expect(chats[0].cuerpo).not.toHaveProperty("epsSeleccionadas");
    const llamada = fetchFalso.mock.calls.find(([u]) => String(u).endsWith("/chat"));
    expect(llamada?.[1]?.method).toBe("POST");
  });

  it("A-5: una respuesta válida agrega el mensaje del asistente con fuentes, acción y respaldo", async () => {
    await listo();
    enviarPregunta("Hola");
    await resolverChat(
      0,
      respuestaChat({
        respuesta: "R1",
        fuentes: [{ herramienta: "ranking", semestre: "2026-S1" }],
        sugerencias: ["S"],
        accion: { tipo: "ver-ficha", eps: ["savia"], texto: "Ver ficha de Savia Salud" },
        generadoPor: "respaldo",
      }),
    );
    const instantanea = obtenerInstantaneaChat();
    expect(instantanea.enCurso).toBe(false);
    expect(instantanea.mensajes[1]).toEqual({
      id: 2,
      rol: "asistente",
      texto: "R1",
      fuentes: "Fuentes: Ranking de EPS (2026-S1)",
      sugerencias: ["S"],
      accion: { ruta: "/eps/savia", texto: "Ver ficha de Savia Salud" },
      respaldo: true,
    });
  });

  it("A-6: envía el contexto de EPS según la ruta (RF-19)", async () => {
    await listo();
    window.history.replaceState(null, "", "/?eps=savia,sura");
    enviarPregunta("Hola");
    expect(chats[0].cuerpo.epsSeleccionadas).toEqual(["savia", "sura"]);
    await resolverChat(0, respuestaChat());
    window.history.replaceState(null, "", "/eps/savia");
    enviarPregunta("Otra");
    expect(chats[1].cuerpo.epsSeleccionadas).toEqual(["savia"]);
    await resolverChat(1, respuestaChat());
    window.history.replaceState(null, "", "/sobre?eps=savia");
    enviarPregunta("Tercera");
    expect("epsSeleccionadas" in chats[2].cuerpo).toBe(false);
  });

  it("A-7: envía los 12 últimos mensajes y conserva los 13 en la vista (RF-17, D-1)", async () => {
    await listo();
    for (let n = 1; n <= 6; n += 1) {
      enviarPregunta(`P${n}`);
      await resolverChat(n - 1, respuestaChat({ respuesta: `R${n}` }));
    }
    enviarPregunta("P7");
    expect(chats[6].cuerpo.mensajes).toHaveLength(12);
    expect(chats[6].cuerpo.mensajes[0]).toEqual({ rol: "asistente", texto: "R1" });
    expect(chats[6].cuerpo.mensajes[11]).toEqual({ rol: "usuario", texto: "P7" });
    expect(obtenerInstantaneaChat().mensajes).toHaveLength(13);
  });

  it("A-8: con una respuesta en curso, un envío nuevo no hace otra petición (RF-20)", async () => {
    await listo();
    enviarPregunta("A");
    enviarPregunta("B");
    expect(chats).toHaveLength(1);
    expect(obtenerInstantaneaChat().mensajes).toHaveLength(1);
  });

  it("A-9: un texto solo con espacios no envía ni vacía el borrador", async () => {
    await listo();
    enviarPregunta("   ");
    escribirBorrador("   ");
    enviarBorrador();
    expect(obtenerInstantaneaChat().mensajes).toEqual([]);
    expect(obtenerInstantaneaChat().borrador).toBe("   ");
    expect(chats).toHaveLength(0);
  });

  it("A-10: enviar el borrador lo vacía y envía el texto recortado (RF-15)", async () => {
    await listo();
    escribirBorrador("  Hola ");
    enviarBorrador();
    expect(obtenerInstantaneaChat().borrador).toBe("");
    expect(obtenerInstantaneaChat().mensajes[0].texto).toBe("Hola");
    expect(chats).toHaveLength(1);
  });
});

describe("chat-almacen: errores y reintento (RF-31 a RF-38)", () => {
  it("A-11: un 429 muestra el error con limite y Reintentar repite la misma conversación", async () => {
    await listo();
    enviarPregunta("Hola");
    await resolverChat(0, problema(429));
    expect(obtenerInstantaneaChat().error).toBe("limite");
    expect(obtenerInstantaneaChat().enCurso).toBe(false);
    expect(obtenerInstantaneaChat().mensajes).toHaveLength(1);
    reintentarEnvio();
    expect(chats).toHaveLength(2);
    expect(chats[1].cuerpo).toEqual(chats[0].cuerpo);
    expect(obtenerInstantaneaChat().error).toBeNull();
    expect(obtenerInstantaneaChat().enCurso).toBe(true);
  });

  it("A-12: un mensaje nuevo tras un error quita el error y envía toda la conversación", async () => {
    await listo();
    enviarPregunta("Hola");
    await resolverChat(0, problema(500));
    enviarPregunta("Otra");
    expect(obtenerInstantaneaChat().error).toBeNull();
    expect(chats[1].cuerpo.mensajes).toEqual([
      { rol: "usuario", texto: "Hola" },
      { rol: "usuario", texto: "Otra" },
    ]);
  });

  it("A-13: pasados 25 s sin respuesta el error es tiempo", async () => {
    await listo();
    enviarPregunta("Hola");
    await avanzar(25_000);
    expect(obtenerInstantaneaChat().error).toBe("tiempo");
    expect(obtenerInstantaneaChat().enCurso).toBe(false);
  });

  it("A-14: sin red el error es red", async () => {
    await listo();
    chatSinRed = true;
    enviarPregunta("Hola");
    await avanzar(0);
    expect(obtenerInstantaneaChat().error).toBe("red");
    expect(TEXTOS_ERROR_CHAT.red).toContain("conexión");
  });

  it("A-15: una respuesta sin data.respuesta es un error general", async () => {
    await listo();
    enviarPregunta("Hola");
    await resolverChat(0, respuestaJson({ data: {} }));
    expect(obtenerInstantaneaChat().error).toBe("general");
    expect(obtenerInstantaneaChat().mensajes).toHaveLength(1);
  });
});

describe("chat-almacen: preguntas de disparo (RF-5, D-2)", () => {
  it("A-16: con el chat listo envía la pregunta inicial; sin URL la deja en el borrador; con espera la reemplaza", async () => {
    await listo();
    abrirChatConPregunta(PREGUNTA_MI_RECLAMO);
    expect(obtenerInstantaneaChat().abierta).toBe(true);
    expect(obtenerInstantaneaChat().mensajes[0].texto).toBe(PREGUNTA_MI_RECLAMO);
    expect(chats).toHaveLength(1);
    expect(obtenerInstantaneaChat().borrador).toBe("");

    reiniciarChatParaPruebas();
    reiniciarParaPruebas();
    vi.stubEnv("NEXT_PUBLIC_API_URL", "");
    iniciarSecuencia();
    await avanzar(0);
    abrirChatConPregunta(PREGUNTA_MI_RECLAMO);
    expect(obtenerInstantaneaChat().abierta).toBe(true);
    expect(obtenerInstantaneaChat().borrador).toBe(PREGUNTA_MI_RECLAMO);
    expect(obtenerInstantaneaChat().mensajes).toEqual([]);
    expect(chats).toHaveLength(1);
  });

  it("A-16 (c): con una respuesta en curso deja la pregunta en el borrador, reemplazándolo", async () => {
    await listo();
    enviarPregunta("A");
    escribirBorrador("x");
    abrirChatConPregunta(PREGUNTA_MI_RECLAMO);
    expect(obtenerInstantaneaChat().borrador).toBe(PREGUNTA_MI_RECLAMO);
    expect(chats).toHaveLength(1);
  });
});

describe("chat-almacen: conservación y privacidad (RF-10, RF-22, RF-43)", () => {
  it("A-17: cerrar con una respuesta en curso no la cancela y la conversación se conserva", async () => {
    await listo();
    abrirChat();
    enviarPregunta("Hola");
    cerrarChat();
    expect(chats[0].signal?.aborted).toBe(false);
    await resolverChat(0, respuestaChat());
    expect(obtenerInstantaneaChat().mensajes).toHaveLength(2);
    expect(obtenerInstantaneaChat().abierta).toBe(false);
  });

  it("A-18: no escribe en consola, almacenamiento, cookies ni la URL", async () => {
    const espias = (["log", "info", "warn", "error", "debug"] as const).map((m) => vi.spyOn(console, m));
    await listo();
    enviarPregunta("Hola");
    await resolverChat(0, respuestaChat({ respuesta: "R1" }));
    for (const espia of espias) expect(espia).not.toHaveBeenCalled();
    for (const clave of Object.keys(localStorage)) expect(clave).toBe("mieps:medellin");
    expect(sessionStorage.length).toBe(0);
    expect(document.cookie).toBe("");
    expect(window.location.href.includes("Hola")).toBe(false);
  });

  it("A-19: reiniciar cancela la respuesta en curso y vuelve a la instantánea inicial", async () => {
    await listo();
    enviarPregunta("Hola");
    reiniciarChatParaPruebas();
    await avanzar(0);
    expect(chats[0].signal?.aborted).toBe(true);
    expect(obtenerInstantaneaChat()).toEqual({ abierta: false, mensajes: [], enCurso: false, error: null, borrador: "" });
  });
});
