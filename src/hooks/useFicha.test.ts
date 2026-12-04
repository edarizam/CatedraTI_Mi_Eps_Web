import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useFicha } from "@/hooks/useFicha";
import type { IdEps } from "@/lib/catalogo-eps";
import { reiniciarParaPruebas } from "@/lib/estado-back";
import { fichaCompleta, varianteFicha } from "@/test/ficha-completa.test.datos";

const BASE = "https://x/api/v1";

interface PeticionFicha {
  readonly url: string;
  readonly signal: AbortSignal | undefined;
  readonly resolver: (respuesta: Response) => void;
}

let fichas: PeticionFicha[] = [];
let saludResponde = true;
let versionSalud = "2026-06";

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
function enrutador(url: RequestInfo | URL, init?: RequestInit): Promise<Response> {
  const texto = String(url);
  if (texto.endsWith("/salud")) {
    return saludResponde ? Promise.resolve(salud(versionSalud)) : nuncaResponde(url, init);
  }
  if (texto.includes("/eps/")) {
    return new Promise((resolver, rechazar) => {
      fichas.push({ url: texto, signal: init?.signal ?? undefined, resolver });
      init?.signal?.addEventListener("abort", () => rechazar(new DOMException("Abortada", "AbortError")));
    });
  }
  return nuncaResponde(url, init);
}
async function avanzar(ms: number): Promise<void> {
  await act(async () => {
    await vi.advanceTimersByTimeAsync(ms);
    for (let i = 0; i < 5; i += 1) await vi.advanceTimersByTimeAsync(0);
  });
}
function montar(id: IdEps) {
  return renderHook((p: { id: IdEps }) => useFicha(p.id), { initialProps: { id } });
}

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout", "setInterval", "clearInterval", "Date", "performance"] });
  vi.stubEnv("NEXT_PUBLIC_API_URL", BASE);
  fichas = [];
  saludResponde = true;
  versionSalud = "2026-06";
  fetchFalso.mockReset();
  fetchFalso.mockImplementation(enrutador);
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

describe("useFicha: habilitación y petición", () => {
  it("sin URL queda en sin-conexion y no pide la ficha (RF-8)", async () => {
    vi.stubEnv("NEXT_PUBLIC_API_URL", "");
    const { result } = montar("savia");
    await avanzar(0);
    expect(result.current.fase).toBe("sin-conexion");
    expect(result.current.montada).toBe(true);
    expect(fichas).toHaveLength(0);
    expect(result.current.puedeReintentarConexion).toBe(false);
  });

  it("con el back dormido espera y no pide la ficha (RF-6, RF-9)", async () => {
    saludResponde = false;
    const { result } = montar("savia");
    await avanzar(0);
    expect(result.current.fase).toBe("esperando");
    expect(result.current.estado).toBe("conectando");
    expect(fichas).toHaveLength(0);
  });

  it("con el back listo pide la ficha sin semestre (RF-9)", async () => {
    const { result } = montar("savia");
    await avanzar(0);
    expect(fichas).toHaveLength(1);
    expect(fichas[0].url).toBe(`${BASE}/eps/savia`);
    expect(result.current.fase).toBe("cargando");
  });

  it("con una respuesta válida pasa a lista (RF-11)", async () => {
    const { result } = montar("savia");
    await avanzar(0);
    fichas[0].resolver(respuestaJson(fichaCompleta));
    await avanzar(0);
    expect(result.current.fase).toBe("lista");
    expect(result.current.ficha?.data.resumen).toBe(fichaCompleta.data.resumen);
  });

  it("un 404 del back pasa a error y Reintentar repite la petición (RF-12)", async () => {
    const { result } = montar("savia");
    await avanzar(0);
    fichas[0].resolver(respuestaJson({ title: "No encontrado", status: 404 }, 404));
    await avanzar(0);
    expect(result.current.fase).toBe("error");
    expect(result.current.ficha).toBeNull();
    act(() => result.current.reintentarFicha());
    await avanzar(0);
    expect(fichas).toHaveLength(2);
    expect(result.current.fase).toBe("cargando");
    fichas[1].resolver(respuestaJson(fichaCompleta));
    await avanzar(0);
    expect(result.current.fase).toBe("lista");
  });

  it("una respuesta que no es una ficha válida pasa a error (RF-12)", async () => {
    const { result } = montar("savia");
    await avanzar(0);
    fichas[0].resolver(respuestaJson({ data: 1 }));
    await avanzar(0);
    expect(result.current.fase).toBe("error");
  });

  it("cambiar de EPS cancela la petición anterior y solo dibuja la nueva (RF-13)", async () => {
    const { result, rerender } = montar("savia");
    await avanzar(0);
    rerender({ id: "sura" });
    await avanzar(0);
    expect(fichas[0].signal?.aborted).toBe(true);
    expect(fichas[1].url).toBe(`${BASE}/eps/sura`);
    expect(result.current.fase).toBe("cargando");
    fichas[1].resolver(respuestaJson(varianteFicha({ epsId: "sura", nombre: "EPS Sura" })));
    await avanzar(0);
    expect(result.current.ficha?.data.epsId).toBe("sura");
  });

  it("desmontar cancela la petición en curso (RF-13)", async () => {
    const { unmount } = montar("savia");
    await avanzar(0);
    unmount();
    expect(fichas[0].signal?.aborted).toBe(true);
  });

  it("Reintentar solo actúa en la fase de error", async () => {
    const { result } = montar("savia");
    await avanzar(0);
    fichas[0].resolver(respuestaJson(fichaCompleta));
    await avanzar(0);
    act(() => result.current.reintentarFicha());
    await avanzar(0);
    expect(fichas).toHaveLength(1);
    expect(result.current.fase).toBe("lista");
  });
});
