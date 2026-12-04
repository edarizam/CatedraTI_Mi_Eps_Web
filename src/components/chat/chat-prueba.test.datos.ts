import { act, cleanup } from "@testing-library/react";
import { afterEach, beforeEach, vi } from "vitest";
import { reiniciarChatParaPruebas } from "@/lib/chat-almacen";
import { reiniciarParaPruebas } from "@/lib/estado-back";
import type { ChatRequest } from "@/lib/tipos-api";

// Preparación compartida de las pruebas de la vista del chat (spec 006, sección 6).
export const BASE = "https://x/api/v1";

export interface PeticionChat {
  readonly cuerpo: ChatRequest;
  readonly signal: AbortSignal | undefined;
  readonly resolver: (r: Response) => void;
}

export const estado = {
  chats: [] as PeticionChat[],
  saludDiferida: false,
  resolverSalud: null as ((r: Response) => void) | null,
};

export const fetchFalso = vi.fn<typeof fetch>();

export function respuestaJson(cuerpo: unknown, estadoHttp = 200): Response {
  return new Response(JSON.stringify(cuerpo), { status: estadoHttp, headers: { "Content-Type": "application/json" } });
}
export function salud(datosHasta: string): Response {
  return respuestaJson({ data: { estado: "ok", datosHasta }, meta: { datosHasta } });
}
export function problema(estadoHttp: number): Response {
  return new Response(JSON.stringify({ type: "about:blank", title: "x", status: estadoHttp }), {
    status: estadoHttp,
    headers: { "Content-Type": "application/problem+json" },
  });
}
export function respuestaChat(data: Record<string, unknown> = {}): Response {
  return respuestaJson({
    data: { respuesta: "R", fuentes: [], sugerencias: [], accion: null, generadoPor: "ia", ...data },
    meta: { datosHasta: "2026-06" },
  });
}
export function nuncaResponde(_url: RequestInfo | URL, init?: RequestInit): Promise<Response> {
  return new Promise((_resolver, rechazar) => {
    init?.signal?.addEventListener("abort", () => rechazar(new DOMException("Abortada", "AbortError")));
  });
}
export function enrutador(url: RequestInfo | URL, init?: RequestInit): Promise<Response> {
  const texto = String(url);
  if (texto.endsWith("/salud")) {
    if (!estado.saludDiferida) return Promise.resolve(salud("2026-06"));
    return new Promise((resolver) => {
      estado.resolverSalud = resolver;
    });
  }
  if (texto.endsWith("/chat")) {
    return new Promise((resolver, rechazar) => {
      estado.chats.push({ cuerpo: JSON.parse(String(init?.body)) as ChatRequest, signal: init?.signal ?? undefined, resolver });
      init?.signal?.addEventListener("abort", () => rechazar(new DOMException("Abortada", "AbortError")));
    });
  }
  return nuncaResponde(url, init);
}
export async function avanzar(ms: number): Promise<void> {
  await act(async () => {
    await vi.advanceTimersByTimeAsync(ms);
    for (let i = 0; i < 5; i += 1) await vi.advanceTimersByTimeAsync(0);
  });
}
export async function resolverChat(i: number, r: Response): Promise<void> {
  await act(async () => {
    estado.chats[i].resolver(r);
    await vi.advanceTimersByTimeAsync(0);
  });
}

// Sin URL base por defecto (S-2). Las pruebas con back llaman a conUrlBase().
export function conUrlBase(): void {
  vi.stubEnv("NEXT_PUBLIC_API_URL", BASE);
}

export function prepararChatPruebas(): void {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout", "setInterval", "clearInterval", "Date", "performance"] });
    vi.stubEnv("NEXT_PUBLIC_API_URL", "");
    estado.chats = [];
    estado.saludDiferida = false;
    estado.resolverSalud = null;
    fetchFalso.mockReset();
    fetchFalso.mockImplementation(enrutador);
    vi.stubGlobal("fetch", fetchFalso);
    localStorage.clear();
    sessionStorage.clear();
    window.history.replaceState(null, "", "/");
    HTMLDialogElement.prototype.showModal = function (this: HTMLDialogElement) {
      this.setAttribute("open", "");
    };
    HTMLDialogElement.prototype.close = function (this: HTMLDialogElement) {
      this.removeAttribute("open");
      this.dispatchEvent(new Event("close"));
    };
  });
  afterEach(() => {
    cleanup();
    reiniciarChatParaPruebas();
    reiniciarParaPruebas();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
    vi.useRealTimers();
    localStorage.clear();
    window.history.replaceState(null, "", "/");
    document.documentElement.style.overflow = "";
  });
}
