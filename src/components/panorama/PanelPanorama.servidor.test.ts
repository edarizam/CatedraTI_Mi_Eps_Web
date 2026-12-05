// @vitest-environment node
import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { PanelPanorama } from "@/components/panorama/PanelPanorama";
import { reiniciarParaPruebas } from "@/lib/estado-back";

beforeEach(() => {
  vi.stubEnv("NEXT_PUBLIC_API_URL", "");
  reiniciarParaPruebas();
});
afterEach(() => {
  reiniciarParaPruebas();
  vi.unstubAllEnvs();
});

describe("PanelPanorama en el servidor", () => {
  it("pinta el esqueleto ocupado, sin cifras ni título (RF-6, RF-13)", () => {
    const html = renderToString(createElement(PanelPanorama));
    expect(html).toContain('role="status"');
    expect(html).toContain('aria-busy="true"');
    expect(html).not.toContain("Todo Medellín");
    expect(html).not.toContain("319,4");
    expect(html).not.toContain("de ejemplo");
    expect(html).not.toContain("<h1");
  });

  it("pinta las píldoras sin presionar y deshabilitadas (RF-17, RF-22)", () => {
    const html = renderToString(createElement(PanelPanorama));
    expect(html.split('aria-pressed="false"').length - 1).toBe(6);
    expect(html).not.toContain('aria-pressed="true"');
    expect(html).not.toContain('type="checkbox"');
    expect(html.split('disabled=""').length - 1).toBeGreaterThanOrEqual(6);
    expect(html).toContain("Podrás comparar EPS cuando conectemos con los datos.");
    expect(html).not.toContain("Quitar ");
  });
});
