import { describe, expect, it } from "vitest";
import {
  aMensajeAsistente,
  clasificarError,
  epsDelContexto,
  esRespuestaChatValida,
  LIMITE_CARACTERES,
  LIMITE_MENSAJES,
  mensajesParaEnviar,
  PREGUNTA_MI_RECLAMO,
  PREGUNTAS_SUGERIDAS,
  rutaAccion,
  sugerenciasVigentes,
  TEXTO_AVISO_GEMINI,
  textoFuentes,
  type InstantaneaChat,
} from "@/lib/chat-vista";
import type { ChatResponse, MensajeChat } from "@/lib/tipos-api";

function u(texto: string): MensajeChat {
  return { rol: "usuario", texto };
}
function a(texto: string): MensajeChat {
  return { rol: "asistente", texto };
}

describe("chat-vista: mensajesParaEnviar (RF-17, RF-18, D-1)", () => {
  it("V-1: con pocos mensajes los envía todos, en orden", () => {
    expect(mensajesParaEnviar([u("1"), a("2"), u("3")])).toEqual([u("1"), a("2"), u("3")]);
  });

  it("V-2: con 14 mensajes envía los 12 últimos, en orden", () => {
    const historial: MensajeChat[] = [];
    for (let i = 0; i < 14; i += 1) historial.push(u(`m${i}`));
    const enviados = mensajesParaEnviar(historial);
    expect(enviados).toHaveLength(LIMITE_MENSAJES);
    expect(enviados[0]).toEqual(u("m2"));
    expect(enviados[11]).toEqual(u("m13"));
  });

  it("V-3: recorta cada texto a 1.000 caracteres sin tocar los demás", () => {
    const enviados = mensajesParaEnviar([a("x".repeat(1005)), u("hola")]);
    expect(enviados[0].texto.length).toBe(LIMITE_CARACTERES);
    expect(enviados[1].texto).toBe("hola");
  });
});

describe("chat-vista: rutaAccion (RF-26, RF-27)", () => {
  it("V-4: ver-ficha lleva a la ficha del primer epsId válido", () => {
    expect(rutaAccion({ tipo: "ver-ficha", eps: ["savia"], texto: "Ver ficha de Savia Salud" })).toBe("/eps/savia");
  });

  it("V-5: comparar lleva a /?eps= con los ids unidos por coma", () => {
    expect(rutaAccion({ tipo: "comparar", eps: ["savia", "sura"], texto: "C" })).toBe("/?eps=savia,sura");
  });

  it("V-6: quita los repetidos y los que no están en el catálogo", () => {
    expect(rutaAccion({ tipo: "comparar", eps: ["savia", "foo", "savia", "sura"], texto: "C" })).toBe("/?eps=savia,sura");
    expect(rutaAccion({ tipo: "ver-ficha", eps: ["foo", "sura"], texto: "V" })).toBe("/eps/sura");
  });

  it("V-7: sin ruta en los siete casos límite", () => {
    const casos: unknown[] = [
      null,
      { tipo: "ver-ficha", eps: ["foo"], texto: "V" },
      { tipo: "comparar", eps: [], texto: "C" },
      { tipo: "otro", eps: ["savia"], texto: "O" },
      { tipo: "ver-ficha", eps: ["savia"], texto: "  " },
      { tipo: "ver-ficha", eps: "savia", texto: "V" },
      { tipo: "ver-ficha", eps: ["Savia"], texto: "V" },
    ];
    for (const caso of casos) expect(rutaAccion(caso)).toBeNull();
  });
});

describe("chat-vista: textoFuentes (RF-24, D-4)", () => {
  it("V-8: sin fuentes no hay línea", () => {
    expect(textoFuentes([])).toBeNull();
  });

  it("V-9: etiquetas conocidas, nombre tal cual para las demás y semestre solo si no está vacío", () => {
    const texto = textoFuentes([
      { herramienta: "ranking", semestre: "2026-S1" },
      { herramienta: "guia_reclamo", semestre: "" },
      { herramienta: "x_y", semestre: "2025-S2" },
      { herramienta: 5, semestre: "a" },
      { herramienta: "constructor", semestre: "" },
    ]);
    expect(texto).toBe("Fuentes: Ranking de EPS (2026-S1) · Guía de reclamo · x_y (2025-S2) · constructor");
  });
});

