import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { Activity, createElement, type ReactElement } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { PanelPanorama } from "@/components/panorama/PanelPanorama";
import { reiniciarParaPruebas } from "@/lib/estado-back";
import { panoramaCompleto, panoramaComparacion } from "@/test/panorama-completo.test.datos";

const BASE = "https://x/api/v1";
const CLAVE = "mieps:medellin";

interface Peticion {
  readonly url: string;
  readonly signal: AbortSignal | undefined;
  readonly resolver: (respuesta: Response) => void;
}

let comparaciones: Peticion[] = [];
const fetchFalso = vi.fn<typeof fetch>();

function respuestaJson(cuerpo: unknown, estado = 200): Response {
  return new Response(JSON.stringify(cuerpo), { status: estado, headers: { "Content-Type": "application/json" } });
}
function salud(datosHasta: string): Response {
  return respuestaJson({ data: { estado: "ok", datosHasta }, meta: { datosHasta } });
}
function C(eps: string): string {
  return `${BASE}/panorama/comparacion?eps=${eps}`;
}
function enrutador(url: RequestInfo | URL, init?: RequestInit): Promise<Response> {
  const texto = String(url);
  if (texto.endsWith("/salud")) return Promise.resolve(salud("2026-06"));
  if (texto.includes("/panorama/comparacion?")) {
    return new Promise((resolver, rechazar) => {
      comparaciones.push({ url: texto, signal: init?.signal ?? undefined, resolver });
      init?.signal?.addEventListener("abort", () => rechazar(new DOMException("Abortada", "AbortError")));
    });
  }
  return new Promise((_resolver, rechazar) => {
    init?.signal?.addEventListener("abort", () => rechazar(new DOMException("Abortada", "AbortError")));
  });
}
async function avanzar(ms: number): Promise<void> {
  await act(async () => {
    await vi.advanceTimersByTimeAsync(ms);
    for (let i = 0; i < 5; i += 1) await vi.advanceTimersByTimeAsync(0);
  });
}
async function resolverUltima(cuerpo: Response): Promise<void> {
  comparaciones[comparaciones.length - 1].resolver(cuerpo);
  await avanzar(0);
}
// Navegación de Next: escribe el historial sin evento, dentro de useInsertionEffect (simulado con pushState y una microtarea).
async function navegarNext(url: string): Promise<void> {
  await act(async () => {
    window.history.pushState({ __NA: true }, "", url);
    await Promise.resolve();
  });
  await avanzar(0);
}
// Atrás y Adelante del navegador: pushState sin __NA y un popstate.
async function atrasAdelante(url: string): Promise<void> {
  await act(async () => {
    window.history.pushState(null, "", url);
    window.dispatchEvent(new PopStateEvent("popstate"));
  });
  await avanzar(0);
}
// La página dentro de <Activity>, como la monta Next con cacheComponents.
function vistaActiva(modo: "visible" | "hidden"): ReactElement {
  const hijo = createElement(PanelPanorama);
  const propiedades = { mode: modo, children: hijo };
  return createElement(Activity, propiedades);
}
function h1(): string | null {
  return screen.getByRole("heading", { level: 1 }).textContent;
}
function hayQuitar(): boolean {
  return document.querySelector('[aria-label^="Quitar "]') !== null;
}
function casillaSavia(contenedor: HTMLElement): HTMLInputElement {
  const casilla = within(contenedor.querySelector<HTMLElement>('[data-zona="barra-lateral"]') ?? contenedor).getByRole("checkbox", { name: "Savia Salud" });
  if (!(casilla instanceof HTMLInputElement)) throw new Error("La casilla de Savia no es un input");
  return casilla;
}

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout", "setInterval", "clearInterval", "Date", "performance"] });
  vi.stubEnv("NEXT_PUBLIC_API_URL", BASE);
  comparaciones = [];
  fetchFalso.mockReset();
  fetchFalso.mockImplementation(enrutador);
  vi.stubGlobal("fetch", fetchFalso);
  vi.stubGlobal("matchMedia", () => ({ matches: false, addEventListener: () => undefined, removeEventListener: () => undefined }));
  localStorage.setItem(CLAVE, JSON.stringify(panoramaCompleto));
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

