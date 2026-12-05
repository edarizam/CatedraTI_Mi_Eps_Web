import { act, cleanup, fireEvent, render } from "@testing-library/react";
import { createElement } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { PanelFicha } from "@/components/ficha/PanelFicha";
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
    return saludResponde ? Promise.resolve(salud("2026-06")) : nuncaResponde(url, init);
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
async function resolverFicha(indice: number, respuesta: Response): Promise<void> {
  await act(async () => {
    fichas[indice].resolver(respuesta);
  });
  await avanzar(0);
}

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout", "setInterval", "clearInterval", "Date", "performance"] });
  vi.stubEnv("NEXT_PUBLIC_API_URL", BASE);
  fichas = [];
  saludResponde = true;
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

function montarPanel(): ReturnType<typeof render> {
  return render(createElement(PanelFicha, { epsId: "savia" }));
}

describe("PanelFicha: encabezado y estados de conexión", () => {
  it("sin URL muestra título, enlace a comparar, aviso y espera, sin botones (RF-4, RF-5, RF-7, RF-8)", async () => {
    vi.stubEnv("NEXT_PUBLIC_API_URL", "");
    const { container } = montarPanel();
    await avanzar(0);
    expect(container.querySelector("h1")?.textContent).toBe("Savia Salud");
    const comparar = Array.from(container.querySelectorAll("a")).find((a) => a.textContent === "Comparar con otras");
    expect(comparar?.getAttribute("href")).toBe("/?eps=savia");
    const texto = container.textContent ?? "";
    expect(texto).toContain("La ficha aparecerá cuando conectemos con los datos.");
    expect(texto).toContain("No pudimos conectar con los datos.");
    expect(container.querySelectorAll("button")).toHaveLength(0);
    expect(container.querySelector('[aria-busy="true"]')).toBeNull();
  });

  it("con el back dormido muestra el esqueleto con el texto de carga y el contador (RF-6, RF-7)", async () => {
    saludResponde = false;
    const { container } = montarPanel();
    await avanzar(0);
    expect(container.querySelector('[aria-busy="true"]')?.textContent).toContain("Cargando la ficha…");
    expect(container.textContent).toContain("Conectando con los datos…");
  });
});

describe("PanelFicha: ficha cargada", () => {
  it("dibuja el resumen, los cuatro bloques en orden y las líneas de fuente (RF-11, RF-14, RF-15, RF-16)", async () => {
    const { container } = montarPanel();
    await avanzar(0);
    await resolverFicha(0, respuestaJson(fichaCompleta));
    const texto = container.textContent ?? "";
    expect(texto).toContain(fichaCompleta.data.resumen);
    const titulos = Array.from(container.querySelectorAll("h2")).map((h) => h.textContent);
    expect(titulos).toEqual(["Tendencia mensual", "Motivos generales", "Motivos específicos", "Reclamos por nivel de riesgo"]);
    expect(texto).toContain("menos de 5 reclamos");
    expect(texto.split("Fuente: Supersalud y ADRES · Semestre 2026-S1").length - 1).toBe(4);
    expect(texto).not.toContain("Estas cifras son de ejemplo");
    expect(container.querySelector('[aria-busy="true"]')).toBeNull();
  });

  it("un error muestra el aviso y Reintentar repite la petición (RF-12)", async () => {
    const { container } = montarPanel();
    await avanzar(0);
    await resolverFicha(0, respuestaJson({ title: "Error" }, 500));
    expect(container.textContent).toContain("No pudimos cargar la ficha.");
    const boton = Array.from(container.querySelectorAll("button")).find((b) => b.textContent === "Reintentar");
    expect(boton).toBeDefined();
    await act(async () => {
      fireEvent.click(boton as HTMLButtonElement);
    });
    await avanzar(0);
    expect(fichas).toHaveLength(2);
  });

  it("sin motivos específicos lo dice solo en ese bloque (RF-16)", async () => {
    const { container } = montarPanel();
    await avanzar(0);
    await resolverFicha(0, respuestaJson(varianteFicha({ motivosEspecificos: [] })));
    expect((container.textContent ?? "").split("No hay datos para este semestre.").length - 1).toBe(1);
  });

  it("una ficha con datosHasta 'ejemplo' se ve igual que cualquier otra (RF-22 y RF-48 de la 002)", async () => {
    const { container } = montarPanel();
    await avanzar(0);
    await resolverFicha(0, respuestaJson(varianteFicha({ datosHasta: "ejemplo" })));
    const texto = container.textContent ?? "";
    expect(texto).not.toContain("Estas cifras son de ejemplo");
    expect(texto).not.toContain("Cifras de ejemplo");
    expect(texto.split("Fuente: Supersalud y ADRES · Semestre 2026-S1").length - 1).toBe(4);
  });
});
