import { esIdEps, type IdEps } from "@/lib/catalogo-eps";

// Funciones puras sobre la búsqueda de la URL (`location.search`). Operan con ids de la URL, no con cifras.

function decodificar(texto: string): string | null {
  try {
    return decodeURIComponent(texto.replaceAll("+", " "));
  } catch {
    return null;
  }
}

function segmentos(busqueda: string): string[] {
  const cuerpo = busqueda.startsWith("?") ? busqueda.substring(1) : busqueda;
  return cuerpo === "" ? [] : cuerpo.split("&");
}

function esSegmentoEps(segmento: string): boolean {
  const i = segmento.indexOf("=");
  const clave = i === -1 ? segmento : segmento.substring(0, i);
  return decodificar(clave) === "eps";
}

export function leerSeleccion(busqueda: string): readonly IdEps[] {
  let texto = "";
  for (const s of segmentos(busqueda)) {
    if (esSegmentoEps(s)) {
      const i = s.indexOf("=");
      texto = i === -1 ? "" : (decodificar(s.substring(i + 1)) ?? "");
      break;
    }
  }
  const resultado: IdEps[] = [];
  for (const trozo of texto.split(",")) {
    const id = trozo.trim().toLowerCase();
    if (esIdEps(id) && !resultado.includes(id)) resultado.push(id);
  }
  return resultado;
}

export function escribirBusqueda(busqueda: string, seleccion: readonly IdEps[]): string {
  const valor = seleccion.join(",");
  const salida: string[] = [];
  let insertado = false;
  for (const s of segmentos(busqueda)) {
    if (esSegmentoEps(s)) {
      if (!insertado) {
        insertado = true;
        if (valor !== "") salida.push(`eps=${valor}`);
      }
      continue;
    }
    salida.push(s);
  }
  if (!insertado && valor !== "") salida.push(`eps=${valor}`);
  return salida.length === 0 ? "" : `?${salida.join("&")}`;
}

export function quitarDeSeleccion(seleccion: readonly IdEps[], epsId: IdEps): readonly IdEps[] {
  const resultado: IdEps[] = [];
  for (const x of seleccion) {
    if (x !== epsId) resultado.push(x);
  }
  return resultado;
}

export function alternarEnSeleccion(seleccion: readonly IdEps[], epsId: IdEps): readonly IdEps[] {
  return seleccion.includes(epsId) ? quitarDeSeleccion(seleccion, epsId) : [...seleccion, epsId];
}
