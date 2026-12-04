import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { compararEps, enviarChat, obtenerFicha, obtenerMetadatos, obtenerPanoramaMedellin, obtenerPanoramaMedellinSinCache, obtenerSalud } from "@/lib/api-client";
import type { ChatRequest } from "@/lib/tipos-api";

const BASE = "https://x/api/v1";
const CHAT: ChatRequest = { mensajes: [{ rol: "usuario", texto: "hola" }] };
const fetchFalso = vi.fn<typeof fetch>();

function respuestaJson(cuerpo: unknown, estado = 200): Response {
  return new Response(JSON.stringify(cuerpo), { status: estado, headers: { "Content-Type": "application/json" } });
}
function nuncaResponde(_url: RequestInfo | URL, init?: RequestInit): Promise<Response> {
  return new Promise((_resolver, rechazar) => {
    init?.signal?.addEventListener("abort", () => rechazar(new DOMException("Abortada", "AbortError")));
  });
}
function initPedido(indice: number): RequestInit | undefined {
  return fetchFalso.mock.calls[indice]?.[1];
}

beforeEach(() => {
  vi.stubEnv("NEXT_PUBLIC_API_URL", BASE);
  fetchFalso.mockReset();
  fetchFalso.mockImplementation(async () => respuestaJson({ data: {}, meta: { datosHasta: "x" } }));
  vi.stubGlobal("fetch", fetchFalso);
  vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
});
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.useRealTimers();
});

describe("api-client: tiempo y cancelación", () => {
  it("corta un GET a los 10 s con tiempo-agotado", async () => {
    fetchFalso.mockImplementation(nuncaResponde);
    let resultado: unknown = "pendiente";
    void obtenerSalud().then((r) => {
      resultado = r;
    });

    await vi.advanceTimersByTimeAsync(9_999);
    expect(resultado).toBe("pendiente");

    await vi.advanceTimersByTimeAsync(1);
    expect(resultado).toEqual({ ok: false, error: { tipo: "tiempo-agotado" } });
    expect(initPedido(0)?.signal?.aborted).toBe(true);
  });

  it("corta el chat a los 25 s y no a los 10 s", async () => {
    fetchFalso.mockImplementation(nuncaResponde);
    let resultado: unknown = "pendiente";
    void enviarChat(CHAT).then((r) => {
      resultado = r;
    });

    await vi.advanceTimersByTimeAsync(10_000);
    expect(resultado).toBe("pendiente");

    await vi.advanceTimersByTimeAsync(14_999);
    expect(resultado).toBe("pendiente");

    await vi.advanceTimersByTimeAsync(1);
    expect(resultado).toEqual({ ok: false, error: { tipo: "tiempo-agotado" } });
  });

  it("devuelve cancelada sin pedir nada si la señal ya está abortada", async () => {
    const c = new AbortController();
    c.abort();

    const resultados = await Promise.all([
      obtenerSalud(c.signal),
      obtenerPanoramaMedellin(undefined, c.signal),
      obtenerPanoramaMedellinSinCache(c.signal),
      compararEps(["savia"], undefined, c.signal),
      obtenerFicha("savia", undefined, c.signal),
      obtenerMetadatos(c.signal),
      enviarChat(CHAT, c.signal),
    ]);

    for (const resultado of resultados) {
      expect(resultado).toEqual({ ok: false, error: { tipo: "cancelada" } });
    }
    expect(fetchFalso).toHaveBeenCalledTimes(0);
  });

  it("devuelve cancelada y aborta fetch si la señal se aborta en curso", async () => {
    fetchFalso.mockImplementation(nuncaResponde);
    const c = new AbortController();
    let resultado: unknown = "pendiente";
    void obtenerFicha("savia", undefined, c.signal).then((r) => {
      resultado = r;
    });

    await vi.advanceTimersByTimeAsync(3_000);
    c.abort();
    await vi.advanceTimersByTimeAsync(0);
    expect(resultado).toEqual({ ok: false, error: { tipo: "cancelada" } });
    expect(initPedido(0)?.signal?.aborted).toBe(true);

    await vi.advanceTimersByTimeAsync(10_000);
    expect(resultado).toEqual({ ok: false, error: { tipo: "cancelada" } });
  });

  it("respeta el orden sin-configuracion, peticion-invalida, cancelada", async () => {
    const c = new AbortController();
    c.abort();

    vi.stubEnv("NEXT_PUBLIC_API_URL", "");
    expect(await compararEps([], undefined, c.signal)).toEqual({ ok: false, error: { tipo: "sin-configuracion" } });

    vi.stubEnv("NEXT_PUBLIC_API_URL", BASE);
    expect(await compararEps([], undefined, c.signal)).toEqual({ ok: false, error: { tipo: "peticion-invalida" } });

    expect(fetchFalso).toHaveBeenCalledTimes(0);
  });

  it("no escribe el chat en consola ni en almacenamiento", async () => {
    const espias = (["log", "info", "warn", "error", "debug"] as const).map((m) => vi.spyOn(console, m).mockImplementation(() => undefined));
    const escritura = vi.spyOn(Storage.prototype, "setItem");
    const chat: ChatRequest = { mensajes: [{ rol: "usuario", texto: "mi dato secreto" }] };

    fetchFalso.mockImplementationOnce(async () => respuestaJson({ data: { respuesta: "r", fuentes: [], sugerencias: [], accion: null, generadoPor: "ia" }, meta: { datosHasta: "x" } }));
    await enviarChat(chat);

    fetchFalso.mockImplementationOnce(
      async () =>
        new Response(JSON.stringify({ type: "about:blank", title: "Demasiadas", status: 429 }), {
          status: 429,
          headers: { "Content-Type": "application/problem+json" },
        }),
    );
    await enviarChat(chat);

    fetchFalso.mockImplementationOnce(async () => {
      throw new TypeError("Failed to fetch");
    });
    await enviarChat(chat);

    for (const espia of espias) expect(espia).not.toHaveBeenCalled();
    expect(escritura).not.toHaveBeenCalled();
    expect(localStorage.length).toBe(0);
    expect(sessionStorage.length).toBe(0);
  });
});
