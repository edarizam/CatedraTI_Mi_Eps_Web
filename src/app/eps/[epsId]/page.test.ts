import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import PaginaFicha, { generateMetadata, generateStaticParams, instant } from "@/app/eps/[epsId]/page";
import { reiniciarParaPruebas } from "@/lib/estado-back";

afterEach(() => {
  cleanup();
  reiniciarParaPruebas();
  vi.unstubAllEnvs();
});

describe("página de la ficha", () => {
  it("desactiva la validación instant de Next, aprobada como desviación del plan", () => {
    expect(instant).toBe(false);
  });

  it("prerenderiza las seis EPS del catálogo (RF-1)", () => {
    expect(generateStaticParams()).toEqual([
      { epsId: "coosalud" },
      { epsId: "nueva-eps" },
      { epsId: "savia" },
      { epsId: "sanitas" },
      { epsId: "salud-total" },
      { epsId: "sura" },
    ]);
  });

  it("pone el nombre del catálogo como título y ninguno para un id desconocido (RF-3)", async () => {
    expect(await generateMetadata({ params: Promise.resolve({ epsId: "savia" }) })).toEqual({ title: "Savia Salud · Mi EPS en cifras" });
    expect(await generateMetadata({ params: Promise.resolve({ epsId: "foo" }) })).toEqual({});
  });

  it.each(["foo", "medellin", "Savia"])("un id no válido (%s) llama a notFound (RF-2)", async (epsId) => {
    await expect(PaginaFicha({ params: Promise.resolve({ epsId }) })).rejects.toMatchObject({ digest: "NEXT_HTTP_ERROR_FALLBACK;404" });
  });

  it("un id válido muestra el encabezado con el nombre del catálogo (RF-4)", async () => {
    vi.stubEnv("NEXT_PUBLIC_API_URL", "");
    const { container } = render(await PaginaFicha({ params: Promise.resolve({ epsId: "savia" }) }));
    expect(container.querySelector("h1")?.textContent).toBe("Savia Salud");
  });
});
