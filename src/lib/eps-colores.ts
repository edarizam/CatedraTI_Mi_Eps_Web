export const IDS_COLOR = ["coosalud", "nueva-eps", "savia", "sanitas", "salud-total", "sura", "medellin"] as const;

export type IdColor = (typeof IDS_COLOR)[number];

export const COLORES_EPS: Readonly<Record<IdColor, string>> = {
  coosalud: "#D85A30",
  "nueva-eps": "#378ADD",
  savia: "#7F77DD",
  sanitas: "#D4537E",
  "salud-total": "#BA7517",
  sura: "#1D9E75",
  medellin: "#374151",
};

export type VariablesCssColores = Readonly<Record<`--eps-${IdColor}`, string>>;

export function variablesCssColores(): VariablesCssColores {
  return Object.fromEntries(IDS_COLOR.map((id) => [`--eps-${id}`, COLORES_EPS[id]])) as VariablesCssColores;
}

export function esIdColor(id: string): id is IdColor {
  return IDS_COLOR.some((c) => c === id);
}

export function colorSerie(id: string): string {
  return esIdColor(id) ? COLORES_EPS[id] : COLORES_EPS.medellin;
}

export function fondoSuave(id: string): string {
  return `${colorSerie(id)}1F`; // el color de la EPS al 12 % de opacidad (0x1F = 31/255)
}