describe("chat-vista: clasificarError (RF-31 a RF-35, D-5)", () => {
  it("V-10: cada tipo de error tiene su clase y cancelada no muestra nada", () => {
    expect(clasificarError({ tipo: "problema", estadoHttp: 429, problema: null })).toBe("limite");
    expect(clasificarError({ tipo: "problema", estadoHttp: 500, problema: null })).toBe("general");
    expect(clasificarError({ tipo: "problema", estadoHttp: 400, problema: null })).toBe("general");
    expect(clasificarError({ tipo: "tiempo-agotado" })).toBe("tiempo");
    expect(clasificarError({ tipo: "sin-red" })).toBe("red");
    expect(clasificarError({ tipo: "respuesta-invalida" })).toBe("general");
    expect(clasificarError({ tipo: "peticion-invalida" })).toBe("general");
    expect(clasificarError({ tipo: "sin-configuracion" })).toBe("general");
    expect(clasificarError({ tipo: "cancelada" })).toBeNull();
  });
});

describe("chat-vista: contexto de EPS (RF-19, D-3)", () => {
  it("V-11: solo / con selección y /eps/{id} válido dan contexto", () => {
    expect(epsDelContexto("/", "?eps=savia,sura")).toEqual(["savia", "sura"]);
    expect(epsDelContexto("/", "")).toEqual([]);
    expect(epsDelContexto("/eps/savia", "")).toEqual(["savia"]);
    expect(epsDelContexto("/eps/foo", "")).toEqual([]);
    expect(epsDelContexto("/eps/savia/extra", "")).toEqual([]);
    expect(epsDelContexto("/sobre", "?eps=savia")).toEqual([]);
  });
});

describe("chat-vista: respuesta válida y mensaje del asistente (RF-23 a RF-26, RF-29)", () => {
  it("V-12: valida la forma y arma el mensaje del asistente", () => {
    expect(esRespuestaChatValida({ data: { respuesta: "R" }, meta: {} })).toBe(true);
    expect(esRespuestaChatValida({ data: { respuesta: 5 } })).toBe(false);
    expect(esRespuestaChatValida({ data: {} })).toBe(false);
    expect(esRespuestaChatValida(null)).toBe(false);
    expect(esRespuestaChatValida("x")).toBe(false);

    const respuesta = {
      data: {
        respuesta: "R1",
        fuentes: [{ herramienta: "ranking", semestre: "2026-S1" }],
        sugerencias: ["S", "", 3],
        accion: { tipo: "ver-ficha", eps: ["savia"], texto: "Ver ficha de Savia Salud" },
        generadoPor: "respaldo",
      },
      meta: { datosHasta: "2026-06" },
    } as unknown as ChatResponse;
    expect(aMensajeAsistente(respuesta, 7)).toEqual({
      id: 7,
      rol: "asistente",
      texto: "R1",
      fuentes: "Fuentes: Ranking de EPS (2026-S1)",
      sugerencias: ["S"],
      accion: { ruta: "/eps/savia", texto: "Ver ficha de Savia Salud" },
      respaldo: true,
    });
  });
});

describe("chat-vista: sugerenciasVigentes (RF-12, RF-30)", () => {
  const asistente = (sugerencias: string[]) => ({ id: 2, rol: "asistente" as const, texto: "R", fuentes: null, sugerencias, accion: null, respaldo: false });
  const usuario = { id: 1, rol: "usuario" as const, texto: "Hola" };

  it("V-13: muestra las sugerencias del último mensaje solo cuando no hay espera ni error", () => {
    const base: Pick<InstantaneaChat, "mensajes" | "enCurso" | "error"> = { mensajes: [], enCurso: false, error: null };
    expect(sugerenciasVigentes(base)).toBe(PREGUNTAS_SUGERIDAS);
    expect(sugerenciasVigentes({ mensajes: [asistente(["S"])], enCurso: false, error: null })).toEqual(["S"]);
    expect(sugerenciasVigentes({ mensajes: [asistente(["S"])], enCurso: true, error: null })).toEqual([]);
    expect(sugerenciasVigentes({ mensajes: [asistente(["S"])], enCurso: false, error: "limite" })).toEqual([]);
    expect(sugerenciasVigentes({ mensajes: [asistente(["S"]), usuario], enCurso: false, error: null })).toEqual([]);
  });
});

describe("chat-vista: textos fijos (V-14)", () => {
  it("V-14: textos y límites de la spec", () => {
    expect(TEXTO_AVISO_GEMINI).toBe("Tu texto se envía a Google Gemini; no escribas datos personales.");
    expect(PREGUNTA_MI_RECLAMO).toBe("¿Cómo reclamo a mi EPS?");
    expect(PREGUNTAS_SUGERIDAS).toHaveLength(3);
    expect(LIMITE_MENSAJES).toBe(12);
    expect(LIMITE_CARACTERES).toBe(1000);
  });
});
