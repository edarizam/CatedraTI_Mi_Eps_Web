import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { compararEps, enviarChat, obtenerFicha, obtenerMetadatos, obtenerPanoramaMedellin, obtenerPanoramaMedellinSinCache, obtenerSalud } from "@/lib/api-client";
import type { ChatRequest } from "@/lib/tipos-api";

const BASE = "https://x/api/v1";
const CHAT: ChatRequest = { mensajes: [{ rol: "usuario", texto: "hola" }] };
const fetchFalso = vi.fn<typeof fetch>();

function respuestaJson(cuerpo: unknown, estado = 200): Response {
  return new Response(JSON.stringify(cuerpo), { status: estado, headers: { "Content-Type": "application/json" } });
}
function urlPedida(indice: number): string {
  return String(fetchFalso.mock.calls[indice]?.[0]);
}
function initPedido(indice: number): RequestInit | undefined {
  return fetchFalso.mock.calls[indice]?.[1];
}

beforeEach(() => {
  vi.stubEnv("NEXT_PUBLIC_API_URL", BASE);
  fetchFalso.mockReset();
  fetchFalso.mockImplementation(async () => respuestaJson({ data: {}, meta: { datosHasta: "x" } }));
  vi.stubGlobal("fetch", fetchFalso);
});
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.useRealTimers();
});

