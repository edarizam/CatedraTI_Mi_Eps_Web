import type { IdColor } from "@/lib/eps-colores";

export type IdEps = Exclude<IdColor, "medellin">;
export interface EpsCatalogo {
  readonly epsId: IdEps;
  readonly nombre: string;
}

export const CATALOGO_EPS: readonly EpsCatalogo[] = [
  { epsId: "coosalud", nombre: "Coosalud" },
  { epsId: "nueva-eps", nombre: "Nueva EPS" },
  { epsId: "savia", nombre: "Savia Salud" },
  { epsId: "sanitas", nombre: "Sanitas" },
  { epsId: "salud-total", nombre: "Salud Total" },
  { epsId: "sura", nombre: "EPS Sura" },
];

export function esIdEps(id: string): id is IdEps {
  for (const e of CATALOGO_EPS) {
    if (e.epsId === id) return true;
  }
  return false;
}

export function nombreEps(id: IdEps): string {
  for (const e of CATALOGO_EPS) {
    if (e.epsId === id) return e.nombre;
  }
  return id;
}
