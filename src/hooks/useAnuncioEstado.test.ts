import { cleanup, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { useAnuncioEstado } from "@/hooks/useAnuncioEstado";
import type { EstadoBack } from "@/lib/estado-back";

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
});
