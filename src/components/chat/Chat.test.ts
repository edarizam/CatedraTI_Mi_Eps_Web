// @vitest-environment jsdom
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { createElement } from "react";
import { describe, expect, it } from "vitest";
import { Chat } from "@/components/chat/Chat";
import { avanzar, conUrlBase, estado, prepararChatPruebas, problema, resolverChat, respuestaChat, salud } from "@/components/chat/chat-prueba.test.datos";
import { abrirChatConPregunta, obtenerInstantaneaChat } from "@/lib/chat-almacen";
import { PREGUNTA_MI_RECLAMO, PREGUNTAS_SUGERIDAS, TEXTO_AVISO_GEMINI, TEXTO_AYUDA_LIMITE, TEXTO_BIENVENIDA, TEXTO_ESPERA_CHAT, TEXTO_PENSANDO, TEXTO_RESPALDO, TEXTOS_ERROR_CHAT } from "@/lib/chat-vista";

function boton(): HTMLElement {
  return screen.getByRole("button", { name: "Pregúntale a los datos" });
}
function dialogo(): HTMLDialogElement {
  const d = document.querySelector("dialog");
  if (d === null) throw new Error("no hay dialog");
  return d;
}
function caja(): HTMLTextAreaElement {
  return screen.getByRole("textbox", { name: "Escribe tu pregunta" }) as HTMLTextAreaElement;
}
function abrir(): void {
  boton().focus();
  fireEvent.click(boton());
}
async function montarListo(): Promise<void> {
  conUrlBase();
  render(createElement(Chat));
  await avanzar(0);
}
async function enviarTexto(texto: string): Promise<void> {
  abrir();
  fireEvent.change(caja(), { target: { value: texto } });
  fireEvent.click(screen.getByRole("button", { name: "Enviar" }));
  await avanzar(0);
}

prepararChatPruebas();

describe("Chat: botón y ventana (RF-1, RF-4, RF-6 a RF-8, RF-11, RF-12, RF-14, RF-39, RF-40)", () => {
  it("C-1: el botón flotante está fijo a 16 px y la ventana cerrada no tiene contenido", async () => {
    render(createElement(Chat));
    await avanzar(0);
    const b = boton();
    expect(b.id).toBe("boton-chat");
    for (const clase of ["fixed", "right-4", "bottom-4", "min-h-13"]) expect(b.className).toContain(clase);
    expect(dialogo().hasAttribute("open")).toBe(false);
    expect(document.querySelector("textarea")).toBeNull();
  });

  it("C-2: sin URL abre con aviso, bienvenida, controles deshabilitados y foco en Cerrar", async () => {
    render(createElement(Chat));
    await avanzar(0);
    abrir();
    const d = dialogo();
    expect(d.hasAttribute("open")).toBe(true);
    const titulo = screen.getByRole("heading", { level: 2, name: "Pregúntale a los datos" });
    expect(d.getAttribute("aria-labelledby")).toBe(titulo.id);
    const descripcion = document.getElementById(d.getAttribute("aria-describedby") ?? "");
    expect(descripcion?.textContent).toBe(TEXTO_AVISO_GEMINI);
    expect(screen.getByText(TEXTO_BIENVENIDA)).toBeTruthy();
    expect(screen.getByText(TEXTO_ESPERA_CHAT)).toBeTruthy();
    expect(screen.getByText("No pudimos conectar con los datos.")).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Reintentar" })).toBeNull();
    for (const p of PREGUNTAS_SUGERIDAS) expect((screen.getByRole("button", { name: p }) as HTMLButtonElement).disabled).toBe(true);
    expect(caja().disabled).toBe(true);
    expect(caja().maxLength).toBe(1000);
    expect((screen.getByRole("button", { name: "Enviar" }) as HTMLButtonElement).disabled).toBe(true);
    expect(screen.getByText(TEXTO_AYUDA_LIMITE)).toBeTruthy();
    expect(document.activeElement?.getAttribute("aria-label")).toBe("Cerrar el chat");
    expect(document.documentElement.style.overflow).toBe("hidden");
  });

  it("C-3: Cerrar el chat cierra, devuelve el foco al botón y libera el desplazamiento", async () => {
    render(createElement(Chat));
    await avanzar(0);
    abrir();
    fireEvent.click(screen.getByRole("button", { name: "Cerrar el chat" }));
    expect(dialogo().hasAttribute("open")).toBe(false);
    expect(document.activeElement).toBe(boton());
    expect(document.documentElement.style.overflow).toBe("");
  });

  it("C-4: Escape (evento close) cierra y devuelve el foco al botón", async () => {
    render(createElement(Chat));
    await avanzar(0);
    abrir();
    act(() => dialogo().close());
    expect(obtenerInstantaneaChat().abierta).toBe(false);
    expect(document.activeElement).toBe(boton());
  });

  it("C-5: con el back dormido muestra el contador y habilita sin reabrir (RF-5, RF-40, RF-42)", async () => {
    conUrlBase();
    estado.saludDiferida = true;
    render(createElement(Chat));
    await avanzar(0);
    abrir();
    expect(screen.getByText("Conectando con los datos… 0 s")).toBeTruthy();
    await avanzar(3000);
    expect(screen.getByText("Conectando con los datos… 3 s")).toBeTruthy();
    act(() => abrirChatConPregunta(PREGUNTA_MI_RECLAMO));
    expect(caja().value).toBe(PREGUNTA_MI_RECLAMO);
    await act(async () => {
      estado.resolverSalud?.(salud("2026-06"));
    });
    await avanzar(0);
    expect(caja().disabled).toBe(false);
    expect(caja().value).toBe(PREGUNTA_MI_RECLAMO);
    expect(estado.chats).toHaveLength(0);
    expect(dialogo().hasAttribute("open")).toBe(true);
  });
});

