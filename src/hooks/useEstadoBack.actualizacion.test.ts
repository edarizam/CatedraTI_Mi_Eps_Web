import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useEstadoBack } from "@/hooks/useEstadoBack";
import { reiniciarParaPruebas } from "@/lib/estado-back";
import { respaldoMedellin } from "@/lib/respaldo/medellin";
import type { RespuestaPanorama } from "@/lib/tipos-api";

const BASE = "https://x/api/v1";
const CLAVE = "mieps:medellin";
const COPIA_2026_07: RespuestaPanorama = { ...respaldoMedellin, meta: { ...respaldoMedellin.meta, datosHasta: "2026-07" } };
const fetchFalso = vi.fn<typeof fetch>();

function respuestaJson(cuerpo: unknown, estado = 200): Response {
  return new Response(JSON.stringify(cuerpo), { status: estado, headers: { "Content-Type": "application/json" } });
}
function salud(datosHasta: string): Response {
  return respuestaJson({ data: { estado: "ok", version: "0.1.0" }, meta: { datosHasta } });
}
function nuncaResponde(_url: RequestInfo | URL, init?: RequestInit): Promise<Response> {
  return new Promise((_resolver, rechazar) => {
    init?.signal?.addEventListener("abort", () => rechazar(new DOMException("Abortada", "AbortError")));
  });
}
function urlPedida(indice: number): string {
  return String(fetchFalso.mock.calls[indice]?.[0]);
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
function enrutar(respuestaSalud: () => Response, respuestaPanorama: () => Response): void {
  fetchFalso.mockImplementation(async (url) => (String(url).endsWith("/salud") ? respuestaSalud() : respuestaPanorama()));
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

describe("useEstadoBack: actualización", () => {
  it("con datosHasta distinto pide el panorama sin caché, lo guarda y lo entrega", async () => {
    enrutar(() => salud("2026-07"), () => respuestaJson(COPIA_2026_07));
    const { result } = renderHook(() => useEstadoBack());
    await avanzar(0);
    expect(fetchFalso).toHaveBeenCalledTimes(2);
    expect(urlPedida(1)).toBe("https://x/api/v1/panorama/medellin");
    expect(initPedido(1)?.cache).toBe("no-store");
    expect(result.current.estado).toBe("listo");
    expect(result.current.copiaMedellin.meta.datosHasta).toBe("2026-07");
    expect(localStorage.getItem(CLAVE)).toBe(JSON.stringify(COPIA_2026_07));
    expect(Object.keys(localStorage)).toEqual(["mieps:medellin"]);
  });

  it("trata un /salud sin meta.datosHasta de texto como distinto (RF-41)", async () => {
    enrutar(() => respuestaJson({ data: { estado: "ok", version: "0.1.0" }, meta: { datosHasta: 5 } }), () => respuestaJson(COPIA_2026_07));
    const { result } = renderHook(() => useEstadoBack());
    await avanzar(0);
    expect(result.current.estado).toBe("listo");
    expect(fetchFalso).toHaveBeenCalledTimes(2);
    expect(result.current.copiaMedellin.meta.datosHasta).toBe("2026-07");
  });

  it("toma la versión de meta.datosHasta e ignora data.datosHasta (RF-41, RF-42)", async () => {
    const copia: RespuestaPanorama = { ...respaldoMedellin, meta: { ...respaldoMedellin.meta, datosHasta: "2030-01" } };
    localStorage.setItem(CLAVE, JSON.stringify(copia));
    enrutar(() => respuestaJson({ data: { estado: "ok", version: "0.1.0", datosHasta: "2030-02" }, meta: { datosHasta: "2030-01" } }), () => respuestaJson(copia));
    const { result } = renderHook(() => useEstadoBack());
    await avanzar(0);
    expect(result.current.estado).toBe("listo");
    expect(fetchFalso).toHaveBeenCalledTimes(1);
    expect(result.current.copiaMedellin.meta.datosHasta).toBe("2030-01");
  });

  it("pide el panorama si meta.datosHasta cambia aunque data.datosHasta coincida (RF-41)", async () => {
    const copia: RespuestaPanorama = { ...respaldoMedellin, meta: { ...respaldoMedellin.meta, datosHasta: "2030-01" } };
    const nueva: RespuestaPanorama = { ...respaldoMedellin, meta: { ...respaldoMedellin.meta, datosHasta: "2030-02" } };
    localStorage.setItem(CLAVE, JSON.stringify(copia));
    enrutar(() => respuestaJson({ data: { estado: "ok", version: "0.1.0", datosHasta: "2030-01" }, meta: { datosHasta: "2030-02" } }), () => respuestaJson(nueva));
    const { result } = renderHook(() => useEstadoBack());
    await avanzar(0);
    expect(fetchFalso).toHaveBeenCalledTimes(2);
    expect(result.current.copiaMedellin.meta.datosHasta).toBe("2030-02");
  });

  it("con datosHasta igual no pide el panorama", async () => {
    localStorage.setItem(CLAVE, JSON.stringify(COPIA_2026_07));
    enrutar(() => salud("2026-07"), () => respuestaJson(COPIA_2026_07));
    const { result } = renderHook(() => useEstadoBack());
    await avanzar(0);
    expect(fetchFalso).toHaveBeenCalledTimes(1);
    expect(result.current.copiaMedellin.meta.datosHasta).toBe("2026-07");
  });

  it("si la actualización falla conserva la copia y sigue en listo", async () => {
    enrutar(() => salud("2026-07"), () => new Response(null, { status: 500 }));
    const { result } = renderHook(() => useEstadoBack());
    await avanzar(0);
    expect(fetchFalso).toHaveBeenCalledTimes(2);
    expect(result.current.copiaMedellin.meta.datosHasta).toBe("2026-06");
    expect(localStorage.getItem(CLAVE)).toBeNull();
    expect(result.current.estado).toBe("listo");
  });

  it("no guarda una actualización con forma inválida", async () => {
    enrutar(() => salud("2026-07"), () => respuestaJson({ data: {} }));
    const { result } = renderHook(() => useEstadoBack());
    await avanzar(0);
    expect(result.current.copiaMedellin.meta.datosHasta).toBe("2026-06");
    expect(localStorage.getItem(CLAVE)).toBeNull();
  });

  it("si guardar falla usa igual la copia nueva", async () => {
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new DOMException("Lleno", "QuotaExceededError");
    });
    enrutar(() => salud("2026-07"), () => respuestaJson(COPIA_2026_07));
    const { result } = renderHook(() => useEstadoBack());
    await avanzar(0);
    expect(result.current.copiaMedellin.meta.datosHasta).toBe("2026-07");
    expect(result.current.estado).toBe("listo");
  });

  it("los componentes ya montados reciben la copia nueva", async () => {
    enrutar(() => salud("2026-07"), () => respuestaJson(COPIA_2026_07));
    const a = renderHook(() => useEstadoBack());
    const b = renderHook(() => useEstadoBack());
    await avanzar(0);
    expect(a.result.current.copiaMedellin.meta.datosHasta).toBe("2026-07");
    expect(b.result.current.copiaMedellin.meta.datosHasta).toBe("2026-07");
  });
});
