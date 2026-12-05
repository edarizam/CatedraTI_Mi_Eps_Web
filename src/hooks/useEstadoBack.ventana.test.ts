import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useEstadoBack } from "@/hooks/useEstadoBack";
import { reiniciarParaPruebas } from "@/lib/estado-back";

const BASE = "https://x/api/v1";
const fetchFalso = vi.fn<typeof fetch>();

function respuestaJson(cuerpo: unknown, estado = 200): Response {
  return new Response(JSON.stringify(cuerpo), { status: estado, headers: { "Content-Type": "application/json" } });
}
function salud(datosHasta: string): Response {
  return respuestaJson({ data: { estado: "ok", datosHasta }, meta: { datosHasta } });
}
function nuncaResponde(_url: RequestInfo | URL, init?: RequestInit): Promise<Response> {
  return new Promise((_resolver, rechazar) => {
    init?.signal?.addEventListener("abort", () => rechazar(new DOMException("Abortada", "AbortError")));
  });
}
function initPedido(indice: number): RequestInit | undefined {
  return fetchFalso.mock.calls[indice]?.[1];
}
async function avanzar(ms: number): Promise<void> {
  await act(async () => {
    await vi.advanceTimersByTimeAsync(ms);
    for (let i = 0; i < 5; i += 1) await vi.advanceTimersByTimeAsync(0);
  });
}

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout", "setInterval", "clearInterval", "Date", "performance"] });
  vi.stubEnv("NEXT_PUBLIC_API_URL", BASE);
  fetchFalso.mockReset();
  fetchFalso.mockImplementation(nuncaResponde);
  vi.stubGlobal("fetch", fetchFalso);
  localStorage.clear();
});
afterEach(() => {
  cleanup();
  reiniciarParaPruebas();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.useRealTimers();
  localStorage.clear();
});

describe("useEstadoBack: ventana", () => {
  it("reintenta cada 2 s y no lanza un intento si la ventana vence en la pausa", async () => {
    fetchFalso.mockImplementation(async () => new Response(null, { status: 503 }));
    const { result } = renderHook(() => useEstadoBack());
    await avanzar(0);
    await avanzar(89_999);
    expect(fetchFalso).toHaveBeenCalledTimes(45);
    expect(result.current.estado).toBe("conectando");
    await avanzar(1);
    expect(result.current.estado).toBe("sin-conexion");
    expect(result.current.contador).toBe(90);
    await avanzar(10_000);
    expect(fetchFalso).toHaveBeenCalledTimes(45);
  });

  it("a los 90 s aborta con su señal el intento en curso", async () => {
    const { result } = renderHook(() => useEstadoBack());
    await avanzar(0);
    await avanzar(89_999);
    expect(fetchFalso).toHaveBeenCalledTimes(8);
    expect(initPedido(7)?.signal?.aborted).toBe(false);
    await avanzar(1);
    expect(initPedido(7)?.signal?.aborted).toBe(true);
    expect(result.current.estado).toBe("sin-conexion");
    expect(result.current.contador).toBe(90);
  });

  it("el contador nunca pasa de 90", async () => {
    const { result } = renderHook(() => useEstadoBack());
    await avanzar(0);
    await avanzar(120_000);
    expect(result.current.contador).toBe(90);
  });

  it("en sin-conexion no hace intentos automáticos", async () => {
    fetchFalso.mockImplementation(async () => new Response(null, { status: 503 }));
    renderHook(() => useEstadoBack());
    await avanzar(0);
    await avanzar(90_000);
    const n = fetchFalso.mock.calls.length;
    await avanzar(300_000);
    expect(fetchFalso).toHaveBeenCalledTimes(n);
  });

  it("reintentar vuelve a conectando con contador 0 e intenta de inmediato", async () => {
    fetchFalso.mockImplementation(async () => new Response(null, { status: 503 }));
    const { result } = renderHook(() => useEstadoBack());
    await avanzar(0);
    await avanzar(90_000);
    const n = fetchFalso.mock.calls.length;
    act(() => {
      result.current.reintentar();
    });
    expect(result.current.estado).toBe("conectando");
    expect(result.current.contador).toBe(0);
    await avanzar(0);
    expect(fetchFalso).toHaveBeenCalledTimes(n + 1);
    await avanzar(3_000);
    expect(result.current.contador).toBe(3);
  });

  it("reintentar no hace nada mientras conecta", async () => {
    const { result } = renderHook(() => useEstadoBack());
    await avanzar(0);
    await avanzar(3_000);
    act(() => {
      result.current.reintentar();
    });
    expect(result.current.estado).toBe("conectando");
    expect(result.current.contador).toBe(3);
    expect(fetchFalso).toHaveBeenCalledTimes(1);
    await avanzar(1_000);
    expect(result.current.contador).toBe(4);
  });

  it("reintentar no hace nada en listo", async () => {
    fetchFalso.mockImplementation(async () => salud("2026-06"));
    const { result } = renderHook(() => useEstadoBack());
    await avanzar(0);
    expect(result.current.estado).toBe("listo");
    act(() => {
      result.current.reintentar();
    });
    await avanzar(5_000);
    expect(result.current.estado).toBe("listo");
    expect(fetchFalso).toHaveBeenCalledTimes(1);
  });

  it("reintentar no hace nada sin la variable", async () => {
    vi.stubEnv("NEXT_PUBLIC_API_URL", "");
    const { result } = renderHook(() => useEstadoBack());
    act(() => {
      result.current.reintentar();
    });
    await avanzar(5_000);
    expect(result.current.estado).toBe("sin-conexion");
    expect(result.current.contador).toBe(0);
    expect(fetchFalso).toHaveBeenCalledTimes(0);
  });

  it("pasa a listo tras dos fallos", async () => {
    fetchFalso.mockImplementation(async () => salud("2026-06"));
    fetchFalso.mockImplementationOnce(async () => new Response(null, { status: 503 }));
    fetchFalso.mockImplementationOnce(async () => new Response(null, { status: 503 }));
    const { result } = renderHook(() => useEstadoBack());
    await avanzar(4_000);
    expect(result.current.estado).toBe("listo");
    expect(result.current.contador).toBe(4);
    expect(fetchFalso).toHaveBeenCalledTimes(3);
  });
});