describe("PanelPanorama: navegación de Next y del navegador (B-1)", () => {
  it("N-1: el enlace a / desde /?eps=savia limpia la selección y muestra Medellín (RF-16, RF-11)", async () => {
    window.history.replaceState(null, "", "/?eps=savia");
    const { container } = render(createElement(PanelPanorama));
    await avanzar(0);
    await resolverUltima(respuestaJson(panoramaComparacion({ eps: ["savia"], titulo: "Comparación de 1 EPS" })));
    expect(h1()).toBe("Comparación de 1 EPS");
    await navegarNext("/");
    expect(h1()).toBe("Todo Medellín");
    expect(hayQuitar()).toBe(false);
    expect(casillaSavia(container).checked).toBe(false);
    expect(comparaciones).toHaveLength(1);
  });

  it("N-2: Atrás y Adelante vuelven a pedir la comparación y a mostrar Medellín (RF-16)", async () => {
    window.history.replaceState(null, "", "/?eps=savia");
    render(createElement(PanelPanorama));
    await avanzar(0);
    await resolverUltima(respuestaJson(panoramaComparacion({ eps: ["savia"], titulo: "Comparación de 1 EPS" })));
    await navegarNext("/");
    await atrasAdelante("/?eps=savia");
    expect(comparaciones[1].url).toBe(C("savia"));
    expect(h1()).toBe("Comparación de EPS");
    await resolverUltima(respuestaJson(panoramaComparacion({ eps: ["savia"], titulo: "Comparación de 1 EPS" })));
    expect(h1()).toBe("Comparación de 1 EPS");
    await atrasAdelante("/");
    expect(h1()).toBe("Todo Medellín");
  });

  it("N-3: ida y vuelta a /sobre con la página oculta no repite la comparación (B-1, D-P11)", async () => {
    window.history.replaceState(null, "", "/?eps=savia");
    const { container, rerender } = render(vistaActiva("visible"));
    await avanzar(0);
    await resolverUltima(respuestaJson(panoramaComparacion({ eps: ["savia"], titulo: "Comparación de 1 EPS" })));
    rerender(vistaActiva("hidden"));
    await navegarNext("/sobre");
    await navegarNext("/?eps=savia");
    rerender(vistaActiva("visible"));
    await avanzar(0);
    expect(h1()).toBe("Comparación de 1 EPS");
    expect(within(container).getAllByText("Savia Salud").length).toBeGreaterThan(0);
    expect(container.querySelector('[aria-busy="true"]')).toBeNull();
    expect(comparaciones).toHaveLength(1);
  });

  it("N-4: volver a / desde /sobre muestra Medellín sin etiquetas y sin pedir nada (B-1)", async () => {
    window.history.replaceState(null, "", "/?eps=savia");
    const { rerender } = render(vistaActiva("visible"));
    await avanzar(0);
    await resolverUltima(respuestaJson(panoramaComparacion({ eps: ["savia"], titulo: "Comparación de 1 EPS" })));
    rerender(vistaActiva("hidden"));
    await navegarNext("/sobre");
    await navegarNext("/");
    rerender(vistaActiva("visible"));
    await avanzar(0);
    expect(h1()).toBe("Todo Medellín");
    expect(hayQuitar()).toBe(false);
    expect(comparaciones).toHaveLength(1);
  });

  it("N-5: el semestre elegido sobrevive a /sobre y vuelta sin repetir la petición", async () => {
    window.history.replaceState(null, "", "/?eps=savia");
    const { rerender } = render(vistaActiva("visible"));
    await avanzar(0);
    await resolverUltima(respuestaJson(panoramaComparacion({ eps: ["savia"], titulo: "Comparación de 1 EPS" })));
    fireEvent.change(screen.getByRole("combobox"), { target: { value: "2025-S1" } });
    await avanzar(0);
    await resolverUltima(respuestaJson(panoramaComparacion({ eps: ["savia"], titulo: "T", semestre: "2025-S1" })));
    rerender(vistaActiva("hidden"));
    await navegarNext("/sobre");
    await navegarNext("/?eps=savia");
    rerender(vistaActiva("visible"));
    await avanzar(0);
    expect(screen.getByRole<HTMLSelectElement>("combobox").value).toBe("2025-S1");
    expect(h1()).toBe("T");
    expect(comparaciones).toHaveLength(2);
  });

  it("N-6: todas las peticiones de la página van al back y ninguna a otra ruta", async () => {
    window.history.replaceState(null, "", "/?eps=savia");
    const { rerender } = render(vistaActiva("visible"));
    await avanzar(0);
    await navegarNext("/");
    await atrasAdelante("/?eps=savia");
    rerender(vistaActiva("hidden"));
    await navegarNext("/sobre");
    const urls = fetchFalso.mock.calls.map((llamada) => String(llamada[0]));
    expect(urls.length).toBeGreaterThan(0);
    expect(urls.every((u) => u.startsWith(BASE))).toBe(true);
  });
});
