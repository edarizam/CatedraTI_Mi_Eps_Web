// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { obtenerBusqueda, obtenerBusquedaServidor, obtenerUbicacionActual, reemplazarBusqueda, suscribirUrl } from "@/lib/url-navegador";

afterEach(() => {
  window.history.replaceState(null, "", "/");
});

function suscribirContando() {
  const oyente = vi.fn();
  const quitar = suscribirUrl(oyente);
  return { oyente, quitar };
}

describe("url-navegador", () => {
  it("reemplazarBusqueda cambia solo la búsqueda, conserva ruta y fragmento, y no agrega entradas", () => {
    window.history.replaceState(null, "", "/#r");
    const largo = window.history.length;
    reemplazarBusqueda("?eps=savia");
    expect(window.location.pathname).toBe("/");
    expect(window.location.search).toBe("?eps=savia");
    expect(window.location.hash).toBe("#r");
    expect(window.history.length).toBe(largo);
  });

  it("notifica a los oyentes solo si la búsqueda cambia", () => {
    const { oyente, quitar } = suscribirContando();
    reemplazarBusqueda("?eps=sura");
    expect(oyente).toHaveBeenCalledTimes(1);
    reemplazarBusqueda("?eps=sura");
    expect(oyente).toHaveBeenCalledTimes(1);
    quitar();
  });

  it("escucha popstate y deja de hacerlo al desuscribirse", () => {
    const { oyente, quitar } = suscribirContando();
    window.dispatchEvent(new PopStateEvent("popstate"));
    expect(oyente).toHaveBeenCalledTimes(1);
    quitar();
    window.dispatchEvent(new PopStateEvent("popstate"));
    expect(oyente).toHaveBeenCalledTimes(1);
  });

  it("obtenerBusquedaServidor vale vacío y obtenerBusqueda lee location.search", () => {
    expect(obtenerBusquedaServidor()).toBe("");
    reemplazarBusqueda("?eps=coosalud");
    expect(obtenerBusqueda()).toBe("?eps=coosalud");
  });

  // B-1 (sección 10 del plan): navegación de Next, que escribe el historial sin eventos.
  it("U-1: un pushState de Next notifica tras una microtarea, no en síncrono", async () => {
    window.history.replaceState(null, "", "/");
    const { oyente, quitar } = suscribirContando();
    window.history.pushState({ __NA: true }, "", "/?eps=savia");
    expect(oyente).toHaveBeenCalledTimes(0);
    await Promise.resolve();
    expect(oyente).toHaveBeenCalledTimes(1);
    expect(obtenerBusqueda()).toBe("?eps=savia");
    quitar();
  });

  it("U-2: dos pushState seguidos producen una sola notificación", async () => {
    window.history.replaceState(null, "", "/");
    const { oyente, quitar } = suscribirContando();
    window.history.pushState({ __NA: true }, "", "/?eps=savia");
    window.history.pushState({ __NA: true }, "", "/");
    await Promise.resolve();
    expect(oyente).toHaveBeenCalledTimes(1);
    expect(obtenerBusqueda()).toBe("");
    quitar();
  });

  it("U-3: un replaceState ajeno notifica tras una microtarea", async () => {
    window.history.replaceState(null, "", "/");
    const { oyente, quitar } = suscribirContando();
    window.history.replaceState(null, "", "/?eps=sura");
    await Promise.resolve();
    expect(oyente).toHaveBeenCalledTimes(1);
    quitar();
  });

  it("U-4: reemplazarBusqueda notifica en síncrono y no vuelve a notificar después", async () => {
    window.history.replaceState(null, "", "/");
    await Promise.resolve(); // la escritura ajena de arriba avisa en una microtarea: se deja pasar antes de suscribir
    const { oyente, quitar } = suscribirContando();
    reemplazarBusqueda("?eps=sura");
    expect(oyente).toHaveBeenCalledTimes(1);
    await Promise.resolve();
    expect(oyente).toHaveBeenCalledTimes(1);
    quitar();
  });

  it("U-5: fuera de / la instantánea conserva la última búsqueda y reemplazarBusqueda no escribe", () => {
    window.history.replaceState(null, "", "/?eps=sura");
    expect(obtenerBusqueda()).toBe("?eps=sura");
    window.history.pushState(null, "", "/sobre");
    expect(obtenerBusqueda()).toBe("?eps=sura");
    reemplazarBusqueda("?eps=savia");
    expect(window.location.pathname).toBe("/sobre");
    expect(window.location.search).toBe("");
  });

  it("U-6: volver a suscribirse no instala la vigilancia dos veces", async () => {
    window.history.replaceState(null, "", "/");
    suscribirContando().quitar();
    const { oyente, quitar } = suscribirContando();
    window.history.pushState({ __NA: true }, "", "/?eps=sanitas");
    await Promise.resolve();
    expect(oyente).toHaveBeenCalledTimes(1);
    quitar();
  });

  it("U-7: obtenerUbicacionActual lee la ruta y la búsqueda reales en cualquier ruta", () => {
    window.history.replaceState(null, "", "/eps/savia?x=1#h");
    expect(obtenerUbicacionActual()).toEqual({ ruta: "/eps/savia", busqueda: "?x=1" });
  });
});
