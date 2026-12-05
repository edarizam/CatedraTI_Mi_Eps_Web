import { StrictMode } from "react";
import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useEstadoBack } from "@/hooks/useEstadoBack";
import { reiniciarParaPruebas } from "@/lib/estado-back";
import { respaldoMedellin } from "@/lib/respaldo/medellin";
import type { RespuestaPanorama } from "@/lib/tipos-api";

const BASE = "https://x/api/v1";
const CLAVE = "mieps:medellin";
const COPIA_2026_06: RespuestaPanorama = { ...respaldoMedellin, meta: { ...respaldoMedellin.meta, datosHasta: "2026-06" } };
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
function urlPedida(indice: number): string {
  return String(fetchFalso.mock.calls[indice]?.[0]);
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

describe("useEstadoBack: arranque", () => {
  it("el primer render da el respaldo, contador 0 y conectando", () => {
    const vistos: string[] = [];
    renderHook(() => {
      const v = useEstadoBack();
      vistos.push(`${v.estado}|${v.contador}|${v.copiaMedellin.meta.datosHasta}`);
      return v;
    });
    expect(vistos[0]).toBe("conectando|0|ejemplo");
  });

  it("sin la variable queda en sin-conexion y no pide nada", async () => {
    vi.stubEnv("NEXT_PUBLIC_API_URL", "");
    const vistos: string[] = [];
    const { result } = renderHook(() => {
      const v = useEstadoBack();
      vistos.push(`${v.estado}|${v.contador}|${v.copiaMedellin.meta.datosHasta}`);
      return v;
    });
    expect(vistos[0]).toBe("sin-conexion|0|ejemplo");
    await avanzar(100_000);
    expect(result.current.estado).toBe("sin-conexion");
    expect(result.current.contador).toBe(0);
    expect(fetchFalso).toHaveBeenCalledTimes(0);
  });

  it("pone la copia guardada después del primer render", async () => {
    localStorage.setItem(CLAVE, JSON.stringify(COPIA_2026_06));
    const vistos: string[] = [];
    const { result } = renderHook(() => {
      const v = useEstadoBack();
      vistos.push(`${v.estado}|${v.contador}|${v.copiaMedellin.meta.datosHasta}`);
      return v;
    });
    expect(vistos[0]).toBe("conectando|0|ejemplo");
    await avanzar(0);
    expect(result.current.copiaMedellin.meta.datosHasta).toBe("2026-06");
  });

  it("hace una sola secuencia con Strict Mode y con dos componentes", async () => {
    const a = renderHook(() => useEstadoBack(), { wrapper: StrictMode });
    const b = renderHook(() => useEstadoBack());
    await avanzar(0);
    expect(fetchFalso).toHaveBeenCalledTimes(1);
    await avanzar(3_000);
    expect(a.result.current.contador).toBe(3);
    expect(b.result.current.contador).toBe(3);
    expect(a.result.current.estado).toBe("conectando");
    expect(b.result.current.estado).toBe("conectando");
  });

  it("empieza pidiendo /salud a la URL base", async () => {
    renderHook(() => useEstadoBack());
    await avanzar(0);
    expect(urlPedida(0)).toBe("https://x/api/v1/salud");
  });

  it("cuenta segundos con reloj monotónico aunque cambie la hora", async () => {
    const { result } = renderHook(() => useEstadoBack());
    await avanzar(5_000);
    expect(result.current.contador).toBe(5);
    vi.setSystemTime(new Date("2030-01-01T00:00:00Z"));
    await avanzar(1_000);
    expect(result.current.contador).toBe(6);
    await avanzar(6_000);
    expect(result.current.contador).toBe(12);
    expect(result.current.estado).toBe("conectando");
  });

  it("pasa a listo y congela el contador", async () => {
    fetchFalso.mockImplementationOnce(() => new Promise((resolver) => {
      setTimeout(() => resolver(salud("ejemplo")), 8_000);
    }));
    const { result } = renderHook(() => useEstadoBack());
    await avanzar(8_000);
    expect(result.current.estado).toBe("listo");
    expect(result.current.contador).toBe(8);
    await avanzar(5_000);
    expect(result.current.estado).toBe("listo");
    expect(result.current.contador).toBe(8);
    expect(fetchFalso).toHaveBeenCalledTimes(1);
  });
});
