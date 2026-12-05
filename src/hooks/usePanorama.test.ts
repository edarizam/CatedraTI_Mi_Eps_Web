import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { usePanorama, type VistaPanorama } from "@/hooks/usePanorama";
import { reiniciarParaPruebas } from "@/lib/estado-back";
import { panoramaCompleto, variantePanorama } from "@/test/panorama-completo.test.datos";

const BASE = "https://x/api/v1";
const CLAVE = "mieps:medellin";

interface PeticionSemestre {
  readonly url: string;
  readonly signal: AbortSignal | undefined;
  readonly resolver: (respuesta: Response) => void;
}

let versionSalud = "2026-06";
let saludResponde = true;
let semestres: PeticionSemestre[] = [];
let resolverActualizacion: ((respuesta: Response) => void) | null = null;
let falloSemestre: ((init?: RequestInit) => Promise<Response>) | null = null;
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
function enrutador(url: RequestInfo | URL, init?: RequestInit): Promise<Response> {
  const texto = String(url);
  urlsPedidas.push(texto);
  if (texto.endsWith("/salud")) {
    return saludResponde ? Promise.resolve(salud(versionSalud)) : nuncaResponde(url, init);
  }
  if (texto === `${BASE}/panorama/medellin`) {
    return new Promise((resolver) => {
      resolverActualizacion = resolver;
    });
  }
  if (texto.includes("/panorama/medellin?semestre=")) {
    if (falloSemestre !== null) return falloSemestre(init);
    return new Promise((resolver, rechazar) => {
      semestres.push({ url: texto, signal: init?.signal ?? undefined, resolver });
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
function montar() {
  const vistas: VistaPanorama[] = [];
  const resultado = renderHook(() => {
    const v = usePanorama();
    vistas.push(v);
    return v;
  });
  return { ...resultado, vistas };
}
function urlsSemestre(): string[] {
  return urlsPedidas.filter((u) => u.includes("?semestre="));
}

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout", "setInterval", "clearInterval", "Date", "performance"] });
  vi.stubEnv("NEXT_PUBLIC_API_URL", BASE);
  versionSalud = "2026-06";
  saludResponde = true;
  semestres = [];
  resolverActualizacion = null;
  falloSemestre = null;
  urlsPedidas = [];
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

async function listoConActualizacionPendiente(): Promise<ReturnType<typeof montar>> {
  versionSalud = "2026-07";
  return listoConCopiaReal();
}

async function listoConCopiaReal(): Promise<ReturnType<typeof montar>> {
  localStorage.setItem(CLAVE, JSON.stringify(panoramaCompleto));
  const m = montar();
  await avanzar(0);
  return m;
}

describe("usePanorama: copia en uso", () => {
  it("el primer render no tiene copia leída aunque haya copia guardada (RNF-4)", () => {
    vi.stubEnv("NEXT_PUBLIC_API_URL", "");
    localStorage.setItem(CLAVE, JSON.stringify(panoramaCompleto));
    const { vistas } = montar();
    expect(vistas[0].copiaLeida).toBe(false);
  });

  it("con copia real dibuja la copia sin pedir el panorama (RF-7, RF-8)", async () => {
    vi.stubEnv("NEXT_PUBLIC_API_URL", "");
    localStorage.setItem(CLAVE, JSON.stringify(panoramaCompleto));
    const { result, vistas } = montar();
    await avanzar(0);
    expect(result.current.copiaLeida).toBe(true);
    expect(result.current.panoramaMostrado?.meta.datosHasta).toBe("2026-06");
    expect(result.current.fase).toBe("copia");
    const conEjemplo = vistas.filter((v) => v.copiaLeida && v.copiaMedellin.meta.datosHasta === "ejemplo");
    expect(conEjemplo).toHaveLength(0);
    expect(fetchFalso).not.toHaveBeenCalled();
  });

  it("sin copia guardada y sin URL usa el respaldo, sin selector ni reintento (RF-48)", () => {
    vi.stubEnv("NEXT_PUBLIC_API_URL", "");
    const { result } = montar();
    expect(result.current.selectorHabilitado).toBe(false);
    expect(result.current.puedeReintentarConexion).toBe(false);
    expect(result.current.estado).toBe("sin-conexion");
  });

  it("con URL y /salud sin respuesta el selector sigue deshabilitado (RF-21)", async () => {
    saludResponde = false;
    const { result } = await listoConCopiaReal();
    expect(result.current.estado).toBe("conectando");
    expect(result.current.selectorHabilitado).toBe(false);
  });

  it("listo con copia real habilita el selector con sus opciones (RF-20, RF-21)", async () => {
    const { result } = await listoConCopiaReal();
    expect(result.current.estado).toBe("listo");
    expect(result.current.selectorHabilitado).toBe(true);
    expect(result.current.opcionesSemestre).toEqual([
      { codigo: "2026-S1", etiqueta: "Primer semestre de 2026" },
      { codigo: "2025-S2", etiqueta: "Segundo semestre de 2025" },
      { codigo: "2025-S1", etiqueta: "Primer semestre de 2025" },
    ]);
    expect(result.current.semestreSeleccionado).toBe("2026-S1");
  });
});

describe("usePanorama: semestre elegido", () => {
  it("pide el semestre, muestra carga y luego el panorama (RF-22, RF-28)", async () => {
    const { result } = await listoConCopiaReal();
    act(() => result.current.elegirSemestre("2025-S1"));
    expect(urlsSemestre()).toEqual([`${BASE}/panorama/medellin?semestre=2025-S1`]);
    expect(result.current.fase).toBe("cargando");
    expect(result.current.panoramaMostrado).toBeNull();
    expect(result.current.semestreSeleccionado).toBe("2025-S1");
    semestres[0].resolver(respuestaJson(variantePanorama({ semestre: "2025-S1" })));
    await avanzar(0);
    expect(result.current.fase).toBe("semestre");
    expect(result.current.panoramaMostrado?.data.semestre).toBe("2025-S1");
  });

  it("volver al semestre de la copia cancela la petición y no pide (RF-23)", async () => {
    const { result } = await listoConCopiaReal();
    act(() => result.current.elegirSemestre("2025-S1"));
    act(() => result.current.elegirSemestre("2026-S1"));
    expect(semestres[0].signal?.aborted).toBe(true);
    expect(result.current.fase).toBe("copia");
    expect(urlsSemestre().filter((u) => u.includes("semestre=2026-S1"))).toHaveLength(0);
  });

  it("dos elecciones seguidas solo dibujan la última, aunque respondan en orden inverso (RF-24, RF-31)", async () => {
    const { result, vistas } = await listoConCopiaReal();
    act(() => result.current.elegirSemestre("2025-S1"));
    act(() => result.current.elegirSemestre("2025-S2"));
    expect(semestres[0].signal?.aborted).toBe(true);
    semestres[1].resolver(respuestaJson(variantePanorama({ semestre: "2025-S2" })));
    semestres[0].resolver(respuestaJson(variantePanorama({ semestre: "2025-S1" })));
    await avanzar(0);
    expect(result.current.panoramaMostrado?.data.semestre).toBe("2025-S2");
    expect(vistas.some((v) => v.fase === "error")).toBe(false);
  });

  it.each([
    ["503 application/problem+json", () => Promise.resolve(new Response(JSON.stringify({ titulo: "x" }), { status: 503, headers: { "Content-Type": "application/problem+json" } }))],
    ["sin red", () => Promise.reject(new TypeError("fallo de red"))],
    ["respuesta que no es JSON", () => Promise.resolve(new Response("no es json", { status: 200 }))],
    ["JSON con forma inválida", () => Promise.resolve(respuestaJson({}))],
    ["tiempo agotado", (init?: RequestInit) => nuncaResponde(BASE, init)],
  ])("error del semestre por %s muestra el error y deja el selector habilitado (RF-29)", async (_nombre, fallo) => {
    const { result } = await listoConCopiaReal();
    falloSemestre = fallo;
    act(() => result.current.elegirSemestre("2025-S1"));
    await avanzar(10_000);
    expect(result.current.fase).toBe("error");
    expect(result.current.panoramaMostrado).toBeNull();
    expect(result.current.selectorHabilitado).toBe(true);
  });

  it("reintentar del error repite la misma petición (RF-30)", async () => {
    const { result } = await listoConCopiaReal();
    falloSemestre = () => Promise.resolve(new Response("{}", { status: 503, headers: { "Content-Type": "application/problem+json" } }));
    act(() => result.current.elegirSemestre("2025-S1"));
    await avanzar(0);
    expect(result.current.fase).toBe("error");
    falloSemestre = null;
    act(() => result.current.reintentarPeticion());
    await avanzar(0);
    expect(urlsSemestre()).toEqual([`${BASE}/panorama/medellin?semestre=2025-S1`, `${BASE}/panorama/medellin?semestre=2025-S1`]);
    expect(result.current.fase).toBe("cargando");
  });

  it("copia nueva con el semestre elegido descarta y cancela (RF-26)", async () => {
    const { result } = await listoConActualizacionPendiente();
    act(() => result.current.elegirSemestre("2025-S2"));
    expect(resolverActualizacion).not.toBeNull();
    act(() => {
      resolverActualizacion?.(respuestaJson(variantePanorama({ semestre: "2025-S2", datosHasta: "2026-07" })));
    });
    await avanzar(0);
    expect(result.current.fase).toBe("copia");
    expect(result.current.semestreSeleccionado).toBe("2025-S2");
    expect(result.current.panoramaMostrado?.meta.datosHasta).toBe("2026-07");
    expect(semestres[0].signal?.aborted).toBe(true);
  });

  it("copia nueva con otro semestre conserva el elegido aunque no esté en las opciones (RF-27)", async () => {
    const { result } = await listoConActualizacionPendiente();
    act(() => result.current.elegirSemestre("2025-S2"));
    semestres[0].resolver(respuestaJson(variantePanorama({ semestre: "2025-S2" })));
    await avanzar(0);
    act(() => {
      resolverActualizacion?.(respuestaJson(variantePanorama({ semestre: "2026-S2", datosHasta: "2026-07", semestresDisponibles: ["2026-S2", "2026-S1"] })));
    });
    await avanzar(0);
    expect(result.current.fase).toBe("semestre");
    expect(result.current.semestreSeleccionado).toBe("2025-S2");
    expect(result.current.opcionesSemestre).toEqual([
      { codigo: "2025-S2", etiqueta: "2025-S2" },
      { codigo: "2026-S2", etiqueta: "Segundo semestre de 2026" },
      { codigo: "2026-S1", etiqueta: "Primer semestre de 2026" },
    ]);
  });

  it("desmontar con la petición en curso la cancela sin error (RF-31)", async () => {
    const { result, unmount } = await listoConCopiaReal();
    act(() => result.current.elegirSemestre("2025-S1"));
    unmount();
    expect(semestres[0].signal?.aborted).toBe(true);
  });

  it("no guarda en el navegador el semestre pedido (RF-25)", async () => {
    const { result } = await listoConCopiaReal();
    act(() => result.current.elegirSemestre("2025-S1"));
    semestres[0].resolver(respuestaJson(variantePanorama({ semestre: "2025-S1" })));
    await avanzar(0);
    expect(localStorage.length).toBe(1);
    expect(localStorage.getItem(CLAVE)).toBe(JSON.stringify(panoramaCompleto));
  });
});
