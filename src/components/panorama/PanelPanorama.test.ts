import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { createElement } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { PanelPanorama } from "@/components/panorama/PanelPanorama";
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
  if (texto.endsWith("/salud")) return saludResponde ? Promise.resolve(salud(versionSalud)) : nuncaResponde(url, init);
  if (texto === `${BASE}/panorama/medellin`) {
    return new Promise((resolver) => {
      resolverActualizacion = resolver;
    });
  }
  if (texto.includes("/panorama/medellin?semestre=")) {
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
function estadoVisible(): string {
  return screen.getByRole("status").textContent ?? "";
}

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout", "setInterval", "clearInterval", "Date", "performance"] });
  vi.stubEnv("NEXT_PUBLIC_API_URL", BASE);
  versionSalud = "2026-06";
  saludResponde = true;
  semestres = [];
  resolverActualizacion = null;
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

describe("PanelPanorama en el navegador", () => {
  it("sin URL y sin copia: sin aviso de ejemplo, con aviso de conexión, selector deshabilitado y la fuente normal (RF-22, RF-48)", async () => {
    vi.stubEnv("NEXT_PUBLIC_API_URL", "");
    render(createElement(PanelPanorama));
    await avanzar(0);
    expect(screen.queryByText(/Estas cifras son de ejemplo/)).toBeNull();
    expect(screen.queryByText("Cifras de ejemplo, no son datos reales")).toBeNull();
    expect(screen.getByText(/^No pudimos conectar con los datos\. Ves la última copia guardada \(datos hasta /)).toBeTruthy();
    expect(screen.getByText("Podrás cambiar de semestre cuando conectemos con los datos.")).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Reintentar" })).toBeNull();
    expect(screen.getByRole<HTMLSelectElement>("combobox").disabled).toBe(true);
    expect(screen.getAllByText("Fuente: Supersalud y ADRES · Semestre 2026-S1")).toHaveLength(4);
  });

  it("sin URL y sin copia muestra el Medellín real del respaldo, sin marcas de origen (RF-21, RF-48)", async () => {
    vi.stubEnv("NEXT_PUBLIC_API_URL", "");
    render(createElement(PanelPanorama));
    await avanzar(0);
    expect(screen.getByText("No pudimos conectar con los datos. Ves la última copia guardada (datos hasta 2026-06).")).toBeTruthy();
    expect(screen.getByRole("link", { name: "6. EPS Sura, ver ficha" })).toBeTruthy();
    expect(screen.queryAllByText("No hay datos para este semestre.")).toHaveLength(0);
    expect(document.body.textContent).not.toContain("ejemplo");
  });

  it("con copia real, el aviso de ejemplo nunca entra al DOM y se ve el panorama guardado (RF-8, RF-32, RF-34)", async () => {
    vi.stubEnv("NEXT_PUBLIC_API_URL", "");
    localStorage.setItem(CLAVE, JSON.stringify(panoramaCompleto));
    const textos: string[] = [];
    const registrar = (registros: MutationRecord[]): void => {
      for (const r of registros) {
        const nodos = r.type === "characterData" ? [r.target] : Array.from(r.addedNodes);
        for (const n of nodos) textos.push(n.textContent ?? "");
      }
    };
    const observador = new MutationObserver(registrar);
    observador.observe(document.body, { childList: true, subtree: true, characterData: true });
    render(createElement(PanelPanorama));
    await avanzar(0);
    registrar(observador.takeRecords());
    observador.disconnect();
    expect(textos.some((t) => t.includes("de ejemplo"))).toBe(false);
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Todo Medellín");
    expect(screen.getByText("Prueba: resumen del panorama de 2026-S1.")).toBeTruthy();
    expect(screen.getAllByRole("heading", { level: 2 }).map((h) => h.textContent)).toEqual(["¿Qué EPS recibe más reclamos?", "Mes a mes", "¿Por qué reclama la gente?", "¿Qué tan urgentes son?"]);
    const sura = screen.getByRole("link", { name: "6. Sura, ver ficha" }).closest("li");
    expect(sura?.textContent).toContain("menos de 5 reclamos");
    const trato = screen.getByText("Trato del personal de salud").closest("li");
    expect(trato?.textContent).toContain("menos de 5 reclamos");
    expect(screen.getAllByText("Fuente: Supersalud y ADRES · Semestre 2026-S1").length).toBeGreaterThan(0);
    expect(screen.getByText("No pudimos conectar con los datos. Ves la última copia guardada (datos hasta 2026-06).")).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Reintentar" })).toBeNull();
  });

  it("hay exactamente una región de estado vacía al montar (RF-13)", async () => {
    vi.stubEnv("NEXT_PUBLIC_API_URL", "");
    render(createElement(PanelPanorama));
    await avanzar(0);
    expect(screen.getAllByRole("status")).toHaveLength(1);
    expect(estadoVisible()).toBe("");
  });

  it("muestra el contador de conexión y no lo anuncia (RF-12, RF-14)", async () => {
    localStorage.setItem(CLAVE, JSON.stringify(panoramaCompleto));
    saludResponde = false;
    render(createElement(PanelPanorama));
    await avanzar(0);
    expect(screen.getByText("Conectando con los datos… 0 s")).toBeTruthy();
    await avanzar(3000);
    expect(screen.getByText("Conectando con los datos… 3 s")).toBeTruthy();
    expect(estadoVisible()).toBe("");
  });

  it("tras 90 s ofrece Reintentar, y al pulsarlo vuelve a conectar y lo anuncia (RF-16 a RF-18)", async () => {
    localStorage.setItem(CLAVE, JSON.stringify(panoramaCompleto));
    saludResponde = false;
    render(createElement(PanelPanorama));
    await avanzar(0);
    await avanzar(90_000);
    expect(estadoVisible()).toBe("No pudimos conectar");
    const boton = screen.getByRole("button", { name: "Reintentar" });
    fireEvent.click(boton);
    await avanzar(0);
    expect(screen.getByText("Conectando con los datos… 0 s")).toBeTruthy();
    expect(estadoVisible()).toBe("Conectando con los datos");
  });

  it("con el back listo quita el aviso de conexión y anuncia la conexión, con el selector habilitado (RF-14, RF-15, RF-21)", async () => {
    localStorage.setItem(CLAVE, JSON.stringify(panoramaCompleto));
    render(createElement(PanelPanorama));
    await avanzar(0);
    expect(screen.queryByText(/^Conectando/)).toBeNull();
    expect(estadoVisible()).toBe("Conectado con los datos");
    expect((screen.getByRole("combobox") as HTMLSelectElement).disabled).toBe(false);
  });

  it("elegir semestre muestra el esqueleto sin cifras previas y luego el error con Reintentar (RF-28, RF-29)", async () => {
    localStorage.setItem(CLAVE, JSON.stringify(panoramaCompleto));
    const { container } = render(createElement(PanelPanorama));
    await avanzar(0);
    fireEvent.change(screen.getByRole("combobox"), { target: { value: "2025-S1" } });
    expect(container.querySelector('[aria-busy="true"]')).not.toBeNull();
    expect(container.textContent).not.toContain("319,4");
    semestres[0].resolver(new Response("{}", { status: 503, headers: { "Content-Type": "application/problem+json" } }));
    await avanzar(0);
    expect(screen.getByText("No pudimos cargar el semestre 2025-S1.")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Reintentar" })).toBeTruthy();
    expect((screen.getByRole("combobox") as HTMLSelectElement).disabled).toBe(false);
  });

  it("copia nueva con el semestre elegido vuelve a dibujar la copia (RF-26, RF-9)", async () => {
    versionSalud = "2026-07";
    localStorage.setItem(CLAVE, JSON.stringify(panoramaCompleto));
    render(createElement(PanelPanorama));
    await avanzar(0);
    fireEvent.change(screen.getByRole("combobox"), { target: { value: "2025-S2" } });
    act(() => {
      resolverActualizacion?.(respuestaJson(variantePanorama({ semestre: "2025-S2", datosHasta: "2026-07" })));
    });
    await avanzar(0);
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Todo Medellín");
    expect(screen.getByText("Prueba: resumen del panorama de 2025-S2.")).toBeTruthy();
    expect(semestres[0].signal?.aborted).toBe(true);
  });

  it("el selector muestra la etiqueta de cada semestre y pide con su código (RF-45 de la 002)", async () => {
    localStorage.setItem(CLAVE, JSON.stringify(panoramaCompleto));
    render(createElement(PanelPanorama));
    await avanzar(0);
    const select = screen.getByRole<HTMLSelectElement>("combobox");
    expect(Array.from(select.options).map((o) => [o.value, o.textContent])).toEqual([
      ["2026-S1", "Primer semestre de 2026"],
      ["2025-S2", "Segundo semestre de 2025"],
      ["2025-S1", "Primer semestre de 2025"],
    ]);
    fireEvent.change(select, { target: { value: "2025-S1" } });
    expect(semestres[0].url).toBe(`${BASE}/panorama/medellin?semestre=2025-S1`);
  });
});
