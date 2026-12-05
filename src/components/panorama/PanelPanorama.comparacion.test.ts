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
function grupoEps(): HTMLElement {
  return screen.getByRole("group", { name: "Comparar EPS" });
}
function pildora(nombre: string): HTMLButtonElement {
  const b = within(grupoEps()).getByRole("button", { name: nombre });
  if (!(b instanceof HTMLButtonElement)) throw new Error("no es botón");
  return b;
}

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout", "setInterval", "clearInterval", "Date", "performance"] });
  vi.stubEnv("NEXT_PUBLIC_API_URL", BASE);
  versionSalud = "2026-06";
  comparaciones = [];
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
  document.documentElement.style.overflow = "";
});

describe("PanelPanorama: píldoras de EPS", () => {
  it("a. sin back: seis píldoras deshabilitadas y el texto SIN (RF-17, RF-20)", async () => {
    vi.stubEnv("NEXT_PUBLIC_API_URL", "");
    render(createElement(PanelPanorama));
    await avanzar(0);
    const botones = within(grupoEps()).getAllByRole("button");
    expect(botones.map((b) => b.textContent)).toEqual(["Coosalud", "Nueva EPS", "Savia Salud", "Sanitas", "Salud Total", "EPS Sura"]);
    for (const b of botones) {
      expect(b).toHaveProperty("disabled", true);
      expect(b.getAttribute("aria-pressed")).toBe("false");
    }
    expect(screen.getAllByText(TEXTO_AYUDA_SIN_SELECCION)).toHaveLength(1);
    expect(screen.queryByText(TEXTO_AYUDA_CON_SELECCION)).toBeNull();
  });

  it("b. /?eps=savia sin back: píldora presionada y deshabilitada, texto CON y Medellín", async () => {
    vi.stubEnv("NEXT_PUBLIC_API_URL", "");
    localStorage.setItem(CLAVE, JSON.stringify(panoramaCompleto));
    window.history.replaceState(null, "", "/?eps=savia");
    render(createElement(PanelPanorama));
    await avanzar(0);
    expect(pildora("Savia Salud").getAttribute("aria-pressed")).toBe("true");
    expect(pildora("Savia Salud").disabled).toBe(true);
    expect(screen.getAllByText(TEXTO_AYUDA_CON_SELECCION)).toHaveLength(1);
    expect(screen.queryByText(TEXTO_AYUDA_SIN_SELECCION)).toBeNull();
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Todo Medellín");
  });

  it("c. pulsar una píldora muestra la comparación con su carga y su región de estado (RF-18)", async () => {
    localStorage.setItem(CLAVE, JSON.stringify(panoramaCompleto));
    const { container } = render(createElement(PanelPanorama));
    await avanzar(0);
    fireEvent.click(pildora("Savia Salud"));
    await avanzar(0);
    expect(window.location.search).toBe("?eps=savia");
    expect(container.querySelector('[aria-busy="true"]')).not.toBeNull();
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Comparación de EPS");
    expect(screen.getByRole("status").textContent).toBe("Cargando comparación");
    await resolverUltima(respuestaJson(panoramaComparacion({ eps: ["savia"], titulo: "Comparación de 1 EPS" })));
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Comparación de 1 EPS");
    expect(screen.getByRole("status").textContent).toBe("Comparación lista");
    expect(screen.getByText("Prueba: comparación en 2026-S1.").textContent).toBe("Prueba: comparación en 2026-S1.");
    expect(pildora("Savia Salud").getAttribute("aria-pressed")).toBe("true");
  });

  it("d. un error muestra el mensaje con Reintentar y reintenta", async () => {
    localStorage.setItem(CLAVE, JSON.stringify(panoramaCompleto));
    render(createElement(PanelPanorama));
    await avanzar(0);
    fireEvent.click(pildora("Savia Salud"));
    await avanzar(0);
    await resolverUltima(respuestaJson({ type: "x", title: "x", status: 500 }, 500));
    expect(screen.getByText(TEXTO_ERROR_COMPARACION).textContent).toBe(TEXTO_ERROR_COMPARACION);
    expect(screen.getByRole("status").textContent).toBe("No pudimos cargar la comparación");
    expect(pildora("Savia Salud").disabled).toBe(false);
    fireEvent.click(screen.getByRole("button", { name: "Reintentar" }));
    await avanzar(0);
    expect(comparaciones).toHaveLength(2);
    expect(comparaciones[1].url).toBe(comparaciones[0].url);
  });

  it("e. quitar la última vuelve a Medellín (RF-18)", async () => {
    window.history.replaceState(null, "", "/?eps=sura");
    localStorage.setItem(CLAVE, JSON.stringify(panoramaCompleto));
    render(createElement(PanelPanorama));
    await avanzar(0);
    await resolverUltima(respuestaJson(panoramaComparacion({ eps: ["sura"], titulo: "1 EPS" })));
    fireEvent.click(pildora("EPS Sura"));
    await avanzar(0);
    expect(window.location.search).toBe("");
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Todo Medellín");
    expect(comparaciones).toHaveLength(1);
  });

  it("f. seis EPS: todas presionadas y la petición lleva los seis ids", async () => {
    window.history.replaceState(null, "", "/?eps=coosalud,nueva-eps,savia,sanitas,salud-total,sura");
    localStorage.setItem(CLAVE, JSON.stringify(panoramaCompleto));
    render(createElement(PanelPanorama));
    await avanzar(0);
    const botones = within(grupoEps()).getAllByRole("button");
    expect(botones).toHaveLength(6);
    for (const b of botones) expect(b.getAttribute("aria-pressed")).toBe("true");
    expect(comparaciones[0].url).toContain("eps=coosalud,nueva-eps,savia,sanitas,salud-total,sura");
  });

  it("g. sin barra lateral ni panel inferior (RF-21)", async () => {
    vi.stubEnv("NEXT_PUBLIC_API_URL", "");
    localStorage.setItem(CLAVE, JSON.stringify(panoramaCompleto));
    window.history.replaceState(null, "", "/?eps=savia");
    const { container } = render(createElement(PanelPanorama));
    await avanzar(0);
    expect(container.querySelector("dialog")).toBeNull();
    expect(container.querySelector('[data-zona="barra-lateral"]')).toBeNull();
    expect(container.querySelector('[aria-label^="Quitar "]')).toBeNull();
  });

  it("h. el grupo es role=group y los puntos de color están ocultos (RF-17)", async () => {
    render(createElement(PanelPanorama));
    await avanzar(0);
    expect(grupoEps().getAttribute("role")).toBe("group");
    const puntos = Array.from(grupoEps().querySelectorAll<HTMLElement>("span[style*='background-color']"));
    expect(puntos.length).toBeGreaterThan(0);
    for (const m of puntos) expect(m.getAttribute("aria-hidden")).toBe("true");
  });
});
