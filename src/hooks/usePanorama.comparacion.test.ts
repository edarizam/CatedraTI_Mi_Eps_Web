import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { usePanorama, type VistaPanorama } from "@/hooks/usePanorama";
import { reiniciarParaPruebas } from "@/lib/estado-back";
import { TEXTO_AYUDA_CON_SELECCION, TEXTO_AYUDA_SIN_SELECCION } from "@/lib/panorama-vista";
import { panoramaCompleto, panoramaComparacion, variantePanorama } from "@/test/panorama-completo.test.datos";

const BASE = "https://x/api/v1";
const CLAVE = "mieps:medellin";

interface Peticion {
  readonly url: string;
  readonly signal: AbortSignal | undefined;
  readonly resolver: (respuesta: Response) => void;
}

let versionSalud = "2026-06";
let saludResponde = true;
let saludDiferida = false;
let resolverSalud: ((respuesta: Response) => void) | null = null;
let semestres: Peticion[] = [];
let comparaciones: Peticion[] = [];
let resolverActualizacion: ((respuesta: Response) => void) | null = null;
let urlsPedidas: string[] = [];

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
function pendiente(lista: Peticion[], url: string, init?: RequestInit): Promise<Response> {
  return new Promise((resolver, rechazar) => {
    lista.push({ url, signal: init?.signal ?? undefined, resolver });
    init?.signal?.addEventListener("abort", () => rechazar(new DOMException("Abortada", "AbortError")));
  });
}
function enrutador(url: RequestInfo | URL, init?: RequestInit): Promise<Response> {
  const texto = String(url);
  urlsPedidas.push(texto);
  if (texto.endsWith("/salud")) {
    if (saludDiferida) {
      return new Promise((resolver) => {
        resolverSalud = resolver;
      });
    }
    return saludResponde ? Promise.resolve(salud(versionSalud)) : nuncaResponde(url, init);
  }
  if (texto.includes("/panorama/comparacion?")) return pendiente(comparaciones, texto, init);
  if (texto === `${BASE}/panorama/medellin`) {
    return new Promise((resolver) => {
      resolverActualizacion = resolver;
    });
  }
  if (texto.includes("/panorama/medellin?semestre=")) return pendiente(semestres, texto, init);
  return nuncaResponde(url, init);
}
async function avanzar(ms: number): Promise<void> {
  await act(async () => {
    await vi.advanceTimersByTimeAsync(ms);
    for (let i = 0; i < 5; i += 1) await vi.advanceTimersByTimeAsync(0);
  });
}
function montar() {
  const vistas: VistaPanorama[] = [];
  const resultado = renderHook(() => {
    const v = usePanorama();
    vistas.push(v);
    return v;
  });
  return { ...resultado, vistas };
}
function C(eps: string): string {
  return `${BASE}/panorama/comparacion?eps=${eps}`;
}
async function listoConCopiaReal(): Promise<ReturnType<typeof montar>> {
  localStorage.setItem(CLAVE, JSON.stringify(panoramaCompleto));
  const m = montar();
  await avanzar(0);
  return m;
}
async function resolverComparacion(indice: number, cuerpo: Response): Promise<void> {
  comparaciones[indice].resolver(cuerpo);
  await avanzar(0);
}

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout", "setInterval", "clearInterval", "Date", "performance"] });
  vi.stubEnv("NEXT_PUBLIC_API_URL", BASE);
  versionSalud = "2026-06";
  saludResponde = true;
  saludDiferida = false;
  resolverSalud = null;
  semestres = [];
  comparaciones = [];
  resolverActualizacion = null;
  urlsPedidas = [];
  fetchFalso.mockReset();
  fetchFalso.mockImplementation(enrutador);
  vi.stubGlobal("fetch", fetchFalso);
  localStorage.clear();
  window.history.replaceState(null, "", "/");
});
afterEach(() => {
  cleanup();
  reiniciarParaPruebas();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.useRealTimers();
  localStorage.clear();
  window.history.replaceState(null, "", "/");
});

