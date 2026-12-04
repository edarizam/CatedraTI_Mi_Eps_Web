// Único módulo del front con aritmética de cifras (RNF-1, decisión D-4 y H-1).
// Sus resultados solo llegan a `style` o a atributos del SVG; nunca a un texto ni a un atributo accesible.

export interface Dimensiones {
  readonly ancho: number;
  readonly alto: number;
  readonly margen: number;
}

export const DIMENSIONES_TENDENCIA: Dimensiones = { ancho: 640, alto: 240, margen: 12 };
export const ETIQUETAS_EJE_CELULAR = 4;
export const ETIQUETAS_EJE_ESCRITORIO = 12;

export interface LineaTrazada {
  readonly segmentos: readonly string[];
}

export interface TrazoTendencia {
  readonly alineadas: boolean;
  readonly lineas: readonly LineaTrazada[];
}

export type AlineacionEtiqueta = "inicio" | "centro" | "fin";

export interface EtiquetaEje {
  readonly indice: number;
  readonly izquierda: string;
  readonly alineacion: AlineacionEtiqueta;
}

function esFinito(v: number | null): v is number {
  return typeof v === "number" && Number.isFinite(v);
}

function redondear(n: number): number {
  return Math.round(n * 100) / 100;
}

function mayorFinito(valores: ReadonlyArray<number | null>): number | null {
  let mayor: number | null = null;
  for (const v of valores) {
    if (esFinito(v) && (mayor === null || v > mayor)) mayor = v;
  }
  return mayor;
}

function mayorDeSeries(series: ReadonlyArray<ReadonlyArray<number | null>>): number | null {
  let mayor: number | null = null;
  for (const serie of series) {
    const m = mayorFinito(serie);
    if (m !== null && (mayor === null || m > mayor)) mayor = m;
  }
  return mayor;
}

export function largosRelativos(valores: ReadonlyArray<number | null>): ReadonlyArray<string | null> {
  const mayor = mayorFinito(valores);
  if (mayor === null || mayor <= 0) return valores.map(() => null);
  return valores.map((v) => (esFinito(v) ? `${redondear(Math.min(100, Math.max(0, (v / mayor) * 100)))}%` : null));
}

export function largoPorcentaje(porcentaje: number | null): string | null {
  if (!esFinito(porcentaje)) return null;
  return `${redondear(Math.min(100, Math.max(0, porcentaje)))}%`;
}

function posicionX(i: number, n: number, dim: Dimensiones): number {
  return n === 1 ? dim.ancho / 2 : dim.margen + (i * (dim.ancho - 2 * dim.margen)) / (n - 1);
}

function posicionY(v: number, mayor: number, dim: Dimensiones): number {
  return dim.alto - dim.margen - (Math.min(mayor, Math.max(0, v)) / mayor) * (dim.alto - 2 * dim.margen);
}

export function trazarTendencia(series: ReadonlyArray<ReadonlyArray<number | null>>, dim: Dimensiones): TrazoTendencia {
  if (series.length === 0) return { alineadas: true, lineas: [] };
  const n = series[0].length;
  for (const serie of series) {
    if (serie.length !== n) return { alineadas: false, lineas: [] };
  }
  const maximo = mayorDeSeries(series);
  if (maximo === null || maximo <= 0) return { alineadas: true, lineas: series.map(() => ({ segmentos: [] })) };
  const tope: number = maximo;

  const lineas = series.map((serie) => {
    const segmentos: string[] = [];
    let tramo: string[] = [];
    const cerrar = (): void => {
      if (tramo.length === 1) segmentos.push(`${tramo[0]} ${tramo[0]}`);
      else if (tramo.length >= 2) segmentos.push(tramo.join(" "));
      tramo = [];
    };
    for (let i = 0; i < n; i += 1) {
      const v = serie[i];
      if (esFinito(v)) {
        tramo.push(`${redondear(posicionX(i, n, dim))},${redondear(posicionY(v, tope, dim))}`);
      } else {
        cerrar();
      }
    }
    cerrar();
    return { segmentos };
  });
  return { alineadas: true, lineas };
}

export function etiquetasEje(cantidad: number, maximo: number, dim: Dimensiones): readonly EtiquetaEje[] {
  if (cantidad <= 0 || maximo <= 0) return [];
  const paso = Math.max(1, Math.ceil(cantidad / maximo));
  const etiquetas: EtiquetaEje[] = [];
  for (let i = 0; i < cantidad; i += paso) {
    const izquierda = `${redondear((posicionX(i, cantidad, dim) / dim.ancho) * 100)}%`;
    const alineacion: AlineacionEtiqueta = cantidad === 1 ? "centro" : i === 0 ? "inicio" : i === cantidad - 1 ? "fin" : "centro";
    etiquetas.push({ indice: i, izquierda, alineacion });
  }
  return etiquetas;
}
