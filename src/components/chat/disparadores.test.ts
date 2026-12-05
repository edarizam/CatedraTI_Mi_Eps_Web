// @vitest-environment jsdom
import { fireEvent, render, screen } from "@testing-library/react";
import { createElement, Fragment } from "react";
import { beforeEach, describe, expect, it } from "vitest";
import { AvisoDiscreto } from "@/components/AvisoDiscreto";
import { Encabezado } from "@/components/Encabezado";
import { Chat } from "@/components/chat/Chat";
import { avanzar, conUrlBase, estado, fetchFalso, prepararChatPruebas, resolverChat, respuestaChat } from "@/components/chat/chat-prueba.test.datos";
import { PREGUNTA_AVISO, PREGUNTA_MI_RECLAMO } from "@/lib/chat-vista";
import { reiniciarAvisoParaPruebas } from "@/lib/aviso-almacen";
import { obtenerInstantaneaChat } from "@/lib/chat-almacen";

prepararChatPruebas();
beforeEach(() => {
  window.localStorage.clear();
  reiniciarAvisoParaPruebas();
});

function montarDisparadores(): void {
  render(createElement(Fragment, null, createElement(Encabezado), createElement(AvisoDiscreto), createElement(Chat)));
}
function caja(): HTMLTextAreaElement {
  return screen.getByRole("textbox", { name: "Escribe tu pregunta" }) as HTMLTextAreaElement;
}
function dialogo(): HTMLDialogElement {
  const d = document.querySelector("dialog");
  if (d === null) throw new Error("no hay dialog");
  return d;
}

describe("Disparadores: Mi reclamo y Te orientamos (RF-2, RF-3, RF-5, RF-8)", () => {
  it("T-1: el encabezado tiene Menú, Panorama, Sobre el proyecto y Mi reclamo", async () => {
    montarDisparadores();
    await avanzar(0);
    const textos = Array.from(document.querySelectorAll("header a, header button")).map((e) => e.textContent);
    expect(textos).toEqual(["Mi EPS en cifras", "Menú", "Panorama", "Sobre el proyecto", "Mi reclamo"]);
    expect(screen.getByRole("button", { name: "Mi reclamo" }).getAttribute("aria-haspopup")).toBe("dialog");
  });

  it("T-2: sin URL, Mi reclamo abre la ventana con la pregunta escrita y no hace peticiones al chat", async () => {
    montarDisparadores();
    await avanzar(0);
    fireEvent.click(screen.getByRole("button", { name: "Mi reclamo" }));
    expect(dialogo().hasAttribute("open")).toBe(true);
    expect(caja().value).toBe(PREGUNTA_MI_RECLAMO);
    expect(fetchFalso.mock.calls.some(([u]) => String(u).endsWith("/chat"))).toBe(false);
  });

  it("T-3: con el chat listo, Mi reclamo envía la pregunta y cerrar devuelve el foco a Mi reclamo", async () => {
    conUrlBase();
    montarDisparadores();
    await avanzar(0);
    const miReclamo = screen.getByRole("button", { name: "Mi reclamo" });
    miReclamo.focus();
    fireEvent.click(miReclamo);
    await avanzar(0);
    expect(estado.chats).toHaveLength(1);
    expect(estado.chats[0].cuerpo.mensajes).toEqual([{ rol: "usuario", texto: PREGUNTA_MI_RECLAMO }]);
    fireEvent.click(screen.getByRole("button", { name: "Cerrar el chat" }));
    expect(document.activeElement).toBe(miReclamo);
    await resolverChat(0, respuestaChat());
  });

  it("T-4: Te orientamos escribe la pregunta del aviso y Cerrar aviso no cierra la ventana", async () => {
    montarDisparadores();
    await avanzar(0);
    const aviso = document.querySelector('section[aria-label="Aviso"]');
    expect(aviso?.textContent).toContain("¿Tienes un problema con tu EPS? Te orientamos");
    fireEvent.click(screen.getByRole("button", { name: "Te orientamos" }));
    expect(caja().value).toBe(PREGUNTA_AVISO);
    fireEvent.click(screen.getByRole("button", { name: "Cerrar aviso" }));
    expect(document.querySelector('section[aria-label="Aviso"]')).toBeNull();
    expect(dialogo().hasAttribute("open")).toBe(true);
    expect(obtenerInstantaneaChat().abierta).toBe(true);
  });
});
