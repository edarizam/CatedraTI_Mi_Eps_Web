import { cleanup, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { useAnuncioEstado } from "@/hooks/useAnuncioEstado";
import type { EstadoBack } from "@/lib/estado-back";
import type { AnuncioComparacion } from "@/lib/panorama-vista";

interface Props {
  readonly estado: EstadoBack;
  readonly copiaLeida: boolean;
}

afterEach(() => cleanup());

describe("useAnuncioEstado", () => {
  it("sin copia leída no anuncia nada", () => {
    const { result } = renderHook(({ estado, copiaLeida }: Props) => useAnuncioEstado(estado, copiaLeida), {
      initialProps: { estado: "conectando", copiaLeida: false },
    });
    expect(result.current).toBe("");
  });

  it("el estado al montarse no se anuncia", () => {
    const { result, rerender } = renderHook(({ estado, copiaLeida }: Props) => useAnuncioEstado(estado, copiaLeida), {
      initialProps: { estado: "conectando", copiaLeida: false },
    });
    rerender({ estado: "conectando", copiaLeida: true });
    expect(result.current).toBe("");
  });

  it("anuncia solo los cambios posteriores al montaje", () => {
    const { result, rerender } = renderHook(({ estado, copiaLeida }: Props) => useAnuncioEstado(estado, copiaLeida), {
      initialProps: { estado: "sin-conexion", copiaLeida: true },
    });
    expect(result.current).toBe("");
    rerender({ estado: "conectando", copiaLeida: true });
    expect(result.current).toBe("Conectando con los datos");
    rerender({ estado: "sin-conexion", copiaLeida: true });
    expect(result.current).toBe("No pudimos conectar");
  });

  it("pasar a listo anuncia la conexión", () => {
    const { result, rerender } = renderHook(({ estado, copiaLeida }: Props) => useAnuncioEstado(estado, copiaLeida), {
      initialProps: { estado: "conectando", copiaLeida: true },
    });
    rerender({ estado: "listo", copiaLeida: true });
    expect(result.current).toBe("Conectado con los datos");
  });

  it("un cambio sin copia leída no se anuncia", () => {
    const { result, rerender } = renderHook(({ estado, copiaLeida }: Props) => useAnuncioEstado(estado, copiaLeida), {
      initialProps: { estado: "conectando", copiaLeida: false },
    });
    rerender({ estado: "listo", copiaLeida: false });
    expect(result.current).toBe("");
  });

  describe("comparación (RF-41)", () => {
    interface PropsComparacion {
      readonly e: EstadoBack;
      readonly l: boolean;
      readonly c: AnuncioComparacion | null;
    }
    const usar = (initialProps: PropsComparacion) =>
      renderHook(({ e, l, c }: PropsComparacion) => useAnuncioEstado(e, l, c), { initialProps });

    it("anuncia cargando, lista y error de la comparación, y no vuelve a anunciar el error al quedar sin comparación", () => {
      const { result, rerender } = usar({ e: "listo", l: true, c: null });
      expect(result.current).toBe("");
      rerender({ e: "listo", l: true, c: { clave: "k1", fase: "cargando" } });
      expect(result.current).toBe("Cargando comparación");
      rerender({ e: "listo", l: true, c: { clave: "k1", fase: "lista" } });
      expect(result.current).toBe("Comparación lista");
      rerender({ e: "listo", l: true, c: { clave: "k2", fase: "cargando" } });
      expect(result.current).toBe("Cargando comparación");
      rerender({ e: "listo", l: true, c: { clave: "k2", fase: "error" } });
      expect(result.current).toBe("No pudimos cargar la comparación");
      rerender({ e: "listo", l: true, c: null });
      expect(result.current).toBe("No pudimos cargar la comparación");
    });

    it("si cambian a la vez el estado del back y la comparación, gana el del back (D-P6)", () => {
      const { result, rerender } = usar({ e: "conectando", l: true, c: null });
      rerender({ e: "listo", l: true, c: { clave: "k1", fase: "cargando" } });
      expect(result.current).toBe("Conectado con los datos");
      rerender({ e: "listo", l: true, c: { clave: "k1", fase: "lista" } });
      expect(result.current).toBe("Comparación lista");
    });

    it("sin copia leída no anuncia la comparación", () => {
      const { result, rerender } = usar({ e: "listo", l: false, c: null });
      rerender({ e: "listo", l: false, c: { clave: "k1", fase: "cargando" } });
      expect(result.current).toBe("");
    });
  });
});
