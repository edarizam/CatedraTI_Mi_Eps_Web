// @vitest-environment node
import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AvisoDiscreto } from "@/components/AvisoDiscreto";
import { Encabezado } from "@/components/Encabezado";
import { Chat } from "@/components/chat/Chat";
import { reiniciarChatParaPruebas } from "@/lib/chat-almacen";
import { reiniciarParaPruebas } from "@/lib/estado-back";

beforeEach(() => {
  vi.stubEnv("NEXT_PUBLIC_API_URL", "");
  reiniciarParaPruebas();
  reiniciarChatParaPruebas();
});
afterEach(() => {
  reiniciarParaPruebas();
  reiniciarChatParaPruebas();
  vi.unstubAllEnvs();
});

describe("HTML del servidor (RF-1, RF-2, RF-3, RNF-5)", () => {
  it("S-1: el chat sale como botón y diálogo cerrado, sin contenido", () => {
    const html = renderToString(createElement(Chat));
    expect(html).toContain('id="boton-chat"');
    expect(html).not.toContain('aria-label="Abrir el chat"');
    expect(html).toContain("<dialog");
    expect(html).not.toContain(' open=""');
    expect(html).not.toContain("<textarea");
    expect(html.split("Pregúntale a los datos").length - 1).toBe(1);
  });

  it("S-2: el encabezado trae Mi reclamo", () => {
    expect(renderToString(createElement(Encabezado))).toContain(">Mi reclamo</button>");
  });

  it("S-3: el aviso trae el texto y Te orientamos", () => {
    const html = renderToString(createElement(AvisoDiscreto));
    expect(html).toContain("¿Tienes un problema con tu EPS?");
    expect(html).toContain(">Te orientamos</button>");
    expect(html).toContain('aria-label="Cerrar aviso"');
  });
});