describe("usePanorama: modo comparación", () => {
  it("sin back no pide la comparación y muestra el texto de RF-20 con selección (RF-18, RF-20, D-4)", async () => {
    vi.stubEnv("NEXT_PUBLIC_API_URL", "");
    localStorage.setItem(CLAVE, JSON.stringify(panoramaCompleto));
    window.history.replaceState(null, "", "/?eps=savia");
    const { result } = montar();
    await avanzar(0);
    expect(result.current.seleccion).toEqual(["savia"]);
    expect(result.current.modo).toBe("comparacion");
    expect(result.current.comparacionHabilitada).toBe(false);
    expect(result.current.textoAyudaEps).toBe(TEXTO_AYUDA_CON_SELECCION);
    expect(result.current.fase).toBe("copia");
    expect(result.current.titulo).toBe("Todo Medellín");
    expect(urlsPedidas.some((u) => u.includes("/panorama/comparacion"))).toBe(false);
  });

  it("sin back y sin selección muestra el texto de RF-19 (RF-19)", async () => {
    vi.stubEnv("NEXT_PUBLIC_API_URL", "");
    localStorage.setItem(CLAVE, JSON.stringify(panoramaCompleto));
    const { result } = montar();
    await avanzar(0);
    expect(result.current.textoAyudaEps).toBe(TEXTO_AYUDA_SIN_SELECCION);
  });

  it("marcar una EPS pide la comparación y la dibuja (RF-7, RF-9, RF-10, RF-29)", async () => {
    const { result, vistas } = await listoConCopiaReal();
    act(() => result.current.alternarEps("savia"));
    await avanzar(0);
    expect(window.location.search).toBe("?eps=savia");
    expect(comparaciones[0].url).toBe(C("savia"));
    expect(result.current.fase).toBe("cargando");
    expect(result.current.titulo).toBe("Comparación de EPS");
    expect(result.current.panoramaMostrado).toBeNull();
    expect(result.current.anuncioComparacion?.fase).toBe("cargando");
    expect(result.current.textoAyudaEps).toBeNull();
    await resolverComparacion(0, respuestaJson(panoramaComparacion({ eps: ["savia"], titulo: "Comparación de 1 EPS" })));
    expect(result.current.fase).toBe("comparacion");
    expect(result.current.titulo).toBe("Comparación de 1 EPS");
    expect(result.current.semestreSeleccionado).toBe("2026-S1");
    expect(result.current.anuncioComparacion?.fase).toBe("lista");
    expect(vistas.some((v) => v.fase === "error")).toBe(false);
  });

  it("dos cambios seguidos cancelan la primera y solo dibujan la última (RF-9, RF-12, RF-32)", async () => {
    const { result, vistas } = await listoConCopiaReal();
    act(() => result.current.alternarEps("savia"));
    await avanzar(0);
    act(() => result.current.alternarEps("sura"));
    await avanzar(0);
    expect(comparaciones[0].signal?.aborted).toBe(true);
    expect(comparaciones[1].url).toBe(C("savia,sura"));
    await resolverComparacion(1, respuestaJson(panoramaComparacion({ eps: ["savia", "sura"], titulo: "Segunda" })));
    comparaciones[0].resolver(respuestaJson(panoramaComparacion({ eps: ["savia"], titulo: "Primera" })));
    await avanzar(0);
    expect(result.current.titulo).toBe("Segunda");
    expect(vistas.some((v) => v.fase === "error")).toBe(false);
  });

  it("quitar la última EPS con una comparación en curso vuelve a Medellín sin llamar al back (RF-11)", async () => {
    const { result } = await listoConCopiaReal();
    act(() => result.current.alternarEps("savia"));
    await avanzar(0);
    act(() => result.current.quitarEps("savia"));
    await avanzar(0);
    expect(comparaciones[0].signal?.aborted).toBe(true);
    expect(result.current.fase).toBe("copia");
    expect(result.current.modo).toBe("medellin");
    expect(window.location.search).toBe("");
    expect(comparaciones).toHaveLength(1);
  });

  it("Medellín con semestre en curso: marcar una EPS cancela Medellín y pide la comparación con ese semestre (D-8)", async () => {
    const { result } = await listoConCopiaReal();
    act(() => result.current.elegirSemestre("2025-S1"));
    await avanzar(0);
    act(() => result.current.alternarEps("savia"));
    await avanzar(0);
    expect(semestres[0].signal?.aborted).toBe(true);
    expect(comparaciones[0].url).toBe(C("savia&semestre=2025-S1"));
    expect(result.current.fase).toBe("cargando");
    semestres[0].resolver(respuestaJson(variantePanorama({ semestre: "2025-S1" })));
    await avanzar(0);
    expect(result.current.fase).toBe("cargando");
    await resolverComparacion(0, respuestaJson(panoramaComparacion({ eps: ["savia"], titulo: "C", semestre: "2025-S1" })));
    expect(result.current.fase).toBe("comparacion");
  });

  it("pasar a listo con selección pide la comparación sola (RF-21, D-4)", async () => {
    saludDiferida = true;
    window.history.replaceState(null, "", "/?eps=savia,sura");
    localStorage.setItem(CLAVE, JSON.stringify(panoramaCompleto));
    const { result } = montar();
    await avanzar(0);
    expect(result.current.estado).toBe("conectando");
    expect(comparaciones).toHaveLength(0);
    act(() => {
      resolverSalud?.(salud("2026-06"));
    });
    await avanzar(0);
    expect(comparaciones[0].url).toBe(C("savia,sura"));
  });

  it("error 400 muestra el error de comparación y Reintentar repite la comparación (RF-30, RF-31)", async () => {
    const { result } = await listoConCopiaReal();
    act(() => result.current.alternarEps("savia"));
    await avanzar(0);
    await resolverComparacion(0, respuestaJson({ type: "x", title: "x", status: 400 }, 400));
    expect(result.current.fase).toBe("error");
    expect(result.current.titulo).toBe("Comparación de EPS");
    expect(result.current.anuncioComparacion?.fase).toBe("error");
    act(() => result.current.reintentarPeticion());
    await avanzar(0);
    expect(comparaciones[1].url).toBe(C("savia"));
    expect(result.current.fase).toBe("cargando");
  });

  it("en modo Medellín, Reintentar repite el semestre elegido (RF-31)", async () => {
    const { result } = await listoConCopiaReal();
    act(() => result.current.elegirSemestre("2025-S1"));
    await avanzar(0);
    semestres[0].resolver(respuestaJson({}, 503));
    await avanzar(0);
    expect(result.current.fase).toBe("error");
    act(() => result.current.reintentarPeticion());
    await avanzar(0);
    expect(semestres[1].url).toContain("/panorama/medellin?semestre=2025-S1");
  });

  it("elegir semestre en comparación pide con él, y el de la copia lo descarta (RF-27, RF-28, RF-28a)", async () => {
    const { result } = await listoConCopiaReal();
    act(() => result.current.alternarEps("savia"));
    await avanzar(0);
    await resolverComparacion(0, respuestaJson(panoramaComparacion({ eps: ["savia"], titulo: "T" })));
    act(() => result.current.elegirSemestre("2025-S1"));
    await avanzar(0);
    expect(comparaciones[1].url).toBe(C("savia&semestre=2025-S1"));
    expect(result.current.semestreSeleccionado).toBe("2025-S1");
    expect(urlsPedidas.some((u) => u.includes("/panorama/medellin?semestre="))).toBe(false);
    act(() => result.current.elegirSemestre("2026-S1"));
    await avanzar(0);
    expect(comparaciones[2].url).toBe(C("savia"));
  });

  it("el semestre de la comparación dibujada manda en el selector (RF-28a, D-6)", async () => {
    const { result } = await listoConCopiaReal();
    act(() => result.current.alternarEps("savia"));
    await avanzar(0);
    await resolverComparacion(0, respuestaJson(panoramaComparacion({ eps: ["savia"], titulo: "T", semestre: "2024-S2" })));
    expect(result.current.semestreSeleccionado).toBe("2024-S2");
    expect(result.current.opcionesSemestre[0]).toEqual({ codigo: "2024-S2", etiqueta: "2024-S2" });
  });

  it("el respaldo con estado listo habilita la comparación y el selector de semestre (RF-48)", async () => {
    versionSalud = "2026-06";
    const { result } = montar();
    await avanzar(0);
    expect(result.current.comparacionHabilitada).toBe(true);
    expect(result.current.selectorHabilitado).toBe(true);
    act(() => result.current.alternarEps("savia"));
    await avanzar(0);
    expect(comparaciones[0].url).toBe(C("savia"));
  });

  it("popstate con otra selección pide la comparación (RF-16)", async () => {
    const { result } = await listoConCopiaReal();
    act(() => {
      window.history.pushState(null, "", "/?eps=sura");
      window.dispatchEvent(new PopStateEvent("popstate"));
    });
    await avanzar(0);
    expect(result.current.seleccion).toEqual(["sura"]);
    expect(comparaciones[0].url).toBe(C("sura"));
  });

  it("la comparación nunca se guarda en localStorage (RF-17)", async () => {
    const { result } = await listoConCopiaReal();
    act(() => result.current.alternarEps("savia"));
    await avanzar(0);
    await resolverComparacion(0, respuestaJson(panoramaComparacion({ eps: ["savia"], titulo: "T" })));
    expect(localStorage.length).toBe(1);
    expect(localStorage.getItem(CLAVE)).toBe(JSON.stringify(panoramaCompleto));
  });

  it("sin back, marcar no hace nada (RF-18)", async () => {
    saludResponde = false;
    localStorage.setItem(CLAVE, JSON.stringify(panoramaCompleto));
    const { result } = montar();
    await avanzar(0);
    act(() => result.current.alternarEps("savia"));
    await avanzar(0);
    expect(window.location.search).toBe("");
    expect(comparaciones).toHaveLength(0);
  });

  it("respeta el orden de la URL (RF-9)", async () => {
    window.history.replaceState(null, "", "/?eps=sura,savia");
    await listoConCopiaReal();
    await avanzar(0);
    expect(comparaciones[0].url).toBe(C("sura,savia"));
  });

  it("la actualización de la copia no repite la comparación (caso límite, D-P3)", async () => {
    versionSalud = "2026-07";
    window.history.replaceState(null, "", "/");
    const { result } = await listoConCopiaReal();
    act(() => result.current.alternarEps("savia"));
    await avanzar(0);
    await resolverComparacion(0, respuestaJson(panoramaComparacion({ eps: ["savia"], titulo: "T1" })));
    act(() => result.current.elegirSemestre("2025-S2"));
    await avanzar(0);
    await resolverComparacion(1, respuestaJson(panoramaComparacion({ eps: ["savia"], titulo: "T2", semestre: "2025-S2" })));
    resolverActualizacion?.(respuestaJson(variantePanorama({ semestre: "2025-S2", datosHasta: "2026-07" })));
    await avanzar(0);
    expect(comparaciones).toHaveLength(2);
    expect(result.current.fase).toBe("comparacion");
    expect(result.current.titulo).toBe("T2");
  });
});
