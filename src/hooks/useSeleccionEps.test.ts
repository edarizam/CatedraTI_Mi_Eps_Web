import { act, cleanup, renderHook } from "@testing-library/react";
import { useInsertionEffect } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { useSeleccionEps } from "@/hooks/useSeleccionEps";

afterEach(() => {
  cleanup();
  window.history.replaceState(null, "", "/");
});

describe("useSeleccionEps", () => {
  it("lee la URL, la limpia y conserva otros parámetros y el fragmento (RF-14)", () => {
    window.history.replaceState(null, "", "/?eps=Savia,%20sura&x=1#r");
    const { result } = renderHook(() => useSeleccionEps());
    expect(result.current.seleccion).toEqual(["savia", "sura"]);
    expect(window.location.search).toBe("?eps=savia,sura&x=1");
    expect(window.location.hash).toBe("#r");
  });

  it("una URL con solo ids desconocidos queda en /", () => {
    window.history.replaceState(null, "", "/?eps=foo");
    const { result } = renderHook(() => useSeleccionEps());
    expect(result.current.seleccion).toEqual([]);
    expect(window.location.search).toBe("");
  });

  it("escribirSeleccion reescribe la URL sin agregar entradas al historial (RF-15, S-3)", () => {
    window.history.replaceState(null, "", "/");
    const largo = window.history.length;
    const { result } = renderHook(() => useSeleccionEps());
    act(() => result.current.escribirSeleccion(["sura", "savia"]));
    expect(window.location.search).toBe("?eps=sura,savia");
    expect(result.current.seleccion).toEqual(["sura", "savia"]);
    expect(window.history.length).toBe(largo);
    act(() => result.current.escribirSeleccion([]));
    expect(window.location.search).toBe("");
  });

  it("toma la nueva selección cuando la URL cambia sin acción del selector (RF-16)", () => {
    window.history.replaceState(null, "", "/");
    const { result } = renderHook(() => useSeleccionEps());
    act(() => {
      window.history.pushState(null, "", "/?eps=sanitas");
      window.dispatchEvent(new PopStateEvent("popstate"));
    });
    expect(result.current.seleccion).toEqual(["sanitas"]);
  });

  it("S-1: una navegación de Next a / vacía la selección (B-1)", async () => {
    window.history.replaceState(null, "", "/?eps=savia");
    const { result } = renderHook(() => useSeleccionEps());
    expect(result.current.seleccion).toEqual(["savia"]);
    await act(async () => {
      window.history.pushState({ __NA: true }, "", "/");
      await Promise.resolve();
    });
    expect(result.current.seleccion).toEqual([]);
  });

  it("S-2: una navegación de Next escrita en useInsertionEffect no genera advertencias de React (B-1)", async () => {
    window.history.replaceState(null, "", "/");
    const error = vi.spyOn(console, "error");
    const { result, rerender } = renderHook(
      ({ url }: { url: string | null }) => {
        useInsertionEffect(() => {
          if (url !== null) window.history.pushState({ __NA: true }, "", url);
        }, [url]);
        return useSeleccionEps();
      },
      { initialProps: { url: null as string | null } },
    );
    await act(async () => {
      rerender({ url: "/?eps=sura" });
      await Promise.resolve();
    });
    expect(result.current.seleccion).toEqual(["sura"]);
    const advertencias = error.mock.calls.filter((llamada) => String(llamada[0]).includes("useInsertionEffect must not schedule updates"));
    expect(advertencias).toEqual([]);
    error.mockRestore();
  });
});
