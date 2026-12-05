// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { createElement } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Encabezado } from "@/components/Encabezado";

let rutaFalsa: string | null = "/";
vi.mock("next/navigation", () => ({ usePathname: () => rutaFalsa }));

afterEach(cleanup);

function enlace(nombre: string): HTMLElement {
  return screen.getByRole("link", { name: nombre });
}

describe("Encabezado: navegación y menú (RF-3, RF-4, RF-5)", () => {
  it("marca Panorama como página actual en /", () => {
    rutaFalsa = "/";
    render(createElement(Encabezado));
    expect(enlace("Panorama").getAttribute("aria-current")).toBe("page");
    expect(enlace("Sobre el proyecto").getAttribute("aria-current")).toBeNull();
  });
  it("marca Sobre el proyecto en /sobre", () => {
    rutaFalsa = "/sobre";
    render(createElement(Encabezado));
    expect(enlace("Panorama").getAttribute("aria-current")).toBeNull();
    expect(enlace("Sobre el proyecto").getAttribute("aria-current")).toBe("page");
  });
  it("no marca ninguno en /eps/savia", () => {
    rutaFalsa = "/eps/savia";
    render(createElement(Encabezado));
    expect(document.querySelectorAll("[aria-current]").length).toBe(0);
  });
  it("el botón Menú abre y cierra la navegación", () => {
    rutaFalsa = "/";
    render(createElement(Encabezado));
    const menu = screen.getByRole("button", { name: "Menú" });
    const nav = screen.getByRole("navigation", { name: "Principal" });
    expect(menu.getAttribute("aria-expanded")).toBe("false");
    expect(menu.getAttribute("aria-controls")).toBe(nav.id);
    fireEvent.click(menu);
    expect(menu.getAttribute("aria-expanded")).toBe("true");
    expect(nav.className.startsWith("flex ")).toBe(true);
    fireEvent.click(menu);
    expect(menu.getAttribute("aria-expanded")).toBe("false");
    expect(nav.className.startsWith("hidden ")).toBe(true);
  });
  it("la marca enlaza a / y su ícono está oculto a lectores", () => {
    rutaFalsa = "/";
    render(createElement(Encabezado));
    const marca = enlace("Mi EPS en cifras");
    expect(marca.getAttribute("href")).toBe("/");
    expect(marca.querySelector("svg")?.getAttribute("aria-hidden")).toBe("true");
  });
});
