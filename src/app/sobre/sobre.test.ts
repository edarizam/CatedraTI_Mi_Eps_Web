// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { createElement } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import Sobre from "@/app/sobre/page";
import { reiniciarParaPruebas } from "@/lib/estado-back";

const BASE = "https://x/api/v1";
const fetchFalso = vi.fn<typeof fetch>();
let metadatos: () => Promise<Response>;

function json(cuerpo: unknown, estadoHttp = 200): Response {
  return new Response(JSON.stringify(cuerpo), { status: estadoHttp, headers: { "Content-Type": "application/json" } });
}
const completo = {
  data: {
    territorio: "Medellín",
    periodo: { desde: "2025-01", hasta: "2026-06", texto: "enero de 2025 a junio de 2026" },
    fuentes: [
      { nombre: "Supersalud", licencia: "CC BY 4.0" },
      { nombre: "ADRES", licencia: "CC BY-SA 4.0" },
    ],
  },
  meta: { datosHasta: "2026-06" },
};

async function avanzar(): Promise<void> {
  await act(async () => {
    for (let i = 0; i < 6; i += 1) await vi.advanceTimersByTimeAsync(0);
  });
}

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout", "setInterval", "clearInterval", "Date", "performance"] });
  vi.stubEnv("NEXT_PUBLIC_API_URL", BASE);
  reiniciarParaPruebas();
  metadatos = () => Promise.resolve(json(completo));
  fetchFalso.mockReset();
  fetchFalso.mockImplementation((url) => {
    const t = String(url);
    if (t.endsWith("/salud")) return Promise.resolve(json({ data: { estado: "ok", datosHasta: "2026-06" }, meta: { datosHasta: "2026-06" } }));
    if (t.endsWith("/metadatos")) return metadatos();
    return Promise.reject(new Error("inesperada " + t));
  });
  vi.stubGlobal("fetch", fetchFalso);
});
afterEach(() => {
  cleanup();
  reiniciarParaPruebas();
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

describe("/sobre (RF-1 a RF-9)", () => {
  it("S-1: muestra título, intro, secciones fijas y repositorios sin esperar al back", () => {
    vi.stubEnv("NEXT_PUBLIC_API_URL", "");
    render(createElement(Sobre));
    expect(screen.getByRole("heading", { level: 1, name: "Sobre el proyecto" })).toBeTruthy();
    expect(screen.getByText(/Mi EPS en cifras muestra cómo les va a las EPS/)).toBeTruthy();
    expect(screen.getByText(/Incluimos los reclamos de residentes de Medellín/)).toBeTruthy();
    for (const t of ["La pregunta", "Qué encuentras", "De dónde salen los datos", "Cómo leer las cifras", "Privacidad", "Importante", "Repositorios"]) {
      expect(screen.getByRole("heading", { level: 2, name: t })).toBeTruthy();
    }
    const enlaces = screen.getAllByRole("link").map((a) => a.getAttribute("href"));
    expect(enlaces.some((h) => h?.includes("CatedraTI_Mi_Eps_Web"))).toBe(true);
    expect(enlaces.some((h) => h?.includes("CatedraTI_Mi_Eps_Api"))).toBe(true);
  });

  it("S-2: mientras conecta muestra el esqueleto accesible", () => {
    render(createElement(Sobre));
    expect(screen.getByText("Cargando las fuentes…")).toBeTruthy();
  });

  it("S-3: con el back listo muestra territorio, periodo y fuentes como texto, sin enlace (RF-45 de la 002, D-11)", async () => {
    render(createElement(Sobre));
    await avanzar();
    expect(screen.getByText("Medellín · enero de 2025 a junio de 2026")).toBeTruthy();
    expect(screen.getByText("Supersalud · Licencia: CC BY 4.0")).toBeTruthy();
    expect(screen.queryByRole("link", { name: "Supersalud" })).toBeNull();
    expect(screen.getByText(/CC BY 4\.0/)).toBeTruthy();
    expect(screen.getByText(/CC BY-SA 4\.0/)).toBeTruthy();
    expect(screen.queryByText("Cargando las fuentes…")).toBeNull();
  });

  it("S-4: fuentes vacías muestran el estado vacío", async () => {
    metadatos = () => Promise.resolve(json({ ...completo, data: { ...completo.data, fuentes: [] } }));
    render(createElement(Sobre));
    await avanzar();
    expect(screen.getByText("Aún no hay fuentes para mostrar.")).toBeTruthy();
  });

  it("S-5: sin URL del back muestra el aviso de conexión y la espera, sin pedir metadatos", async () => {
    vi.stubEnv("NEXT_PUBLIC_API_URL", "");
    render(createElement(Sobre));
    await avanzar();
    expect(screen.getByText("Las fuentes aparecerán cuando conectemos con los datos.")).toBeTruthy();
    expect(screen.getByText(/No pudimos conectar con los datos/)).toBeTruthy();
    expect(fetchFalso.mock.calls.some(([u]) => String(u).endsWith("/metadatos"))).toBe(false);
  });

  it("S-6: un error muestra el mensaje y Reintentar repite la petición", async () => {
    let llamadas = 0;
    metadatos = () => {
      llamadas += 1;
      return Promise.resolve(llamadas === 1 ? json({ type: "x", title: "x", status: 500 }, 500) : json(completo));
    };
    render(createElement(Sobre));
    await avanzar();
    expect(screen.getByText("No pudimos cargar las fuentes.")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Reintentar" }));
    await avanzar();
    expect(screen.getByText("ADRES · Licencia: CC BY-SA 4.0")).toBeTruthy();
    expect(llamadas).toBe(2);
  });

  it("S-7: una respuesta con forma inválida cuenta como error", async () => {
    metadatos = () => Promise.resolve(json({ data: { territorio: 1 }, meta: { datosHasta: "x" } }));
    render(createElement(Sobre));
    await avanzar();
    expect(screen.getByText("No pudimos cargar las fuentes.")).toBeTruthy();
  });

  it("S-8: no escribe nada en localStorage", async () => {
    const espia = vi.spyOn(Storage.prototype, "setItem");
    render(createElement(Sobre));
    await avanzar();
    expect(espia).not.toHaveBeenCalled();
    espia.mockRestore();
  });
});
