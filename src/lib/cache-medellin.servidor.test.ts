// @vitest-environment node
import { afterEach, expect, it, vi } from "vitest";
import { guardarCopiaMedellin, leerCopiaMedellin } from "@/lib/cache-medellin";
import { respaldoMedellin } from "@/lib/respaldo/medellin";

afterEach(() => {
  vi.unstubAllGlobals();
});

it("en el servidor entrega el respaldo sin tocar localStorage", () => {
  const getItem = vi.fn<(clave: string) => string | null>(() => "{}");
  const setItem = vi.fn<(clave: string, valor: string) => void>();
  vi.stubGlobal("localStorage", { getItem, setItem, removeItem: vi.fn(), clear: vi.fn(), key: vi.fn(), length: 0 });

  expect(leerCopiaMedellin()).toBe(respaldoMedellin);
  expect(() => guardarCopiaMedellin(respaldoMedellin)).not.toThrow();
  expect(getItem).not.toHaveBeenCalled();
  expect(setItem).not.toHaveBeenCalled();
});
