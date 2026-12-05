// @vitest-environment node
import { createElement, type ReactElement } from "react";
import { renderToString } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useEstadoBack } from "@/hooks/useEstadoBack";
import { reiniciarParaPruebas } from "@/lib/estado-back";

const fetchFalso = vi.fn<typeof fetch>();
const getItem = vi.fn<(clave: string) => string | null>(() => null);
const setItem = vi.fn<(clave: string, valor: string) => void>();

function Sonda(): ReactElement {
  const v = useEstadoBack();
  return createElement("p", null, `${v.estado}|${v.contador}|${v.copiaMedellin.meta.datosHasta}`);
}

beforeEach(() => {
  fetchFalso.mockReset();
  getItem.mockClear();
  setItem.mockClear();
  vi.stubGlobal("fetch", fetchFalso);
  vi.stubGlobal("localStorage", { getItem, setItem, removeItem: vi.fn(), clear: vi.fn(), key: vi.fn(), length: 0 });
});
afterEach(() => {
  reiniciarParaPruebas();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe("useEstadoBack en el servidor", () => {
  it("con la variable da conectando, 0 y el respaldo sin pedir nada", () => {
    vi.stubEnv("NEXT_PUBLIC_API_URL", "https://x/api/v1");
    const html = renderToString(createElement(Sonda));
    expect(html).toContain("conectando|0|2026-06");
    expect(fetchFalso).toHaveBeenCalledTimes(0);
    expect(getItem).toHaveBeenCalledTimes(0);
    expect(setItem).toHaveBeenCalledTimes(0);
  });

  it("sin la variable da sin-conexion", () => {
    vi.stubEnv("NEXT_PUBLIC_API_URL", "");
    const html = renderToString(createElement(Sonda));
    expect(html).toContain("sin-conexion|0|2026-06");
  });
});