describe("Chat: conversación (RF-6, RF-13, RF-15, RF-16, RF-21, RF-23 a RF-26, RF-28 a RF-30, RF-45)", () => {
  it("C-6: con el back listo el foco va a la caja y Enviar manda el mensaje", async () => {
    await montarListo();
    abrir();
    expect(document.activeElement).toBe(caja());
    fireEvent.change(caja(), { target: { value: "Hola" } });
    fireEvent.click(screen.getByRole("button", { name: "Enviar" }));
    await avanzar(0);
    const registro = screen.getByRole("log", { name: "Conversación" });
    expect(registro.textContent).toContain("Tú: Hola");
    expect(registro.textContent).toContain(TEXTO_PENSANDO);
    expect(caja().value).toBe("");
    expect((screen.getByRole("button", { name: "Enviar" }) as HTMLButtonElement).disabled).toBe(true);
    expect(screen.queryByText(TEXTO_BIENVENIDA)).toBeNull();
  });

  it("C-7: la respuesta muestra texto con saltos, fuentes, respaldo, acción y sugerencias", async () => {
    await montarListo();
    await enviarTexto("Hola");
    await resolverChat(
      0,
      respuestaChat({
        respuesta: "Línea 1\nLínea 2",
        fuentes: [{ herramienta: "ranking", semestre: "2026-S1" }],
        sugerencias: ["S"],
        accion: { tipo: "ver-ficha", eps: ["savia"], texto: "Ver ficha de Savia Salud" },
        generadoPor: "respaldo",
      }),
    );
    const registro = screen.getByRole("log", { name: "Conversación" });
    expect(registro.textContent).toContain("Respuesta: Línea 1");
    const parrafo = Array.from(registro.querySelectorAll("p.whitespace-pre-line")).find((p) => p.textContent?.endsWith("Línea 1\nLínea 2"));
    expect(parrafo).toBeDefined();
    expect(screen.getByText("Fuentes: Ranking de EPS (2026-S1)")).toBeTruthy();
    expect(screen.getByText(TEXTO_RESPALDO)).toBeTruthy();
    expect(screen.getByRole("link", { name: "Ver ficha de Savia Salud" }).getAttribute("href")).toBe("/eps/savia");
    expect((screen.getByRole("button", { name: "S" }) as HTMLButtonElement).disabled).toBe(false);
    expect(registro.textContent).not.toContain(TEXTO_PENSANDO);
  });

  it("C-8: tocar una sugerencia la envía y no cambia el texto de la caja (RF-13)", async () => {
    await montarListo();
    await enviarTexto("Hola");
    await resolverChat(0, respuestaChat({ respuesta: "R", sugerencias: ["S"] }));
    abrir();
    fireEvent.change(caja(), { target: { value: "x" } });
    fireEvent.click(screen.getByRole("button", { name: "S" }));
    await avanzar(0);
    expect(estado.chats).toHaveLength(2);
    const ultimo = estado.chats[1].cuerpo.mensajes[estado.chats[1].cuerpo.mensajes.length - 1];
    expect(ultimo).toEqual({ rol: "usuario", texto: "S" });
    expect(caja().value).toBe("x");
  });

  it("C-9: la acción cierra la ventana, conserva la conversación y reabrir la muestra", async () => {
    await montarListo();
    await enviarTexto("Hola");
    await resolverChat(
      0,
      respuestaChat({
        respuesta: "Línea 1\nLínea 2",
        accion: { tipo: "ver-ficha", eps: ["savia"], texto: "Ver ficha de Savia Salud" },
      }),
    );
    const prevenir = (e: Event) => e.preventDefault();
    window.addEventListener("click", prevenir, true);
    fireEvent.click(screen.getByRole("link", { name: "Ver ficha de Savia Salud" }));
    window.removeEventListener("click", prevenir, true);
    expect(dialogo().hasAttribute("open")).toBe(false);
    expect(obtenerInstantaneaChat().abierta).toBe(false);
    abrir();
    expect(screen.getByRole("log", { name: "Conversación" }).textContent).toContain("Línea 1");
    expect(screen.getByRole("link", { name: "Ver ficha de Savia Salud" })).toBeTruthy();
  });

  it("C-10: Mayúsculas + Enter hace un salto y Enter envía (RF-15)", async () => {
    await montarListo();
    abrir();
    fireEvent.change(caja(), { target: { value: "Hola" } });
    fireEvent.keyDown(caja(), { key: "Enter", shiftKey: true });
    expect(estado.chats).toHaveLength(0);
    fireEvent.keyDown(caja(), { key: "Enter" });
    expect(estado.chats).toHaveLength(1);
  });

  it("C-11: un 429 muestra el mensaje amable con Reintentar, sin el código, y Reintentar repite", async () => {
    await montarListo();
    await enviarTexto("Hola");
    await resolverChat(0, problema(429));
    const registro = screen.getByRole("log", { name: "Conversación" });
    expect(registro.textContent).toContain(TEXTOS_ERROR_CHAT.limite);
    expect(registro.textContent).not.toContain("429");
    fireEvent.click(within(registro).getByRole("button", { name: "Reintentar" }));
    await avanzar(0);
    expect(estado.chats).toHaveLength(2);
    expect(screen.queryByText(TEXTOS_ERROR_CHAT.limite)).toBeNull();
    expect(screen.getByRole("log", { name: "Conversación" }).textContent).toContain(TEXTO_PENSANDO);
  });

  it("C-12: una acción sin EPS del catálogo no muestra botón (RF-27)", async () => {
    await montarListo();
    await enviarTexto("Hola");
    await resolverChat(0, respuestaChat({ respuesta: "R", accion: { tipo: "comparar", eps: ["foo"], texto: "X" } }));
    expect(screen.getByText("R")).toBeTruthy();
    expect(screen.queryByRole("link", { name: "X" })).toBeNull();
  });

  it("C-13: una comparación lleva a /?eps= con los ids en orden (RF-26)", async () => {
    await montarListo();
    await enviarTexto("Hola");
    await resolverChat(0, respuestaChat({ respuesta: "R", accion: { tipo: "comparar", eps: ["savia", "sura"], texto: "Comparar" } }));
    expect(screen.getByRole("link", { name: "Comparar" }).getAttribute("href")).toBe("/?eps=savia,sura");
  });
});