describe("api-client", () => {
  it("arma la URL sin barra doble y codifica epsId y semestre", async () => {
    vi.stubEnv("NEXT_PUBLIC_API_URL", "https://x/api/v1/");
    await obtenerFicha("nueva-eps", "2026-S1");
    await obtenerFicha("a/b");
    await obtenerPanoramaMedellin("2026 S1");
    expect(urlPedida(0)).toBe("https://x/api/v1/eps/nueva-eps?semestre=2026-S1");
    expect(urlPedida(1)).toBe("https://x/api/v1/eps/a%2Fb");
    expect(urlPedida(2)).toBe("https://x/api/v1/panorama/medellin?semestre=2026%20S1");
  });

  it("no agrega semestre cuando no se pasa", async () => {
    await obtenerSalud();
    await obtenerPanoramaMedellin();
    await obtenerMetadatos();
    expect(urlPedida(0)).toBe("https://x/api/v1/salud");
    expect(urlPedida(1)).toBe("https://x/api/v1/panorama/medellin");
    expect(urlPedida(2)).toBe("https://x/api/v1/metadatos");
  });

  it("envía eps en orden con coma literal y cada id codificado", async () => {
    await compararEps(["savia", "sura"]);
    await compararEps(["sura", "savia"], "2026-S1");
    await compararEps(["a b", "c,d"]);
    expect(urlPedida(0)).toBe("https://x/api/v1/panorama/comparacion?eps=savia,sura");
    expect(urlPedida(1)).toBe("https://x/api/v1/panorama/comparacion?eps=sura,savia&semestre=2026-S1");
    expect(urlPedida(2)).toBe("https://x/api/v1/panorama/comparacion?eps=a%20b,c%2Cd");
  });

  it("no pide nada con la lista de EPS vacía", async () => {
    const resultado = await compararEps([]);
    expect(resultado).toEqual({ ok: false, error: { tipo: "peticion-invalida" } });
    expect(fetchFalso).toHaveBeenCalledTimes(0);
  });

  it("devuelve sin-configuracion sin pedir nada cuando falta la variable", async () => {
    const comprobar = async (): Promise<void> => {
      expect(await obtenerSalud()).toEqual({ ok: false, error: { tipo: "sin-configuracion" } });
      expect(await obtenerPanoramaMedellin()).toEqual({ ok: false, error: { tipo: "sin-configuracion" } });
      expect(await obtenerPanoramaMedellinSinCache()).toEqual({ ok: false, error: { tipo: "sin-configuracion" } });
      expect(await compararEps([])).toEqual({ ok: false, error: { tipo: "sin-configuracion" } });
      expect(await obtenerFicha("savia")).toEqual({ ok: false, error: { tipo: "sin-configuracion" } });
      expect(await obtenerMetadatos()).toEqual({ ok: false, error: { tipo: "sin-configuracion" } });
      expect(await enviarChat(CHAT)).toEqual({ ok: false, error: { tipo: "sin-configuracion" } });
      expect(fetchFalso).toHaveBeenCalledTimes(0);
    };

    vi.stubEnv("NEXT_PUBLIC_API_URL", "");
    await comprobar();

    vi.unstubAllEnvs();
    const original = process.env.NEXT_PUBLIC_API_URL;
    delete process.env.NEXT_PUBLIC_API_URL;
    await comprobar();

    if (original !== undefined) process.env.NEXT_PUBLIC_API_URL = original;
  });

  it("entrega el cuerpo 2xx tal como llega", async () => {
    const texto = '{"data":{"b":2,"a":[3,1,2]},"meta":{"datosHasta":"2026-06"}}';
    fetchFalso.mockImplementation(async () => new Response(texto, { status: 200, headers: { "Content-Type": "application/json" } }));
    const resultado = await obtenerSalud();
    if (!resultado.ok) throw new Error("se esperaba ok");
    expect(resultado.ok).toBe(true);
    expect(JSON.stringify(resultado.datos)).toBe(texto);
  });

  it("envía el chat por POST con cuerpo JSON", async () => {
    await enviarChat(CHAT);
    expect(urlPedida(0)).toBe("https://x/api/v1/chat");
    expect(initPedido(0)?.method).toBe("POST");
    expect(initPedido(0)?.headers).toEqual({ "Content-Type": "application/json" });
    expect(initPedido(0)?.body).toBe(JSON.stringify(CHAT));
  });

  it("devuelve problema con el ProblemaDto de un application/problem+json", async () => {
    const problema = { type: "about:blank", title: "Solicitud inválida", status: 400, detail: "eps vacío", errores: [{ campo: "eps", mensaje: "requerido" }] };
    fetchFalso.mockImplementation(async () => new Response(JSON.stringify(problema), { status: 400, headers: { "Content-Type": "application/problem+json" } }));
    expect(await compararEps(["x"])).toEqual({ ok: false, error: { tipo: "problema", estadoHttp: 400, problema } });
  });

  it("devuelve problema con null si el cuerpo no es problem+json válido", async () => {
    fetchFalso.mockImplementation(async () => new Response("<html></html>", { status: 502, headers: { "Content-Type": "text/html" } }));
    expect(await obtenerSalud()).toEqual({ ok: false, error: { tipo: "problema", estadoHttp: 502, problema: null } });

    fetchFalso.mockImplementation(async () => new Response("{roto", { status: 404, headers: { "Content-Type": "application/problem+json" } }));
    expect(await obtenerSalud()).toEqual({ ok: false, error: { tipo: "problema", estadoHttp: 404, problema: null } });
  });

  it("devuelve respuesta-invalida si un 2xx no trae JSON", async () => {
    fetchFalso.mockImplementation(async () => new Response("hola", { status: 200, headers: { "Content-Type": "text/plain" } }));
    expect(await obtenerMetadatos()).toEqual({ ok: false, error: { tipo: "respuesta-invalida" } });
  });

  it("devuelve sin-red si fetch falla sin respuesta", async () => {
    fetchFalso.mockImplementation(async () => {
      throw new TypeError("Failed to fetch");
    });
    expect(await obtenerSalud()).toEqual({ ok: false, error: { tipo: "sin-red" } });
  });

  it("usa la caché HTTP por defecto salvo en la actualización", async () => {
    await obtenerSalud();
    await obtenerPanoramaMedellinSinCache();
    expect(initPedido(0)?.cache).toBeUndefined();
    expect(urlPedida(1)).toBe("https://x/api/v1/panorama/medellin");
    expect(initPedido(1)?.cache).toBe("no-store");
  });
});
