import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { createElement } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { PanelPanorama } from "@/components/panorama/PanelPanorama";
import { reiniciarParaPruebas } from "@/lib/estado-back";
import { TEXTO_AYUDA_CON_SELECCION, TEXTO_AYUDA_SIN_SELECCION, TEXTO_ERROR_COMPARACION } from "@/lib/panorama-vista";
import { panoramaCompleto, panoramaComparacion } from "@/test/panorama-completo.test.datos";

const BASE = "https://x/api/v1";
const CLAVE = "mieps:medellin";

interface Peticion {
  readonly url: string;
  readonly signal: AbortSignal | undefined;
  readonly resolver: (respuesta: Response) => void;
}

let versionSalud = "2026-06";
let comparaciones: Peticion[] = [];
let media = { matches: false };
let oyenteMedia: (() => void) | null = null;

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
  if (texto.endsWith("/salud")) return Promise.resolve(salud(versionSalud));
  if (texto.includes("/panorama/comparacion?")) {
    return new Promise((resolver, rechazar) => {
      comparaciones.push({ url: texto, signal: init?.signal ?? undefined, resolver });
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
async function resolverUltima(cuerpo: Response): Promise<void> {
  comparaciones[comparaciones.length - 1].resolver(cuerpo);
  await avanzar(0);
}
function zona(contenedor: HTMLElement, nombre: string): HTMLElement {
  const z = contenedor.querySelector<HTMLElement>(`[data-zona="${nombre}"]`);
  if (z === null) throw new Error(`No hay zona ${nombre}`);
  return z;
}
function estaDeshabilitado(el: Element): boolean {
  return (el instanceof HTMLButtonElement || el instanceof HTMLInputElement) && el.disabled;
}
function estaMarcada(el: Element): boolean {
  return el instanceof HTMLInputElement && el.checked;
}
function dialogo(contenedor: HTMLElement): HTMLDialogElement {
  const d = contenedor.querySelector<HTMLDialogElement>("dialog");
  if (d === null) throw new Error("No hay dialog");
  return d;
}

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout", "setInterval", "clearInterval", "Date", "performance"] });
  vi.stubEnv("NEXT_PUBLIC_API_URL", BASE);
  versionSalud = "2026-06";
  comparaciones = [];
  media = { matches: false };
  oyenteMedia = null;
  fetchFalso.mockReset();
  fetchFalso.mockImplementation(enrutador);
  vi.stubGlobal("fetch", fetchFalso);
  vi.stubGlobal("matchMedia", () => ({
    get matches() {
      return media.matches;
    },
    addEventListener: (_tipo: string, f: () => void) => {
      oyenteMedia = f;
    },
    removeEventListener: () => {
      oyenteMedia = null;
    },
  }));
  HTMLDialogElement.prototype.showModal = function (this: HTMLDialogElement) {
    this.setAttribute("open", "");
  };
  HTMLDialogElement.prototype.close = function (this: HTMLDialogElement) {
    this.removeAttribute("open");
    this.dispatchEvent(new Event("close"));
  };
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
  document.documentElement.style.overflow = "";
});

describe("PanelPanorama: selector de EPS", () => {
  it("sin back muestra las casillas deshabilitadas y el texto de RF-19 (RF-1 a RF-3, RF-18, RF-19)", async () => {
    vi.stubEnv("NEXT_PUBLIC_API_URL", "");
    const { container } = render(createElement(PanelPanorama));
    await avanzar(0);
    const barra = within(zona(container, "barra-lateral"));
    const grupo = barra.getByRole("group", { name: "Comparar EPS" });
    const casillas = within(grupo).getAllByRole("checkbox");
    expect(casillas.map((c) => c.closest("label")?.textContent)).toEqual(["Coosalud", "Nueva EPS", "Savia Salud", "Sanitas", "Salud Total", "EPS Sura"]);
    for (const c of casillas) {
      expect(estaDeshabilitado(c)).toBe(true);
      expect(estaMarcada(c)).toBe(false);
    }
    expect(barra.getByText(TEXTO_AYUDA_SIN_SELECCION).textContent).toBe(TEXTO_AYUDA_SIN_SELECCION);
    const celular = within(zona(container, "celular"));
    expect(estaDeshabilitado(celular.getByRole("button", { name: "Comparar EPS" }))).toBe(true);
    expect(celular.getByText(TEXTO_AYUDA_SIN_SELECCION).textContent).toBe(TEXTO_AYUDA_SIN_SELECCION);
    expect(screen.queryByText(TEXTO_AYUDA_CON_SELECCION)).toBeNull();
  });

  it("con selección y sin back muestra etiquetas deshabilitadas y el texto de RF-20 (RF-4, RF-5, RF-20, RF-21a)", async () => {
    vi.stubEnv("NEXT_PUBLIC_API_URL", "");
    localStorage.setItem(CLAVE, JSON.stringify(panoramaCompleto));
    window.history.replaceState(null, "", "/?eps=savia");
    const { container } = render(createElement(PanelPanorama));
    await avanzar(0);
    for (const nombre of ["barra-lateral", "celular"]) {
      const z = within(zona(container, nombre));
      expect(estaDeshabilitado(z.getByRole("button", { name: "Quitar Savia Salud" }))).toBe(true);
      expect(z.getByText(TEXTO_AYUDA_CON_SELECCION).textContent).toBe(TEXTO_AYUDA_CON_SELECCION);
      expect(z.queryByText(TEXTO_AYUDA_SIN_SELECCION)).toBeNull();
    }
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Todo Medellín");
    const casilla = within(zona(container, "barra-lateral")).getByRole("checkbox", { name: "Savia Salud" });
    expect(estaMarcada(casilla)).toBe(true);
  });

  it("marcar una casilla muestra la comparación con su carga y su región de estado (RF-7, RF-10, RF-29, RF-41)", async () => {
    localStorage.setItem(CLAVE, JSON.stringify(panoramaCompleto));
    const { container } = render(createElement(PanelPanorama));
    await avanzar(0);
    fireEvent.click(within(zona(container, "barra-lateral")).getByRole("checkbox", { name: "Savia Salud" }));
    await avanzar(0);
    expect(window.location.search).toBe("?eps=savia");
    expect(container.querySelector('[aria-busy="true"]')).not.toBeNull();
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Comparación de EPS");
    expect(screen.getByRole("status").textContent).toBe("Cargando comparación");
    await resolverUltima(respuestaJson(panoramaComparacion({ eps: ["savia"], titulo: "Comparación de 1 EPS" })));
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Comparación de 1 EPS");
    expect(screen.getByRole("status").textContent).toBe("Comparación lista");
    expect(screen.getByText("Prueba: comparación en 2026-S1.").textContent).toBe("Prueba: comparación en 2026-S1.");
  });

  it("un error muestra el mensaje con Reintentar, deja las casillas activas y reintenta (RF-30, RF-31)", async () => {
    localStorage.setItem(CLAVE, JSON.stringify(panoramaCompleto));
    const { container } = render(createElement(PanelPanorama));
    await avanzar(0);
    fireEvent.click(within(zona(container, "barra-lateral")).getByRole("checkbox", { name: "Savia Salud" }));
    await avanzar(0);
    await resolverUltima(respuestaJson({ type: "x", title: "x", status: 500 }, 500));
    expect(screen.getByText(TEXTO_ERROR_COMPARACION).textContent).toBe(TEXTO_ERROR_COMPARACION);
    expect(screen.getByRole("status").textContent).toBe("No pudimos cargar la comparación");
    expect(estaDeshabilitado(within(zona(container, "barra-lateral")).getByRole("checkbox", { name: "Savia Salud" }))).toBe(false);
    fireEvent.click(screen.getByRole("button", { name: "Reintentar" }));
    await avanzar(0);
    expect(comparaciones).toHaveLength(2);
    expect(comparaciones[1].url).toBe(comparaciones[0].url);
  });

  it("quitar una etiqueta con la X lleva el foco a la siguiente, y a la primera casilla si no quedan (RF-36)", async () => {
    window.history.replaceState(null, "", "/?eps=savia,sura");
    localStorage.setItem(CLAVE, JSON.stringify(panoramaCompleto));
    const { container } = render(createElement(PanelPanorama));
    await avanzar(0);
    await resolverUltima(respuestaJson(panoramaComparacion({ eps: ["savia", "sura"], titulo: "2 EPS" })));
    fireEvent.click(within(zona(container, "barra-lateral")).getByRole("button", { name: "Quitar Savia Salud" }));
    await avanzar(0);
    expect(document.activeElement?.getAttribute("aria-label")).toBe("Quitar EPS Sura");
    fireEvent.click(within(zona(container, "barra-lateral")).getByRole("button", { name: "Quitar EPS Sura" }));
    await avanzar(0);
    expect(document.activeElement).toBe(within(zona(container, "barra-lateral")).getByRole("checkbox", { name: "Coosalud" }));
  });

  it("en celular, quitar la última EPS lleva el foco al botón Comparar EPS (RF-36)", async () => {
    window.history.replaceState(null, "", "/?eps=sura");
    localStorage.setItem(CLAVE, JSON.stringify(panoramaCompleto));
    const { container } = render(createElement(PanelPanorama));
    await avanzar(0);
    await resolverUltima(respuestaJson(panoramaComparacion({ eps: ["sura"], titulo: "1 EPS" })));
    fireEvent.click(within(zona(container, "celular")).getByRole("button", { name: "Quitar EPS Sura" }));
    await avanzar(0);
    expect(document.activeElement).toBe(within(zona(container, "celular")).getByRole("button", { name: "Comparar EPS" }));
  });

  it("el panel inferior abre como diálogo con foco en la primera casilla, bloquea el desplazamiento y cierra con Cerrar (RF-22 a RF-25, D-5)", async () => {
    localStorage.setItem(CLAVE, JSON.stringify(panoramaCompleto));
    const { container } = render(createElement(PanelPanorama));
    await avanzar(0);
    const celular = within(zona(container, "celular"));
    fireEvent.click(celular.getByRole("button", { name: "Comparar EPS" }));
    await avanzar(0);
    const d = dialogo(container);
    expect(d.hasAttribute("open")).toBe(true);
    expect(d.contains(document.activeElement)).toBe(true);
    expect(document.activeElement).toBe(within(d).getByRole("checkbox", { name: "Coosalud" }));
    expect(document.documentElement.style.overflow).toBe("hidden");
    fireEvent.click(within(d).getByRole("checkbox", { name: "Sanitas" }));
    await avanzar(0);
    expect(window.location.search).toBe("?eps=sanitas");
    expect(d.hasAttribute("open")).toBe(true);
    fireEvent.click(within(d).getByRole("button", { name: "Cerrar" }));
    await avanzar(0);
    expect(d.hasAttribute("open")).toBe(false);
    expect(document.activeElement).toBe(celular.getByRole("button", { name: "Comparar EPS" }));
    expect(document.documentElement.style.overflow).toBe("");
  });

  it("al pasar a 1024 px con el panel abierto, el panel se cierra (RF-26)", async () => {
    localStorage.setItem(CLAVE, JSON.stringify(panoramaCompleto));
    const { container } = render(createElement(PanelPanorama));
    await avanzar(0);
    fireEvent.click(within(zona(container, "celular")).getByRole("button", { name: "Comparar EPS" }));
    await avanzar(0);
    media = { matches: true };
    await act(async () => {
      oyenteMedia?.();
    });
    await avanzar(0);
    expect(dialogo(container).hasAttribute("open")).toBe(false);
  });

  it("Escape (evento close) cierra el panel y devuelve el foco al botón (RF-24)", async () => {
    localStorage.setItem(CLAVE, JSON.stringify(panoramaCompleto));
    const { container } = render(createElement(PanelPanorama));
    await avanzar(0);
    fireEvent.click(within(zona(container, "celular")).getByRole("button", { name: "Comparar EPS" }));
    await avanzar(0);
    await act(async () => {
      dialogo(container).dispatchEvent(new Event("close"));
    });
    await avanzar(0);
    expect(document.activeElement?.textContent).toBe("Comparar EPS");
  });

  it("las muestras de color quedan ocultas a la tecnología de apoyo y el grupo se llama Comparar EPS (RF-35)", async () => {
    const { container } = render(createElement(PanelPanorama));
    await avanzar(0);
    const muestras = Array.from(zona(container, "barra-lateral").querySelectorAll<HTMLElement>("[style*='background-color']"));
    expect(muestras.length).toBeGreaterThan(0);
    for (const m of muestras) expect(m.getAttribute("aria-hidden")).toBe("true");
    expect(within(zona(container, "barra-lateral")).getByRole("group", { name: "Comparar EPS" }).tagName).toBe("FIELDSET");
  });
});
