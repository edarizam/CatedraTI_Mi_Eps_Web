# Plan 004 — Comparación de EPS

Spec: `specs/004-comparacion-eps/spec.md` (aprobada). Raíz del repositorio: `C:\Users\Jose Miguel\Documents\projects\CatedraTI_Mi_Eps_Web` (abajo, `<raiz>`). Los comandos se corren con la herramienta Bash (Git Bash) desde `<raiz>`.

**Forma de ejecución acordada:** no hay `tasks.md`. El implementador ejecuta todo este plan en una sola llamada, en el orden de la sección 8: primero las pruebas (en rojo) y después el código (en verde). No hace commits. Si algo de este plan no se puede cumplir tal como está escrito, responde `BLOQUEADO:` con la salida exacta y no inventa otra solución (sección 7).

## 1. Resumen

La selección de EPS vive solo en la URL. Un almacén propio (`src/lib/url-navegador.ts`) lee `window.location.search` con `useSyncExternalStore`: en el servidor y en la hidratación vale `""`. Escribe con `window.history.replaceState`, que Next integra con su enrutador, y escucha `popstate`. No se usa `useSearchParams`, así que `/` sigue prerenderizada sin `Suspense` (D-P1). Leer, limpiar y escribir `?eps=` son funciones puras en `src/lib/seleccion-url.ts`, y el catálogo fijo de seis EPS está en `src/lib/catalogo-eps.ts`.
`usePanorama` se reorganiza en un solo estado de petición para el semestre de Medellín y para la comparación: un efecto que depende de una clave primitiva hace la petición y aborta la anterior al limpiarse, y la fase "cargando" se deriva, sin `setState` dentro del efecto (D-P2, D-8 de la spec). `useAnuncioEstado` suma los anuncios de la comparación.
La vista agrega siete componentes pequeños: barra lateral desde `lg`, botón y panel inferior con `<dialog>` nativo por debajo de `lg`, etiquetas con X, casillas, muestra de color y error de comparación. Reutiliza sin cambios los bloques, avisos y esqueletos de la 003. Sin dependencias nuevas.

## 2. Archivos

| Archivo | Acción | Única responsabilidad | RF / RNF |
| --- | --- | --- | --- |
| `src/lib/catalogo-eps.ts` | crea | Catálogo fijo de las seis EPS, tipo `IdEps` y búsquedas (3.1) | RF-1, RF-6, D-1 |
| `src/lib/catalogo-eps.test.ts` | crea | Pruebas del catálogo (6.1) | RF-1 |
| `src/lib/seleccion-url.ts` | crea | Funciones puras para leer, limpiar y escribir `?eps=`, y para agregar o quitar ids (3.2, 4.1) | RF-6 a RF-8, RF-14, RF-15, D-3, D-12 |
| `src/lib/seleccion-url.test.ts` | crea | Pruebas puras de la URL (6.2) | RF-14, RF-15, D-12 |
| `src/lib/url-navegador.ts` | crea | Almacén de `location.search`: suscripción a `popstate`, lectura y `replaceState` (3.3) | RF-13, RF-15, RF-16, RF-17 |
| `src/lib/url-navegador.test.ts` | crea | Pruebas del almacén (6.3) | RF-15, RF-16 |
| `src/lib/panorama-vista.ts` | modifica | Agregar textos fijos, tipo de anuncio y clase de botón deshabilitable (3.4) | RF-19, RF-20, RF-29, RF-30, RF-37, RF-41 |
| `src/lib/panorama-vista.test.ts` | modifica | Agregar asserts de los textos nuevos (6.4) | RF-19, RF-20, RF-41 |
| `src/hooks/useSeleccionEps.ts` | crea | Selección leída de la URL, limpieza al montar o al cambiar y escritura (3.5, 4.2) | RF-13, RF-14, RF-15, RF-16 |
| `src/hooks/useSeleccionEps.test.ts` | crea | Pruebas del hook (6.5) | RF-13 a RF-16 |
| `src/hooks/usePanorama.ts` | modifica | Estado único de petición para Medellín con semestre y comparación, modo, habilitación, textos de ayuda, semestre en modo comparación y anuncio (3.6, 4.3) | RF-7 a RF-12, RF-18 a RF-21a, RF-27 a RF-32, D-2, D-6, D-8 |
| `src/hooks/usePanorama.test.ts` | modifica | Solo renombrar `reintentarSemestre` → `reintentarPeticion` (línea 215) | RF-31 |
| `src/hooks/usePanorama.comparacion.test.ts` | crea | Pruebas del modo comparación (6.6) | RF-7 a RF-12, RF-16 a RF-21a, RF-27 a RF-32 |
| `src/hooks/useAnuncioEstado.ts` | modifica | Tercer parámetro opcional con el anuncio de la comparación (3.7, 4.4) | RF-41, D-11 |
| `src/hooks/useAnuncioEstado.test.ts` | modifica | Agregar los casos de comparación (6.7) | RF-41 |
| `src/components/panorama/MuestraColor.tsx` | crea | Cuadro de color `aria-hidden` de una EPS | RF-1, RF-5, RF-35, RF-38 |
| `src/components/panorama/SelectorEps.tsx` | crea | `fieldset` con leyenda "Comparar EPS", texto de ayuda, ranura de etiquetas y seis casillas | RF-1, RF-4, RF-18, RF-19, RF-20, RF-35, RF-37 |
| `src/components/panorama/EtiquetasEps.tsx` | crea | Etiquetas con X y foco al quitar | RF-5, RF-8, RF-18, RF-36, RF-37 |
| `src/components/panorama/BarraLateralEps.tsx` | crea | Zona de escritorio (`hidden lg:block`) con etiquetas y casillas | RF-2, RF-5 |
| `src/components/panorama/ControlesEpsCelular.tsx` | crea | Zona de celular (`lg:hidden`): botón "Comparar EPS", ayuda, etiquetas y panel | RF-3, RF-5, RF-18 a RF-20 |
| `src/components/panorama/PanelInferiorEps.tsx` | crea | `<dialog>` modal: apertura, cierre, foco, bloqueo de desplazamiento y cierre al pasar a escritorio | RF-22 a RF-26, D-10 |
| `src/components/panorama/ErrorComparacion.tsx` | crea | "No pudimos cargar la comparación." con "Reintentar" | RF-30, RF-31 |
| `src/components/panorama/PanelPanorama.tsx` | modifica | Rejilla con barra lateral, controles de celular, título y error por modo, anuncio (4.5) | RF-2, RF-3, RF-10, RF-13, RF-29, RF-30, RF-33, RF-34 |
| `src/components/panorama/PanelPanorama.comparacion.test.ts` | crea | Pruebas de la vista en jsdom (6.8) | RF-1 a RF-5, RF-18 a RF-26, RF-29 a RF-31, RF-35, RF-36, RF-41 |
| `src/components/panorama/PanelPanorama.servidor.test.ts` | modifica | Agregar un caso del selector en el HTML del servidor (6.9) | RF-13, RNF-5 |
| `src/test/panorama-completo.test.datos.ts` | modifica | Agregar `panoramaComparacion` (3.8) | pruebas |
| `src/app/globals.css` | modifica | Foco visible también en `input` (4.6) | RF-37 |

No se tocan: `src/lib/api-client.ts`, `src/lib/cache-medellin.ts`, `src/lib/estado-back.ts`, `src/hooks/useEstadoBack.ts`, `src/hooks/useCopiaLeida.ts`, `src/lib/respaldo/medellin.ts`, `src/lib/api-types.ts`, `src/lib/tipos-api.ts`, `src/lib/eps-colores.ts`, `src/lib/geometria-dibujo.ts`, `src/app/page.tsx`, `layout.tsx` ni los componentes de bloques de la 003: `BloquesPanorama`, `TarjetaIndicador`, `GraficoRanking`, `GraficoTendencia`, `ListaMotivos`, `RepartoRiesgo` y sus auxiliares (RNF-2, RNF-4).

### 2.1 Cobertura de los RF

| RF | Dónde se implementa | Dónde se prueba |
| --- | --- | --- |
| RF-1, RF-4, RF-6 | 3.1, `SelectorEps`, `alternarEnSeleccion` | 6.1, 6.2, 6.8 #1 |
| RF-2, RF-3, RF-5 | `BarraLateralEps`, `ControlesEpsCelular`, `EtiquetasEps`, 4.5 | 6.8 #1, #2; 8.6.b, 8.6.d |
| RF-7, RF-8 | 4.1, 4.3 (`alternarEps`, `quitarEps`) | 6.6 #3, #5; 6.8 #3 |
| RF-9, RF-12, RF-32 | 4.3 (efecto con clave) | 6.6 #3, #4, #6, #16 |
| RF-10, RF-33, RF-34 | 4.5 (reutiliza `BloquesPanorama` y `AvisoConexion`) | 6.6 #3; 6.8 #3 |
| RF-11 | 4.3 (cambio de modo) | 6.6 #5 |
| RF-13 | 3.3 (instantánea de servidor `""`), 4.5 (barra lateral en el esqueleto) | 6.5 #1, 6.9 |
| RF-14, RF-15 | 4.1, 4.2 | 6.2, 6.5 |
| RF-16 | 3.3 (`popstate`), remontaje en la navegación de Next | 6.3, 6.5 #4, 6.6 #13; 8.6.e |
| RF-17 | no hay escritura en almacenamiento | 6.6 #14 |
| RF-18 a RF-21a | 4.3 (`comparacionHabilitada`, `textoAyudaEps`), componentes | 6.6 #1, #2, #7, #15; 6.8 #1, #2 |
| RF-22 a RF-26 | `PanelInferiorEps`, `ControlesEpsCelular` | 6.8 #6 a #8; 8.6.d |
| RF-27, RF-28, RF-28a | 4.3 | 6.6 #10, #11, #17 |
| RF-29 a RF-31 | 4.3, 4.5, `ErrorComparacion` | 6.6 #3, #8, #9; 6.8 #3, #4 |
| RF-35 a RF-40 | componentes (3.9), 4.6 | 6.8 #5, #9; 8.6.f–g |
| RF-41 | 4.4 | 6.7, 6.8 #3, #4 |

## 3. Interfaces

Los tipos de respuesta se importan de `@/lib/tipos-api`, y `ReactElement`, `ReactNode` y `RefObject` como tipos de `"react"`. Todas las exportaciones llevan nombre. Sin `any`, sin `as` y sin `@ts-ignore` en código de producción (RNF-7). Ningún archivo de `src/lib/` usa React.

### 3.1 `src/lib/catalogo-eps.ts`

```ts
import type { IdColor } from "@/lib/eps-colores";

export type IdEps = Exclude<IdColor, "medellin">;
export interface EpsCatalogo { readonly epsId: IdEps; readonly nombre: string; }

export const CATALOGO_EPS: readonly EpsCatalogo[] = [
  { epsId: "coosalud", nombre: "Coosalud" },
  { epsId: "nueva-eps", nombre: "Nueva EPS" },
  { epsId: "savia", nombre: "Savia Salud" },
  { epsId: "sanitas", nombre: "Sanitas" },
  { epsId: "salud-total", nombre: "Salud Total" },
  { epsId: "sura", nombre: "EPS Sura" },
];

export function esIdEps(id: string): id is IdEps;   // for…of sobre CATALOGO_EPS: e.epsId === id
export function nombreEps(id: IdEps): string;       // for…of; devuelve e.nombre; al final (inalcanzable) devuelve id
```

### 3.2 `src/lib/seleccion-url.ts` (puro, sin `window`)

```ts
import type { IdEps } from "@/lib/catalogo-eps";

export function leerSeleccion(busqueda: string): readonly IdEps[];
export function escribirBusqueda(busqueda: string, seleccion: readonly IdEps[]): string;
export function alternarEnSeleccion(seleccion: readonly IdEps[], epsId: IdEps): readonly IdEps[];
export function quitarDeSeleccion(seleccion: readonly IdEps[], epsId: IdEps): readonly IdEps[];
```

`busqueda` es siempre la forma de `location.search`: `""` o empieza con `"?"`. El algoritmo está en 4.1.

### 3.3 `src/lib/url-navegador.ts`

```ts
export function suscribirUrl(oyente: () => void): () => void;
export function obtenerBusqueda(): string;          // window.location.search
export function obtenerBusquedaServidor(): string;  // ""
export function reemplazarBusqueda(busqueda: string): void;
```

Estado de módulo: `const oyentes = new Set<() => void>()`. Funciones internas:
- `notificar()`: recorre `oyentes` con `for…of` y llama a cada uno.
- `alPopstate()`: llama a `notificar()`.

`suscribirUrl`:
- agrega el oyente;
- si `oyentes.size === 1`, hace `window.addEventListener("popstate", alPopstate)`;
- devuelve una función que lo borra y, si `oyentes.size === 0`, quita el listener.

`reemplazarBusqueda(busqueda)`:
- si `busqueda === window.location.search`, termina sin hacer nada;
- si no, `window.history.replaceState(null, "", \`${window.location.pathname}${busqueda}${window.location.hash}\`)` y luego `notificar()`.

Es el único archivo de `src` (sin pruebas) que usa `window.location` o `history.` (8.6.a). La spec 006 lo reutilizará para la acción `comparar` del chat.

### 3.4 `src/lib/panorama-vista.ts` (se agrega al final; lo existente no cambia)

```ts
export const TITULO_COMPARACION = "Comparación de EPS";
export const TEXTO_AYUDA_SIN_SELECCION = "Podrás comparar EPS cuando conectemos con los datos.";
export const TEXTO_AYUDA_CON_SELECCION = "La comparación aparecerá cuando conectemos con los datos.";
export const TEXTO_ERROR_COMPARACION = "No pudimos cargar la comparación.";
export const CLASE_BOTON_DESHABILITABLE = "inline-flex min-h-11 min-w-11 items-center justify-center rounded-md border border-gray-400 bg-white px-4 text-base font-medium text-gray-900 hover:bg-gray-100 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-700";

export type FaseAnuncioComparacion = "cargando" | "lista" | "error";
export interface AnuncioComparacion { readonly clave: string; readonly fase: FaseAnuncioComparacion; }
export const TEXTOS_ANUNCIO_COMPARACION: Readonly<Record<FaseAnuncioComparacion, string>> = {
  cargando: "Cargando comparación",
  lista: "Comparación lista",
  error: "No pudimos cargar la comparación",
};
```

### 3.5 `src/hooks/useSeleccionEps.ts`

```ts
import type { IdEps } from "@/lib/catalogo-eps";

export interface ValorSeleccionEps {
  readonly seleccion: readonly IdEps[];
  readonly escribirSeleccion: (seleccion: readonly IdEps[]) => void;
}
export function useSeleccionEps(): ValorSeleccionEps;
```

El algoritmo está en 4.2.

### 3.6 `src/hooks/usePanorama.ts` (interfaz ampliada)

```ts
import type { IdEps } from "@/lib/catalogo-eps";
import type { AnuncioComparacion } from "@/lib/panorama-vista";

export type FasePanorama = "copia" | "cargando" | "error" | "semestre" | "comparacion";
export type ModoPanorama = "medellin" | "comparacion";

export interface VistaPanorama {
  // Sin cambios respecto de la 003:
  readonly copiaLeida: boolean;
  readonly estado: EstadoBack;
  readonly contador: number;
  readonly puedeReintentarConexion: boolean;
  readonly reintentarConexion: () => void;
  readonly copiaMedellin: PanoramaResponse;
  readonly copiaEsEjemplo: boolean;
  readonly fase: FasePanorama;
  readonly panoramaMostrado: PanoramaResponse | null;     // null en "cargando" y "error"
  readonly titulo: string;
  readonly semestreSeleccionado: string;
  readonly opcionesSemestre: readonly string[];
  readonly selectorHabilitado: boolean;
  readonly elegirSemestre: (semestre: string) => void;
  // Renombrado (antes reintentarSemestre):
  readonly reintentarPeticion: () => void;
  // Nuevo:
  readonly modo: ModoPanorama;
  readonly seleccion: readonly IdEps[];                   // [] mientras !copiaLeida
  readonly comparacionHabilitada: boolean;
  readonly textoAyudaEps: string | null;
  readonly alternarEps: (epsId: IdEps) => void;
  readonly quitarEps: (epsId: IdEps) => void;
  readonly anuncioComparacion: AnuncioComparacion | null;
}
export function usePanorama(): VistaPanorama;
```

Tipo interno: `interface ResultadoPeticion { readonly clave: string; readonly panorama: PanoramaResponse | null }`, donde `null` significa error. Constante interna: `const SIN_SELECCION: readonly IdEps[] = []`. Función interna: `clavePeticion(tipo: "medellin" | "comparacion", textoEps: string, semestre: string | null, intento: number): string`, que devuelve `` `${tipo}|${textoEps}|${semestre ?? ""}|${intento}` ``.

Importa `compararEps`, `obtenerPanoramaMedellin` y `tieneUrlBase` de `@/lib/api-client`; `esCopiaValida` de `@/lib/cache-medellin`; `useEstadoBack`, `useCopiaLeida` y `useSeleccionEps`; `alternarEnSeleccion` y `quitarDeSeleccion` de `@/lib/seleccion-url`; y de `@/lib/panorama-vista`: `esCopiaEjemplo`, `listaSegura`, `TITULO_COMPARACION`, `TEXTO_AYUDA_SIN_SELECCION` y `TEXTO_AYUDA_CON_SELECCION`. Ya no usa `useRef` ni `AbortController` fuera del efecto.

### 3.7 `src/hooks/useAnuncioEstado.ts`

```ts
export function useAnuncioEstado(estado: EstadoBack, copiaLeida: boolean, comparacion: AnuncioComparacion | null = null): string;
```

Estado interno: `useState<{ readonly visto: EstadoBack | null; readonly firma: string | null; readonly mensaje: string }>({ visto: null, firma: null, mensaje: "" })`. Las llamadas de la 003 con dos argumentos siguen valiendo.

### 3.8 `src/test/panorama-completo.test.datos.ts` (se agrega al final)

```ts
export function panoramaComparacion(cambios: { eps: string[]; titulo: string; semestre?: string }): PanoramaResponse {
  const semestre = cambios.semestre ?? panoramaCompleto.data.semestre;
  return {
    data: {
      ...panoramaCompleto.data,
      alcance: { tipo: "comparacion", eps: cambios.eps },
      titulo: cambios.titulo,
      resumen: `Prueba: comparación en ${semestre}.`,
      semestre,
    },
    meta: panoramaCompleto.meta,
  };
}
```

### 3.9 Componentes (`src/components/panorama/`)

No llevan `"use client"`: se vuelven cliente al importarse desde `PanelPanorama`. Las clases de Tailwind se escriben literales y completas, y se eligen con ternarios entre cadenas completas, nunca armando fragmentos. Texto solo en `text-gray-900` o `text-gray-700`, y fondos `bg-white` (RF-38, RF-40).

| Componente | Firma | Marcado y clases exactas |
| --- | --- | --- |
| `MuestraColor` | `({ epsId }: { epsId: string }): ReactElement` | `<span aria-hidden="true" className="inline-block size-3 shrink-0 rounded-sm" style={{ backgroundColor: colorSerie(epsId) }} />` |
| `SelectorEps` | `({ seleccion, habilitado, ayuda, leyendaVisible, refPrimera, etiquetas, onAlternar }: { seleccion: readonly IdEps[]; habilitado: boolean; ayuda: string \| null; leyendaVisible: boolean; refPrimera: RefObject<HTMLInputElement \| null>; etiquetas: ReactNode; onAlternar: (epsId: IdEps) => void }): ReactElement` | `const idAyuda = useId()`. `<fieldset aria-describedby={ayuda === null ? undefined : idAyuda} className="flex min-w-0 flex-col gap-3">`. Dentro, en orden: `<legend className={leyendaVisible ? "mb-1 text-lg font-semibold text-gray-900" : "sr-only"}>Comparar EPS</legend>`; si `ayuda !== null`, `<p id={idAyuda} className="text-base text-gray-700">{ayuda}</p>`; `{etiquetas}`; y `<ul className="flex flex-col gap-1">` con un `<li key={e.epsId}>` por cada `e` de `CATALOGO_EPS` (con `.map((e, i) => …)`). Cada `li` lleva `<label className={habilitado ? "flex min-h-11 cursor-pointer items-center gap-3 rounded-md px-2 text-base text-gray-900 hover:bg-gray-100" : "flex min-h-11 cursor-not-allowed items-center gap-3 rounded-md px-2 text-base text-gray-700"}>` con `<input type="checkbox" ref={i === 0 ? refPrimera : undefined} checked={seleccion.includes(e.epsId)} disabled={!habilitado} onChange={() => onAlternar(e.epsId)} className="size-5 shrink-0 accent-gray-900" />`, `<MuestraColor epsId={e.epsId} />` y `<span>{e.nombre}</span>`. |
| `EtiquetasEps` | `({ seleccion, habilitado, refInicio, onQuitar }: { seleccion: readonly IdEps[]; habilitado: boolean; refInicio: RefObject<HTMLElement \| null>; onQuitar: (epsId: IdEps) => void }): ReactElement \| null` | Ver 4.7. Si `seleccion.length === 0` devuelve `null`, después de llamar a los hooks. Si no: `<ul ref={refLista} aria-label="EPS elegidas" className="flex flex-wrap gap-2">` con, por id y en orden, `<li key={id} className="flex min-h-11 items-center gap-2 rounded-full border border-gray-300 bg-white pl-3 text-base text-gray-900">`, `<MuestraColor epsId={id} />`, `<span>{nombreEps(id)}</span>` y `<button type="button" data-eps={id} aria-label={\`Quitar ${nombreEps(id)}\`} disabled={!habilitado} onClick={() => quitar(id, i)} className="inline-flex size-11 items-center justify-center rounded-full text-gray-900 hover:bg-gray-100 disabled:cursor-not-allowed disabled:text-gray-700 disabled:hover:bg-transparent"><span aria-hidden="true">×</span></button>`. |
| `BarraLateralEps` | `({ seleccion, habilitado, ayuda, onAlternar, onQuitar }: { seleccion: readonly IdEps[]; habilitado: boolean; ayuda: string \| null; onAlternar: (epsId: IdEps) => void; onQuitar: (epsId: IdEps) => void }): ReactElement` | `const refPrimera = useRef<HTMLInputElement>(null)`. `<div data-zona="barra-lateral" className="hidden lg:block"><div className="flex flex-col gap-4 rounded-lg border border-gray-200 bg-white p-4"><SelectorEps … leyendaVisible={true} refPrimera={refPrimera} etiquetas={<EtiquetasEps seleccion={seleccion} habilitado={habilitado} refInicio={refPrimera} onQuitar={onQuitar} />} /></div></div>` |
| `ControlesEpsCelular` | mismas props que `BarraLateralEps` | `const [abierto, setAbierto] = useState(false)`, `const refBoton = useRef<HTMLButtonElement>(null)` y `const cerrar = useCallback(() => setAbierto(false), [])`. Marcado: `<div data-zona="celular" className="flex flex-col gap-3 lg:hidden">`, `<button ref={refBoton} type="button" aria-haspopup="dialog" disabled={!habilitado} onClick={() => setAbierto(true)} className={CLASE_BOTON_DESHABILITABLE}>Comparar EPS</button>`, si `ayuda !== null` `<p className="text-base text-gray-700">{ayuda}</p>`, `<EtiquetasEps seleccion habilitado refInicio={refBoton} onQuitar />` y `<PanelInferiorEps abierto={abierto} seleccion={seleccion} habilitado={habilitado} refRetorno={refBoton} onAlternar={onAlternar} onCerrar={cerrar} />`. |
| `PanelInferiorEps` | `({ abierto, seleccion, habilitado, refRetorno, onAlternar, onCerrar }: { abierto: boolean; seleccion: readonly IdEps[]; habilitado: boolean; refRetorno: RefObject<HTMLElement \| null>; onAlternar: (epsId: IdEps) => void; onCerrar: () => void }): ReactElement` | Ver 4.8. `<dialog ref={refDialogo} aria-labelledby={idTitulo} onClose={alCerrar} onClick={(e) => { if (e.target === e.currentTarget) onCerrar(); }} className="m-0 mt-auto max-h-[60vh] w-full max-w-full overflow-y-auto rounded-t-xl border-0 bg-white p-0 text-gray-900 backdrop:bg-gray-900/50">`. El contenido se dibuja solo si `abierto`: `<div className="flex flex-col gap-4 p-4">` con `<h2 id={idTitulo} className="text-lg font-semibold text-gray-900">Comparar EPS</h2>`, `<SelectorEps seleccion habilitado ayuda={null} leyendaVisible={false} refPrimera={refPrimera} etiquetas={null} onAlternar />` y `<button type="button" onClick={onCerrar} className={CLASE_BOTON}>Cerrar</button>`. |
| `ErrorComparacion` | `({ onReintentar }: { onReintentar: () => void }): ReactElement` | `<div className="flex flex-col items-start gap-3 rounded-md border border-gray-300 bg-white p-4"><p className="text-base text-gray-900">{TEXTO_ERROR_COMPARACION}</p><button type="button" onClick={onReintentar} className={CLASE_BOTON}>Reintentar</button></div>` |

## 4. Algoritmos

### 4.1 `seleccion-url.ts`

Sin `.filter`, `.reduce`, `.slice`, `.sort` ni `Number(`: se recorre con `for…of` (D-P7). Se permiten `split`, `trim`, `toLowerCase`, `indexOf`, `substring`, `includes`, `join` y `replaceAll`.

```
decodificar(texto): string | null      (interna)
  try { devolver decodeURIComponent(texto.replaceAll("+", " ")) } catch { devolver null }

segmentos(busqueda): string[]          (interna)
  cuerpo = busqueda.startsWith("?") ? busqueda.substring(1) : busqueda
  devolver cuerpo === "" ? [] : cuerpo.split("&")

esSegmentoEps(segmento): boolean       (interna)
  i = segmento.indexOf("=")
  clave = i === -1 ? segmento : segmento.substring(0, i)
  devolver decodificar(clave) === "eps"

leerSeleccion(busqueda):
  texto = ""
  para s en segmentos(busqueda):
    si esSegmentoEps(s):
      i = s.indexOf("=")
      texto = i === -1 ? "" : (decodificar(s.substring(i + 1)) ?? "")
      cortar el ciclo                                    (solo la primera aparición, D-12)
  resultado: IdEps[] = []
  para trozo en texto.split(","):
    id = trozo.trim().toLowerCase()
    si esIdEps(id) y !resultado.includes(id): resultado.push(id)
  devolver resultado

escribirBusqueda(busqueda, seleccion):
  valor = seleccion.join(",")                            (coma literal, RF-15)
  salida: string[] = []; insertado = false
  para s en segmentos(busqueda):
    si esSegmentoEps(s):
      si !insertado: insertado = true; si valor !== "": salida.push(`eps=${valor}`)
      continuar                                          (se descartan las demás apariciones)
    salida.push(s)                                       (los demás parámetros quedan tal cual)
  si !insertado y valor !== "": salida.push(`eps=${valor}`)
  devolver salida.length === 0 ? "" : `?${salida.join("&")}`

alternarEnSeleccion(seleccion, id) = seleccion.includes(id) ? quitarDeSeleccion(seleccion, id) : [...seleccion, id]
quitarDeSeleccion(seleccion, id): r = []; para x en seleccion: si x !== id: r.push(x); devolver r
```

La "URL limpia" de la spec es `escribirBusqueda(b, leerSeleccion(b))`.

### 4.2 `useSeleccionEps`

```
busqueda = useSyncExternalStore(suscribirUrl, obtenerBusqueda, obtenerBusquedaServidor)
seleccion = useMemo(() => leerSeleccion(busqueda), [busqueda])
useEffect(() => {                                                       // RF-14
  limpia = escribirBusqueda(busqueda, leerSeleccion(busqueda))
  si limpia !== busqueda: reemplazarBusqueda(limpia)
}, [busqueda])
escribirSeleccion = (s) => reemplazarBusqueda(escribirBusqueda(obtenerBusqueda(), s))   // RF-15
devolver { seleccion, escribirSeleccion }
```

El efecto no llama a ningún `setState`: `reemplazarBusqueda` avisa al almacén, y React vuelve a leer la instantánea.

### 4.3 `usePanorama`

```
{ estado, contador, reintentar, copiaMedellin: copia } = useEstadoBack()      (primero, como en la 003)
copiaLeida = useCopiaLeida()
{ seleccion: seleccionUrl, escribirSeleccion } = useSeleccionEps()
[semestreElegido, setSemestreElegido] = useState<string | null>(null)
[intento, setIntento] = useState(0)
[resultado, setResultado] = useState<ResultadoPeticion | null>(null)
[modoVisto, setModoVisto] = useState<ModoPanorama>("medellin")

seleccion = copiaLeida ? seleccionUrl : SIN_SELECCION                          (RF-13)
modo = seleccion.length > 0 ? "comparacion" : "medellin"

// Ajustes durante el render (mismo patrón que la 003):
si modoVisto !== modo:
  setModoVisto(modo)
  si modo === "medellin": setSemestreElegido(null)                            (RF-11, D-2)
si modo === "medellin" y semestreElegido !== null y semestreElegido === copia.data.semestre:
  setSemestreElegido(null)                                                     (RF-26 de la 003, solo en Medellín: D-P3)
semestreVigente =
  (modoVisto !== modo y modo === "medellin") ? null
  : (modo === "medellin" y semestreElegido === copia.data.semestre) ? null
  : semestreElegido

comparacionHabilitada = copiaLeida && estado === "listo"                       (Definiciones)
copiaEsEjemplo = esCopiaEjemplo(copia)
selectorHabilitado = copiaLeida && estado === "listo" && !copiaEsEjemplo       (RF-21 de la 003; RF-27)
textoEps = seleccion.join(",")
tipoPeticion = modo === "comparacion" ? (comparacionHabilitada ? "comparacion" : null)
             : (semestreVigente !== null ? "medellin" : null)
clave = tipoPeticion === null ? null : clavePeticion(tipoPeticion, textoEps, semestreVigente, intento)

useEffect(() => {                                                              // D-8: una sola petición viva
  si tipoPeticion === null: return
  controlador = new AbortController()
  claveActual = clavePeticion(tipoPeticion, textoEps, semestreVigente, intento)
  semestre = semestreVigente ?? undefined
  promesa = tipoPeticion === "comparacion"
    ? compararEps(textoEps.split(","), semestre, controlador.signal)           (RF-9, RF-21, RF-27)
    : obtenerPanoramaMedellin(semestre, controlador.signal)                    (RF-22 de la 003)
  void promesa.then((r) => {
    si controlador.signal.aborted: return                                      (RF-12, RF-32)
    si r.ok y esCopiaValida(r.datos): setResultado({ clave: claveActual, panorama: r.datos })
    si no, si !r.ok y r.error.tipo === "cancelada": return
    si no: setResultado({ clave: claveActual, panorama: null })                (RF-30, RF-29 de la 003)
  })
  return () => controlador.abort()                                             (cambio de modo, selección, semestre o desmontaje)
}, [tipoPeticion, textoEps, semestreVigente, intento])

vigente = clave !== null && resultado !== null && resultado.clave === clave ? resultado : null
fase = clave === null ? "copia"
     : vigente === null ? "cargando"
     : vigente.panorama === null ? "error"
     : tipoPeticion === "comparacion" ? "comparacion" : "semestre"
panoramaMostrado = fase === "copia" ? copia : (vigente?.panorama ?? null)
titulo = modo === "comparacion" && (fase === "cargando" || fase === "error")
       ? TITULO_COMPARACION                                                    (RF-29, RF-30)
       : (panoramaMostrado ?? copia).data.titulo                               (RF-10: data.titulo al dibujar)
semestreSeleccionado = fase === "comparacion" && panoramaMostrado !== null
       ? panoramaMostrado.data.semestre                                        (RF-28a, D-6)
       : semestreVigente ?? copia.data.semestre
lista = listaSegura(copia.data.semestresDisponibles)
opcionesSemestre = lista.includes(semestreSeleccionado) ? lista : [semestreSeleccionado, ...lista]
textoAyudaEps = comparacionHabilitada ? null
              : seleccion.length === 0 ? TEXTO_AYUDA_SIN_SELECCION : TEXTO_AYUDA_CON_SELECCION   (RF-19, RF-20, RF-21a)
anuncioComparacion = tipoPeticion === "comparacion" && clave !== null
  ? { clave, fase: fase === "cargando" ? "cargando" : fase === "error" ? "error" : "lista" }
  : null

elegirSemestre(s):
  si !selectorHabilitado: return
  setSemestreElegido(s === copia.data.semestre ? null : s)                     (RF-22/23 de la 003; RF-27, RF-28)
reintentarPeticion():
  si fase === "error": setIntento((n) => n + 1)                                (RF-31; RF-30 de la 003)
alternarEps(id):
  si !comparacionHabilitada: return                                            (RF-18)
  escribirSeleccion(alternarEnSeleccion(seleccion, id))                        (RF-7, RF-8)
quitarEps(id):
  si !comparacionHabilitada: return
  escribirSeleccion(quitarDeSeleccion(seleccion, id))                          (RF-8)

devolver todos los campos de 3.6 (puedeReintentarConexion: tieneUrlBase(), reintentarConexion: reintentar)
```

Notas:
- Ningún `setState` es síncrono dentro de un efecto: `setResultado` va en la promesa (regla `react-hooks/set-state-in-effect`).
- Las dependencias del efecto son todas primitivas.
- Nunca escribe `localStorage` (RF-17).
- `intento` forma parte de la clave, así que "Reintentar" cambia la clave, vuelve a "cargando" y repite la misma petición.

### 4.4 `useAnuncioEstado`

```
firma = comparacion === null ? null : `${comparacion.clave}|${comparacion.fase}`
si copiaLeida y s.visto === null:
  set({ visto: estado, firma, mensaje: "" })                                   (no anuncia el estado al montarse)
si no, si copiaLeida y s.visto !== estado:
  set({ visto: estado, firma, mensaje: TEXTOS_ANUNCIO[estado] })               (RF-14 de la 003; gana si coinciden: D-P6)
si no, si copiaLeida y s.firma !== firma:
  set({ visto: estado, firma, mensaje: comparacion === null ? s.mensaje : TEXTOS_ANUNCIO_COMPARACION[comparacion.fase] })   (RF-41)
devolver copiaLeida ? s.mensaje : ""
```

Una petición cancelada no tiene su propia firma: la reemplaza la siguiente ("Cargando comparación" otra vez), y nunca se anuncia como error.

### 4.5 `PanelPanorama`

```
vista = usePanorama(); anuncio = useAnuncioEstado(vista.estado, vista.copiaLeida, vista.anuncioComparacion)
<div className="flex flex-col gap-6">
  <RegionEstado mensaje={anuncio} />
  <div className="flex flex-col gap-6 lg:grid lg:grid-cols-[16rem_minmax(0,1fr)] lg:items-start lg:gap-8">
    <BarraLateralEps seleccion={vista.seleccion} habilitado={vista.comparacionHabilitada} ayuda={vista.textoAyudaEps}
                     onAlternar={vista.alternarEps} onQuitar={vista.quitarEps} />                  (también en el esqueleto: RF-13)
    <div className="flex min-w-0 flex-col gap-6">
      si !vista.copiaLeida: <EsqueletoPanorama />
      si no:
        <header> h1 {vista.titulo}; resumen si panoramaMostrado; <EsqueletoResumen /> si fase === "cargando" </header>   (igual que la 003)
        <AvisoEjemplo /> si panoramaMostrado y esCopiaEjemplo(panoramaMostrado)
        <AvisoConexion … />                                                                          (sin cambios, RF-34)
        <SelectorSemestre … />
        <ControlesEpsCelular (mismas props que BarraLateralEps) />                                   (RF-3)
        si fase === "cargando": <EsqueletoBloques />                                                 (RF-29)
        si fase === "error": vista.modo === "comparacion"
            ? <ErrorComparacion onReintentar={vista.reintentarPeticion} />                           (RF-30)
            : <ErrorSemestre semestre={vista.semestreSeleccionado} onReintentar={vista.reintentarPeticion} />
        si panoramaMostrado: <BloquesPanorama panorama={vista.panoramaMostrado} />                   (RF-10, RF-33)
    </div>
  </div>
</div>
```

`page.tsx` no cambia. En el esqueleto, `vista.seleccion` vale `[]`, `comparacionHabilitada` es `false` y `textoAyudaEps` es `TEXTO_AYUDA_SIN_SELECCION`, igual en el servidor y en la hidratación.

### 4.6 `src/app/globals.css` (un cambio)

`:where(a, button, select):focus-visible` pasa a `:where(a, button, select, input):focus-visible`, con el mismo cuerpo. Nada más cambia.

### 4.7 `EtiquetasEps` (foco de RF-36)

```
refLista = useRef<HTMLUListElement>(null)
focoPendiente = useRef<IdEps | "inicio" | null>(null)
useEffect(() => {
  p = focoPendiente.current; si p === null: return
  focoPendiente.current = null
  si p === "inicio": refInicio.current?.focus(); return
  refLista.current?.querySelector<HTMLButtonElement>(`button[data-eps="${p}"]`)?.focus()
}, [seleccion, refInicio])
quitar(id, i):
  focoPendiente.current = seleccion[i + 1] ?? seleccion[i - 1] ?? "inicio"
  onQuitar(id)
```

### 4.8 `PanelInferiorEps`

```
refDialogo = useRef<HTMLDialogElement>(null); refPrimera = useRef<HTMLInputElement>(null); idTitulo = useId()
alCerrar = () => { onCerrar(); refRetorno.current?.focus() }                    (RF-24: Escape, "Cerrar" o fondo)
useEffect(() => {                                                              (RF-22)
  d = refDialogo.current; si d === null: return
  si abierto y !d.open: d.showModal(); refPrimera.current?.focus()
  si !abierto y d.open: d.close()
}, [abierto])
useEffect(() => {                                                              (RF-25)
  si !abierto: return
  html = document.documentElement; previo = html.style.overflow; html.style.overflow = "hidden"
  return () => { html.style.overflow = previo }
}, [abierto])
useEffect(() => {                                                              (RF-26, D-9)
  si !abierto o typeof window.matchMedia !== "function": return
  consulta = window.matchMedia("(min-width: 1024px)")
  alCambiar = () => { si consulta.matches: onCerrar() }
  consulta.addEventListener("change", alCambiar)
  return () => consulta.removeEventListener("change", alCambiar)
}, [abierto, onCerrar])
```

`showModal()` vuelve inerte el resto de la página: el foco no sale del panel hacia la página (RF-25), Escape dispara `close` y `::backdrop` da el fondo oscuro. `"(min-width: 1024px)"` es el `lg` de Tailwind (D-9).

## 5. Decisiones

| Id | Decisión | Alternativa descartada y por qué |
| --- | --- | --- |
| D-P1 | La URL se lee con un almacén propio sobre `location.search` (`useSyncExternalStore`, instantánea de servidor `""`) y se escribe con `history.replaceState(null, "", url)`, que Next integra con su enrutador sin recargar ni remontar. `popstate` cubre Atrás y Adelante. **Corregido por D-P11 (bloqueo B-1):** un `Link` de Next que solo cambia `?eps=` **no** remonta la página. Con `cacheComponents`, Next conserva las páginas con `<Activity>` y escribe el historial sin emitir eventos, así que el almacén también vigila `pushState` y `replaceState` (sección 10). | `useSearchParams` + `router.replace`: obliga a envolver en `Suspense` y hace que esa parte se renderice en el cliente en el prerender (docs de Next 16, `use-search-params.md`, "Prerendering"), y `router.replace` pide de nuevo la página al servidor. |
| D-P2 | Las peticiones (semestre de Medellín y comparación) salen de **un** efecto con dependencias primitivas. Su limpieza aborta la petición anterior, y "cargando" se deriva de que el último resultado no es de la clave actual. Reemplaza D-P3 de la 003 (petición en el manejador). | Mantener la petición en el manejador: no cubre RF-16 (cambio de URL externo) ni RF-21 (pedir sola al pasar a `listo`). Un efecto con `setState("cargando")`: lo prohíbe `react-hooks/set-state-in-effect`. |
| D-P3 | El descarte de RF-26 de la 003 (la copia pasa a tener el semestre elegido) se aplica solo en modo Medellín. En modo comparación se conserva el elegido: la clave no cambia y la comparación no se vuelve a pedir, que es lo que pide el caso límite. Al volver a Medellín, RF-11 lo descarta igual. | Descartarlo también en comparación: cambia la clave y provoca una petición nueva sin `semestre`, que el caso límite excluye. |
| D-P4 | Panel inferior con `<dialog>` nativo y `showModal()`: resto de la página inerte, Escape, `::backdrop`. El desplazamiento se bloquea con `overflow: hidden` en `<html>`, y el foco va a la primera casilla y vuelve al botón de forma explícita. El contenido se dibuja solo si `abierto`. | Librería de diálogos o *focus trap*: dependencia nueva (RNF-6). `div` con `role="dialog"`: exige escribir a mano la inercia y la trampa de foco. |
| D-P5 | Lo que cambia con el ancho se hace solo con CSS: barra lateral `hidden lg:block` y controles de celular `lg:hidden`, ambos en el DOM. `matchMedia` solo se usa para cerrar el panel al pasar a `lg` (RF-26). | Elegir la zona con `matchMedia` en el render: el servidor no conoce el ancho y habría diferencias de hidratación. |
| D-P6 | Una sola región de estado. `useAnuncioEstado` recibe un tercer parámetro opcional. Si en el mismo render cambian el estado del back y la comparación, gana el estado del back ("Conectado con los datos"); el siguiente cambio de la comparación ("Comparación lista") sí se anuncia. | Dos regiones `role="status"`: la 003 y sus pruebas exigen exactamente una. Concatenar los dos textos: sería un texto que la spec no define. |
| D-P7 | `seleccion-url.ts` recorre con `for…of`, así que las búsquedas de RNF-1 siguen sin coincidencias y no se usa la excepción que permite la spec. | Usar `.filter` amparado en la excepción: funciona, pero obliga al revisor a mirar coincidencias una por una. |
| D-P8 | Las etiquetas van dentro del `fieldset`, después de la leyenda visible "Comparar EPS", que hace de encabezado. Así el orden del DOM, el de foco y el visual coinciden, y no hay un `h2` antes del `h1`. | Un `h2` en la barra lateral: quedaría antes del `h1` del panorama en el DOM. |
| D-P9 | `reintentarSemestre` pasa a llamarse `reintentarPeticion`, porque ahora repite la petición del modo actual (RF-31). | Mantener el nombre: diría "semestre" donde se repite una comparación. |
| D-P10 | Para la verificación visual con datos se usa un servidor falso en el scratchpad (8.6.d), fuera del repositorio. | Desplegar o levantar el back: no existe aún (S-2). |
| D-P11 | (B-1) `url-navegador.ts` envuelve una sola vez `history.pushState` y `history.replaceState`, sin restaurarlos nunca. El aviso a los oyentes va en una microtarea, porque Next escribe el historial dentro de `useInsertionEffect`, donde React prohíbe programar actualizaciones. La instantánea solo sigue a `location.search` cuando `pathname === "/"`; fuera de `/` conserva el último valor. `usePanorama` no repite una petición cuya clave ya tiene resultado. Detalle en la sección 10. | Ver 10.6. |

**Dependencias nuevas: ninguna.**

## 6. Pruebas (primero en rojo, luego en verde)

Todas con Vitest (`pnpm test`). Las de hooks y componentes:
- repiten la preparación de `src/hooks/usePanorama.test.ts`: los mismos `BASE`, `CLAVE`, `respuestaJson`, `salud`, `nuncaResponde` y `avanzar`, temporizadores falsos, `vi.stubEnv` y `vi.stubGlobal("fetch", fetchFalso)`, y el mismo `afterEach`;
- agregan en `afterEach` `window.history.replaceState(null, "", "/")`;
- fijan la URL inicial con `window.history.replaceState(null, "", "<url>")` antes de `render` o `renderHook`.

**Enrutador del `fetch` falso.** Es el de `usePanorama.test.ts`, con dos ramas más, que van antes del `return nuncaResponde`:
- URL que contiene `/panorama/comparacion?`: se guarda `{ url, signal: init?.signal ?? undefined, resolver }` en la lista `comparaciones` y la promesa se rechaza con `new DOMException("Abortada", "AbortError")` si la señal se aborta.
- `saludDiferida === true` y URL que termina en `/salud`: devuelve una promesa cuyo `resolver` se guarda en `resolverSalud` (esta rama va antes de la de `/salud` existente).

"**Listo con copia real**" es lo mismo que en la 003: URL base, `localStorage.setItem(CLAVE, JSON.stringify(panoramaCompleto))`, montar y `await avanzar(0)`. Para resolver una petición se usa `resolver(respuestaJson(cuerpo, estado))` y luego `await avanzar(0)`.

### 6.1 `src/lib/catalogo-eps.test.ts`

- `CATALOGO_EPS.map((e) => e.epsId)` → `["coosalud", "nueva-eps", "savia", "sanitas", "salud-total", "sura"]`, y los nombres → `["Coosalud", "Nueva EPS", "Savia Salud", "Sanitas", "Salud Total", "EPS Sura"]`.
- `esIdEps("savia")` → `true`; `esIdEps("medellin")`, `esIdEps("Savia")` y `esIdEps("")` → `false`.
- `nombreEps("sura")` → `"EPS Sura"`.

### 6.2 `src/lib/seleccion-url.test.ts` (RF-14, RF-15, D-3, D-12)

| `leerSeleccion(entrada)` | Esperado |
| --- | --- |
| `""`, `"?eps="`, `"?eps=,,"`, `"?eps=medellin"`, `"?x=1"`, `"?eps=%E0%A4%A"` | `[]` |
| `"?eps=savia,sura"` | `["savia", "sura"]` |
| `"?eps=savia,savia"` | `["savia"]` |
| `"?eps=foo,sura"` | `["sura"]` |
| `"?eps=sura,,savia"` | `["sura", "savia"]` |
| `"?eps=Savia"` | `["savia"]` |
| `"?eps=savia,%20sura"` y `"?eps=savia,+sura"` | `["savia", "sura"]` |
| `"?eps=savia%2Csura"` | `["savia", "sura"]` |
| `"?eps=savia&eps=sura"` | `["savia"]` |
| `"?x=1&eps=sura"` | `["sura"]` |

| `escribirBusqueda(busqueda, seleccion)` | Esperado |
| --- | --- |
| `("", [])` | `""` |
| `("", ["savia", "sura"])` | `"?eps=savia,sura"` |
| `("?eps=sura&x=1", ["sura", "savia"])` | `"?eps=sura,savia&x=1"` |
| `("?x=1&eps=savia&y=2", [])` | `"?x=1&y=2"` |
| `("?eps=savia&eps=sura", ["savia"])` | `"?eps=savia"` |
| `("?x=a%20b", ["sura"])` | `"?x=a%20b&eps=sura"` |

**URL limpia** (`escribirBusqueda(b, leerSeleccion(b))`), con los casos límite de la spec:

| Entrada | Esperado |
| --- | --- |
| `"?eps="` y `"?eps=,,"` | `""` |
| `"?eps=savia,savia"` | `"?eps=savia"` |
| `"?eps=foo,sura"` | `"?eps=sura"` |
| `"?eps=sura,,savia"` | `"?eps=sura,savia"` |
| `"?eps=Savia"` | `"?eps=savia"` |
| `"?eps=savia,%20sura"` | `"?eps=savia,sura"` |
| `"?eps=savia%2Csura"` | `"?eps=savia,sura"` |
| `"?eps=savia&eps=sura"` | `"?eps=savia"` |
| `"?eps=medellin"` | `""` |
| `"?eps=sura&x=1"` | igual a la entrada |

- `alternarEnSeleccion(["savia"], "sura")` → `["savia", "sura"]`.
- `alternarEnSeleccion(["savia", "sura"], "savia")` → `["sura"]`.
- `quitarDeSeleccion(["sura", "savia", "sanitas"], "savia")` → `["sura", "sanitas"]`.
- Con las seis EPS, `alternarEnSeleccion` del sexto id da una lista de 6 elementos (RF-6).

### 6.3 `src/lib/url-navegador.test.ts` (jsdom)

- Con la URL en `"/#r"`, `reemplazarBusqueda("?eps=savia")` deja `location.pathname === "/"`, `location.search === "?eps=savia"` y `location.hash === "#r"`. `window.history.length` no cambia.
- Un oyente suscrito se llama 1 vez por `reemplazarBusqueda("?eps=sura")`, y 0 veces si se repite con la misma búsqueda.
- Tras `window.dispatchEvent(new PopStateEvent("popstate"))`, el oyente se llama 1 vez. Tras desuscribirlo, 0 veces.
- `obtenerBusquedaServidor()` → `""`.

### 6.4 `src/lib/panorama-vista.test.ts` (se agrega)

Los valores exactos de `TITULO_COMPARACION`, `TEXTO_AYUDA_SIN_SELECCION`, `TEXTO_AYUDA_CON_SELECCION`, `TEXTO_ERROR_COMPARACION` y los tres de `TEXTOS_ANUNCIO_COMPARACION` (3.4).

### 6.5 `src/hooks/useSeleccionEps.test.ts` (jsdom)

| # | Caso | Esperado |
| --- | --- | --- |
| 1 | URL `"/?eps=Savia,%20sura&x=1#r"`; `renderHook(useSeleccionEps)` | `seleccion` = `["savia", "sura"]`; tras el efecto, `location.search === "?eps=savia,sura&x=1"` y `location.hash === "#r"` (RF-14) |
| 2 | URL `"/?eps=foo"` | `seleccion` = `[]`, `location.search === ""` |
| 3 | URL `"/"`; `act(() => escribirSeleccion(["sura", "savia"]))` | `location.search === "?eps=sura,savia"`, `seleccion` = `["sura", "savia"]`, `history.length` igual que antes (S-3). Luego `escribirSeleccion([])` → `location.search === ""` (RF-15) |
| 4 | URL `"/"`; `window.history.pushState(null, "", "/?eps=sanitas")` y `act(() => window.dispatchEvent(new PopStateEvent("popstate")))` | `seleccion` = `["sanitas"]` (RF-16) |

### 6.6 `src/hooks/usePanorama.comparacion.test.ts`

URL de comparación esperada: `C(x) = \`${BASE}/panorama/comparacion?eps=${x}\``. Ejemplo: `C("savia&semestre=2025-S1")`.

| # | Preparación | Esperado |
| --- | --- | --- |
| 1 | Sin URL base (`vi.stubEnv("NEXT_PUBLIC_API_URL", "")`), copia real, URL `"/?eps=savia"` | `seleccion` = `["savia"]`, `modo === "comparacion"`, `comparacionHabilitada === false`, `textoAyudaEps === TEXTO_AYUDA_CON_SELECCION`, `fase === "copia"`, `titulo === "Todo Medellín"`; ningún fetch contiene `/panorama/comparacion` (RF-18, RF-20, D-4) |
| 2 | Sin URL base, URL `"/"` | `textoAyudaEps === TEXTO_AYUDA_SIN_SELECCION` (RF-19) |
| 3 | Listo con copia real, URL `"/"`; `act(() => alternarEps("savia"))` | `location.search === "?eps=savia"`; `comparaciones[0].url === C("savia")`; `fase === "cargando"`, `titulo === "Comparación de EPS"`, `panoramaMostrado === null`, `anuncioComparacion?.fase === "cargando"`, `textoAyudaEps === null`. Al resolver con `panoramaComparacion({ eps: ["savia"], titulo: "Comparación de 1 EPS" })`: `fase === "comparacion"`, `titulo === "Comparación de 1 EPS"`, `semestreSeleccionado === "2026-S1"`, `anuncioComparacion?.fase === "lista"` (RF-7, RF-9, RF-10, RF-21a, RF-29, RF-28a) |
| 4 | Listo; `alternarEps("savia")` y luego `alternarEps("sura")`; resolver primero la segunda y después la primera | La señal de `comparaciones[0]` tiene `aborted === true`; `comparaciones[1].url === C("savia,sura")`; el título final es el de la segunda respuesta; nunca hubo `fase === "error"` (RF-9, RF-12, RF-32) |
| 5 | Listo; `alternarEps("savia")` (petición en curso) y luego `quitarEps("savia")` | Señal abortada; `fase === "copia"`, `modo === "medellin"`, `location.search === ""`; solo hubo una petición de comparación (RF-11) |
| 6 | Listo; `elegirSemestre("2025-S1")` (Medellín en curso); `alternarEps("savia")`; resolver la de Medellín con `variantePanorama({ semestre: "2025-S1" })` | La señal de la petición de Medellín tiene `aborted === true`; `comparaciones[0].url === C("savia&semestre=2025-S1")`; `fase === "cargando"` (no dibuja Medellín). Al resolver la comparación: `fase === "comparacion"` (D-8) |
| 7 | URL base, copia real, `saludDiferida = true`, URL `"/?eps=savia,sura"`; montar y `avanzar(0)` | `estado === "conectando"`, sin petición de comparación. `resolverSalud(salud("2026-06"))` y `avanzar(0)` → `comparaciones[0].url === C("savia,sura")` sin acción de la persona (RF-21, D-4) |
| 8 | Listo; `alternarEps("savia")`; resolver con `respuestaJson({ type: "x", title: "x", status: 400 }, 400)` | `fase === "error"`, `titulo === "Comparación de EPS"`, `anuncioComparacion?.fase === "error"`. `act(() => reintentarPeticion())` → `comparaciones[1].url === C("savia")` y `fase === "cargando"` (RF-30, RF-31) |
| 9 | Listo, modo Medellín; `elegirSemestre("2025-S1")`; resolver la petición de semestre con estado 503 | `fase === "error"`. `reintentarPeticion()` → una segunda petición con `/panorama/medellin?semestre=2025-S1` (RF-31 en modo Medellín) |
| 10 | Listo; `alternarEps("savia")` y resolver; `elegirSemestre("2025-S1")` | `comparaciones[1].url === C("savia&semestre=2025-S1")`; no hubo petición con `/panorama/medellin?semestre=`; mientras carga, `semestreSeleccionado === "2025-S1"`. Luego `elegirSemestre("2026-S1")` → `comparaciones[2].url === C("savia")` (RF-27, RF-28, RF-28a) |
| 11 | Listo; `alternarEps("savia")`; resolver con `panoramaComparacion({ eps: ["savia"], titulo: "T", semestre: "2024-S2" })` | `semestreSeleccionado === "2024-S2"` y `opcionesSemestre[0] === "2024-S2"` (RF-28a, D-6) |
| 12 | URL base, **sin** copia guardada, `/salud` con `"2026-06"` y la actualización de Medellín sin resolver (copia de ejemplo) | `comparacionHabilitada === true`, `selectorHabilitado === false`; `alternarEps("savia")` → `comparaciones[0].url === C("savia")`, sin `semestre` (caso límite) |
| 13 | Listo, URL `"/"`; `window.history.pushState(null, "", "/?eps=sura")` y `popstate` dentro de `act` | `comparaciones[0].url === C("sura")` (RF-16) |
| 14 | Tras el caso 3 resuelto | `localStorage.length === 1` y `localStorage.getItem(CLAVE) === JSON.stringify(panoramaCompleto)` (RF-17) |
| 15 | Con URL base y `/salud` que nunca responde; `alternarEps("savia")` | `location.search === ""` y sin peticiones de comparación (RF-18) |
| 16 | Listo, URL `"/?eps=sura,savia"` | `comparaciones[0].url === C("sura,savia")`: respeta el orden (RF-9) |
| 17 | Listo con `versionSalud = "2026-07"` (actualización pendiente); `alternarEps("savia")` y resolver; `elegirSemestre("2025-S2")` y resolver con `panoramaComparacion({ eps: ["savia"], titulo: "T2", semestre: "2025-S2" })`; resolver la actualización con `variantePanorama({ semestre: "2025-S2", datosHasta: "2026-07" })` | No hay una cuarta petición de comparación (`comparaciones.length === 2`), `fase === "comparacion"` y `titulo === "T2"` (caso límite, D-P3) |

### 6.7 `src/hooks/useAnuncioEstado.test.ts` (se agrega; los casos existentes no cambian)

Con `renderHook(({ e, l, c }) => useAnuncioEstado(e, l, c), { initialProps })` y `rerender`:
- Desde `{ e: "listo", l: true, c: null }` → `""`.
  - `c: { clave: "k1", fase: "cargando" }` → `"Cargando comparación"`.
  - `{ k1, "lista" }` → `"Comparación lista"`.
  - `{ k2, "cargando" }` → `"Cargando comparación"`.
  - `{ k2, "error" }` → `"No pudimos cargar la comparación"`.
  - `c: null` → sigue `"No pudimos cargar la comparación"`.
- Desde `{ "conectando", true, null }`:
  - `{ "listo", true, { k1, "cargando" } }` → `"Conectado con los datos"` (D-P6).
  - Luego `{ k1, "lista" }` → `"Comparación lista"`.
- `{ "listo", false, { k1, "cargando" } }` → `""`.

### 6.8 `src/components/panorama/PanelPanorama.comparacion.test.ts` (jsdom)

**Ayudantes:**
- `zona(n)` = `container.querySelector(\`[data-zona="${n}"]\`)` con `within` de testing-library.
- En `beforeEach`:
  - se guardan los originales y se asigna `HTMLDialogElement.prototype.showModal = function (this: HTMLDialogElement) { this.setAttribute("open", ""); }` y `HTMLDialogElement.prototype.close = function (this: HTMLDialogElement) { this.removeAttribute("open"); this.dispatchEvent(new Event("close")); }`;
  - `vi.stubGlobal("matchMedia", () => media)`, con `media = { matches: false, addEventListener: (_t: string, f: () => void) => { oyenteMedia = f; }, removeEventListener: () => { oyenteMedia = null; } }`.
- En `afterEach` se reponen los originales de `showModal` y `close`.

| # | Preparación | Esperado |
| --- | --- | --- |
| 1 | Sin URL base, URL `"/"` | En `barra-lateral`: grupo con nombre "Comparar EPS", 6 casillas `disabled`, sin marcar, con los nombres en el orden del catálogo, y el texto `TEXTO_AYUDA_SIN_SELECCION`. En `celular`: botón "Comparar EPS" `disabled` y el mismo texto. `TEXTO_AYUDA_CON_SELECCION` no está (RF-1, RF-2, RF-3, RF-18, RF-19) |
| 2 | Sin URL base, copia real, URL `"/?eps=savia"` | En cada zona: un botón "Quitar Savia Salud" `disabled`, el texto `TEXTO_AYUDA_CON_SELECCION` y no el de `SIN_SELECCION`. `h1` = `"Todo Medellín"`. La casilla "Savia Salud" de la barra lateral está marcada (RF-4, RF-5, RF-20, RF-21a) |
| 3 | Listo con copia real, URL `"/"`; `fireEvent.click` en la casilla "Savia Salud" de `barra-lateral` | `location.search === "?eps=savia"`; existe `[aria-busy="true"]`; `h1` = `"Comparación de EPS"`; `role="status"` = `"Cargando comparación"`. Al resolver con `panoramaComparacion({ eps: ["savia"], titulo: "Comparación de 1 EPS" })`: `h1` = `"Comparación de 1 EPS"`, `status` = `"Comparación lista"` y el resumen `"Prueba: comparación en 2026-S1."` (RF-7, RF-10, RF-29, RF-41) |
| 4 | Como 3, pero se resuelve con estado 500 | Se ve `TEXTO_ERROR_COMPARACION` con un botón "Reintentar"; `status` = `"No pudimos cargar la comparación"`; las casillas siguen habilitadas. Al pulsar "Reintentar", hay una segunda petición con la misma URL (RF-30, RF-31) |
| 5 | Listo, URL `"/?eps=savia,sura"`, comparación resuelta | En `barra-lateral`: clic en "Quitar Savia Salud" → `document.activeElement` es "Quitar EPS Sura"; clic en él → `activeElement` es la primera casilla (Coosalud). Otra vez con `"/?eps=sura"`: en `celular`, clic en "Quitar EPS Sura" → `activeElement` es el botón "Comparar EPS" (RF-36) |
| 6 | Listo, URL `"/"`; clic en "Comparar EPS" (`celular`) | El `dialog` tiene `open`; `activeElement` es la primera casilla dentro del `dialog`; `document.documentElement.style.overflow === "hidden"`. Clic en la casilla "Sanitas" del `dialog` → `location.search === "?eps=sanitas"` y el `dialog` sigue abierto. Clic en "Cerrar" → sin `open`, `activeElement` es "Comparar EPS" y `overflow === ""` (RF-22 a RF-25, D-5) |
| 7 | Como 6, con el panel abierto; `media.matches = true` y `act(() => oyenteMedia?.())` | El `dialog` queda sin `open` (RF-26) |
| 8 | Como 6, con el panel abierto; `act(() => dialog.dispatchEvent(new Event("close")))` | Panel cerrado y `activeElement` es "Comparar EPS" (Escape, RF-24) |
| 9 | URL `"/"` | Todo elemento con `style` que contenga `background-color` dentro de `barra-lateral` tiene `aria-hidden="true"`; el `legend` dice `"Comparar EPS"` (RF-35) |

Las pruebas de `PanelPanorama.test.ts` de la 003 no cambian y deben seguir en verde.

### 6.9 `src/components/panorama/PanelPanorama.servidor.test.ts` (se agrega un caso)

`renderToString(createElement(PanelPanorama))` da un HTML con exactamente 6 apariciones de `type="checkbox"`, ninguna de `checked=""`, al menos 6 de `disabled=""`, el texto `"Podrás comparar EPS cuando conectemos con los datos."` y ninguna de `"Quitar "` (RF-13).

## 7. Riesgos

| Riesgo | Cómo se nota | Qué hacer |
| --- | --- | --- |
| `react-hooks/set-state-in-render` o `react-hooks/refs` marcan los ajustes de 4.3 o el foco de 4.7 | Error de `pnpm lint` | `BLOQUEADO:` con la salida. No mover las peticiones a manejadores ni desactivar reglas. |
| jsdom no tiene `HTMLDialogElement` | `ReferenceError` en 6.8 | `BLOQUEADO:` con el error |
| El clic en el enlace "Mi EPS en cifras" desde `/?eps=savia` no limpia la selección (Next no remonta ni vuelve a renderizar la página) | Paso 8.6.e. **Ocurrió (B-1)** | Resuelto en la sección 10 (D-P11). No agregar `useSearchParams` ni dependencias. |
| (B-1) Otra librería o el propio Next vuelve a reemplazar `history.pushState` sin llamar a la función anterior | Las pruebas 10.3 pasan, pero en Chrome el enlace vuelve a fallar | `BLOQUEADO:` con lo observado en 10.5 |
| `history.replaceState` provoca una petición RSC o un remontaje (se pierden el semestre elegido o la comparación) | En la pestaña Red aparece una petición `?_rsc=` al marcar una casilla, o vuelve el esqueleto | `BLOQUEADO:` con la captura de Red |
| En `pnpm dev`, Strict Mode ejecuta dos veces el efecto: una petición cancelada más | Una petición `(canceled)` en Red al montar con `?eps=` | Esperado solo en desarrollo; anotarlo en el informe |
| Advertencia de hidratación por la barra lateral | Consola de Chrome | Revisar que la barra lateral use `vista.seleccion` (vale `[]` hasta `copiaLeida`). Si persiste, `BLOQUEADO:` |
| `backdrop:` o `max-h-[60vh]` no se generan en Tailwind 4 | El fondo no se oscurece o el panel pasa del 60 % (8.6.d) | Comprobar que la clase está literal en el archivo; si sigue, `BLOQUEADO:` |
| Una prueba de la 003 falla por textos duplicados en las dos zonas | `pnpm test` en rojo en `PanelPanorama.test.ts` | `BLOQUEADO:` con la salida; no cambiar las pruebas de la 003, salvo el renombre de D-P9 |
| `next dev` reescribe `AGENTS.md` | `git status` | Correr `pnpm dev` desde la copia `dev-copia` del scratchpad, como en la 003 (MEMORY). Si aun así cambia, `git checkout -- AGENTS.md` |

## 8. Orden de ejecución y verificación final

1. **Preparación:**
   - `globals.css` (4.6).
   - Agregar a `panorama-vista.ts` lo de 3.4 y a `panorama-completo.test.datos.ts` lo de 3.8.
   - `pnpm typecheck` en verde.
2. **Librerías:**
   - Escribir 6.1, 6.2, 6.3 y 6.4 (rojo).
   - Crear `catalogo-eps.ts`, `seleccion-url.ts` y `url-navegador.ts` (3.1 a 3.3, 4.1); `pnpm test` en verde.
3. **Hooks:**
   - Escribir 6.5, 6.6 y 6.7 (rojo).
   - Crear `useSeleccionEps.ts` (4.2), reescribir `usePanorama.ts` (3.6, 4.3) y ampliar `useAnuncioEstado.ts` (4.4).
   - Renombrar `reintentarSemestre` en `src/hooks/usePanorama.test.ts`.
   - `pnpm test` en verde, incluidas las 117 pruebas anteriores.
4. **Componentes:**
   - Escribir 6.8 y 6.9 (rojo).
   - Crear los 7 componentes de 3.9 (4.7, 4.8) y modificar `PanelPanorama.tsx` (4.5); verde.
5. **Comandos:** `env -u NEXT_PUBLIC_API_URL pnpm lint && env -u NEXT_PUBLIC_API_URL pnpm typecheck && env -u NEXT_PUBLIC_API_URL pnpm build && pnpm test`. Todo en verde.
6. **Verificación**, sin leer, listar ni crear `.env*`:
   a. **Búsquedas.** Todas con `git grep --untracked`:
      - Las de RNF-1 de la 003 (paso 6.b de su plan), con el mismo resultado: la primera sin salida, la de `Math.` solo en `geometria-dibujo.ts` y en `estado-back.ts:60`, y la de operadores solo en `geometria-dibujo.ts`.
      - `fetch(` solo en `src/lib/api-client.ts`, y `localStorage` solo en `src/lib/cache-medellin.ts` (RNF-2).
      - `git grep --untracked -nE "history\.|location\." -- src ':!*.test.*'` → solo `src/lib/url-navegador.ts`.
      - `git grep --untracked -n "matchMedia" -- src ':!*.test.*'` → solo `PanelInferiorEps.tsx`.
      - `git diff --stat -- src/lib/api-client.ts src/lib/cache-medellin.ts src/lib/estado-back.ts src/hooks/useEstadoBack.ts src/components/panorama/BloquesPanorama.tsx src/components/panorama/GraficoRanking.tsx src/components/panorama/GraficoTendencia.tsx src/components/panorama/ListaMotivos.tsx src/components/panorama/RepartoRiesgo.tsx src/components/panorama/TarjetaIndicador.tsx package.json pnpm-lock.yaml` → sin salida (RNF-2, RNF-4, RNF-6).
   b. **Back apagado** (`env -u NEXT_PUBLIC_API_URL pnpm dev` en la copia `dev-copia`), a 375 × 812, 768 × 1024 y 1280 × 800:
      - En `/` y en `/?eps=savia`: captura, `list_console_messages` sin errores ni advertencias (tampoco de hidratación) y evaluar `() => [document.documentElement.scrollWidth <= innerWidth, document.body.innerText.includes("Podrás comparar EPS"), document.body.innerText.includes("La comparación aparecerá"), location.search]`.
      - Esperado: en `/`, `[true, true, false, ""]`; en `/?eps=savia`, `[true, false, true, "?eps=savia"]`.
      - `list_network_requests` sin ninguna URL con `/panorama/comparacion` (RF-18 a RF-21a, RF-39, RNF-5).
   c. **Servidor falso** (D-P10). Crear `<scratchpad>/servidor-falso/servidor.mjs` con `node:http` en el puerto 59998:
      - Cada respuesta lleva `Access-Control-Allow-Origin: *` y `Content-Type: application/json`.
      - `GET /api/v1/salud` → `{"data":{"estado":"ok","datosHasta":"2026-06"},"meta":{"datosHasta":"2026-06"}}`.
      - `GET /api/v1/panorama/medellin` (con o sin `semestre`) → el literal de `panoramaCompleto` (3.9 del plan 003). Si hay `semestre`, cambia `data.semestre` por ese valor.
      - `GET /api/v1/panorama/comparacion?eps=a,b…` → tras 1 500 ms, el mismo literal con `data.alcance = { tipo: "comparacion", eps: ids }`, `data.titulo = "Comparación de " + ids.length + " EPS"` y `data.series` = la serie de Medellín más una copia de ella por id, con `serieId` y `etiqueta` iguales al id. Si hay `semestre`, también cambia `data.semestre`.
      - Si `eps=fallo`, responde 500.
      - Arrancarlo con `node servidor.mjs` y luego el front con `NEXT_PUBLIC_API_URL=http://127.0.0.1:59998/api/v1 pnpm dev`.
   d. **Con datos** (RF-1 a RF-12, RF-22 a RF-26, RF-29, RF-39):
      - **1280 × 800, en `/`:** marcar "Savia Salud" y "EPS Sura" en la barra lateral. Tomar una captura durante la carga (esqueleto y `h1` "Comparación de EPS") y otra al terminar (`h1` "Comparación de 2 EPS", etiquetas con X, tendencia con 3 líneas). Evaluar `location.search` → `"?eps=savia,sura"`. En la pestaña Red no hay ninguna petición `?_rsc=`.
      - **Las seis EPS:** abrir `/?eps=coosalud,nueva-eps,savia,sanitas,salud-total,sura` a 375, 768 y 1280: captura y `scrollWidth <= innerWidth` en `true`.
      - **375 × 812:** pulsar "Comparar EPS". Evaluar `() => { const d = document.querySelector("dialog"); const r = d.getBoundingClientRect(); return [d.open, Math.abs(r.bottom - innerHeight) <= 1, r.height <= innerHeight * 0.6 + 1, getComputedStyle(d).backgroundColor, getComputedStyle(d, "::backdrop").backgroundColor !== "rgba(0, 0, 0, 0)", document.activeElement?.type, document.documentElement.style.overflow]; }` → `[true, true, true, "rgb(255, 255, 255)", true, "checkbox", "hidden"]`. Captura.
      - Marcar una casilla dentro del panel: el panel sigue abierto y `location.search` cambia. `press_key` Escape → el panel se cierra y `document.activeElement.textContent === "Comparar EPS"`.
      - **375 × 600:** con las seis EPS, abrir el panel; su contenido se desplaza dentro (`scrollHeight > clientHeight` del `dialog`, o alto ≤ 60 %). Captura.
      - **RF-26:** `resize_page` a 1023 × 800, abrir el panel, `resize_page` a 1024 × 800 → `[document.querySelector("dialog").open, document.documentElement.style.overflow]` = `[false, ""]`, y la barra lateral muestra la misma selección. Captura.
      - **Error:** `/?eps=fallo` se limpia a `/`. Para RF-30, cambiar temporalmente el servidor falso para que `eps=savia` responda 500, marcar Savia: "No pudimos cargar la comparación." con "Reintentar", y captura.
   e. **Navegación** (RF-14, RF-16):
      - Abrir `/?eps=Savia,%20sura&x=1#r` → `location.href` termina en `/?eps=savia,sura&x=1#r`.
      - El resto de este paso se reemplaza por 10.5 (B-1).
   f. **Accesibilidad y teclado** (RF-35 a RF-38, RF-41):
      - `take_snapshot`: grupo "Comparar EPS" con 6 casillas con nombre, muestras de color ausentes, botones "Quitar …", el `status` con "Comparación lista" tras cargar.
      - Recorrer con `Tab` una casilla, una X, "Comparar EPS", "Cerrar" y "Reintentar". En cada uno: captura del foco visible y evaluar `() => { const e = document.activeElement; const r = (e.closest("label") ?? e).getBoundingClientRect(); return [r.width >= 44, r.height >= 44]; }` → `[true, true]`.
      - Quitar una etiqueta con Enter y comprobar el foco de RF-36.
      - Fondo de las muestras: `getComputedStyle` del contenedor de la barra lateral y del `dialog` → `rgb(255, 255, 255)` (RF-38; los 7 colores ya cumplen 3:1 sobre blanco, RNF-8 de la 003).
   g. **Modo oscuro** (RF-40), emulando `colorScheme: dark` a 375 y 1280: la barra lateral, las etiquetas y el `dialog` abierto tienen fondo `rgb(255, 255, 255)` y texto oscuro. Capturas.
   h. **Cierre:** detener `pnpm dev` y el servidor falso. Si `git status` muestra `AGENTS.md` modificado, `git checkout -- AGENTS.md`. No hacer commits.

**Hecho cuando:**
- Los pasos 5 y 6.a a 6.g dan lo esperado.
- Todas las pruebas de la sección 6 y las 117 anteriores pasan.
- El informe incluye las capturas o su descripción, las salidas de las búsquedas y cualquier anotación de riesgo de la sección 7.

## 9. Skills para el implementador

- `sdd`: siempre.
- `ui-mi-eps`: siempre (colores por EPS, no calcular, estados, verificación a 375 px).
- `vercel-react-best-practices`: pasos 3 y 4 (`useSyncExternalStore`, efectos sin `setState` síncrono, estado derivado).
- `frontend-design` y `web-design-guidelines`: paso 4 y pasos 6.d, 6.f y 6.g (panel inferior, foco y accesibilidad).

## 10. Arreglo B-1: navegación de Next que no avisa al almacén de la URL

Bloqueo observado en 8.6.e: desde `/?eps=savia`, el enlace "Mi EPS en cifras" (`/`) deja `location.search === ""`, pero la página sigue en "Comparación de 1 EPS". Este paso se ejecuta sobre lo ya implementado, con las pruebas primero. **No cambia la spec**: RF-16 ya exige este comportamiento. Sin dependencias nuevas, sin `useSearchParams` y sin tocar `page.tsx`, así que `/` sigue estática.

### 10.1 Diagnóstico (verificado en `node_modules`, Next 16.5.0)

- `next/dist/esm/client/components/app-router.js`:
  - `HistoryUpdater` escribe cada navegación con `window.history.pushState(historyState, '', canonicalUrl)` o `replaceState`, dentro de un `useInsertionEffect` (líneas 61 a 103), con `__NA: true` en el estado.
  - Busca el método en `window.history` en el momento de llamarlo, y no emite ningún evento.
  - Su parche de `pushState`/`replaceState` (líneas 261 a 315) deja pasar sin más las escrituras con `__NA`, y escucha `popstate` solo para su propio enrutador.
- `docs/app/guides/preserving-ui-state.md`: con `cacheComponents: true` (activo en `next.config.ts`), Next **no desmonta** las páginas al navegar. Las oculta con `<Activity>`, que conserva el estado y desconecta los efectos, y conserva hasta 3 rutas.
- `docs/app/api-reference/functions/use-router.md`: `bfcacheId` **no cambia** en navegaciones que solo cambian parámetros de búsqueda, así que no sirve como señal.
- Conclusión: en `/?eps=savia` → `/`, la página no se remonta, ni se vuelve a renderizar, ni recibe ningún evento. Nuestro almacén solo escuchaba `popstate` y sus propias escrituras.

### 10.2 Cambios

**`src/lib/url-navegador.ts`** (se mantiene como único archivo con `history.` o `location.`):

```
const RUTA_SELECCION = "/"
let ultimaBusquedaInicio = ""
let vigilanciaInstalada = false
let escrituraPropia = false
let avisoPendiente = false

programarAviso():                                   // Next escribe dentro de useInsertionEffect: no notificar en síncrono
  si avisoPendiente: return
  avisoPendiente = true
  queueMicrotask(() => { avisoPendiente = false; notificar() })

instalarVigilancia():                               // una sola vez y nunca se deshace (D-P11)
  si vigilanciaInstalada: return
  vigilanciaInstalada = true
  pushAnterior = window.history.pushState
  replaceAnterior = window.history.replaceState
  window.history.pushState = function pushStateVigilado(this: History, data: unknown, unused: string, url?: string | URL | null): void {
    pushAnterior.call(this, data, unused, url)
    si !escrituraPropia: programarAviso()
  }
  window.history.replaceState = (igual, con replaceAnterior)

suscribirUrl(oyente):                               // cambia solo en la primera línea
  instalarVigilancia()
  (resto igual: Set de oyentes y popstate, que sigue llamando a notificar() en síncrono)

obtenerBusqueda():                                  // instantánea: solo sigue la URL en "/"
  si window.location.pathname === RUTA_SELECCION: ultimaBusquedaInicio = window.location.search
  devolver ultimaBusquedaInicio

reemplazarBusqueda(busqueda):
  si window.location.pathname !== RUTA_SELECCION: return
  si busqueda === window.location.search: return
  escrituraPropia = true
  try { window.history.replaceState(null, "", `${pathname}${busqueda}${hash}`) } finally { escrituraPropia = false }
  notificar()                                       // síncrono, como antes: una sola notificación
```

Por qué funciona en cualquier orden de instalación:
- Si nuestra envoltura se instala antes que el parche de Next (efecto del hijo en el primer montaje), Next la toma como "original" y la llama en todas sus ramas.
- Si se instala después, envuelve al parche de Next.
- Como nunca la restauramos, no deshacemos el parche de Next.

**`src/hooks/usePanorama.ts`** (no repetir la petición al volver a mostrar la página oculta por `<Activity>`):
- Se agregan `const claveEfectoRef = useRef<string | null>(null)` y `const claveResueltaRef = useRef<string | null>(null)`.
- Al inicio del efecto de 4.3:
  - `const anterior = claveEfectoRef.current`.
  - Si `tipoPeticion === null`: `claveEfectoRef.current = null` y `return`.
  - Si no, se calcula `claveActual` y `claveEfectoRef.current = claveActual`.
  - Si `anterior === claveActual && claveResueltaRef.current === claveActual`: `return`, sin pedir ni abortar. Es el caso de un efecto que se vuelve a conectar con la misma clave y ya tiene su resultado.
- En la promesa, justo antes de cada `setResultado`: `claveResueltaRef.current = claveActual`.
- Con esto:
  - Volver a elegir un semestre o una selección después de haber pasado por otra clave sigue pidiendo, como exigen RF-22 de la 003 y RF-9.
  - En Strict Mode la primera ejecución abortada no queda como resuelta, así que la segunda sí pide.

No cambian `useSeleccionEps.ts`, `seleccion-url.ts`, los componentes ni la spec.

### 10.3 Pruebas (primero en rojo)

Misma preparación que 6.6 y 6.8. "Navegación de Next" significa, dentro de `act`: `window.history.pushState({ __NA: true }, "", url)` seguido de `await Promise.resolve()`, y luego `await avanzar(0)`.

**a. `src/lib/url-navegador.test.ts` (se agrega):**

| # | Caso | Esperado |
| --- | --- | --- |
| U-1 | URL `"/"`, oyente suscrito; `window.history.pushState({ __NA: true }, "", "/?eps=savia")` | 0 llamadas en síncrono; tras `await Promise.resolve()`, 1 llamada; `obtenerBusqueda() === "?eps=savia"` |
| U-2 | Dos `pushState` seguidos (`"/?eps=savia"` y `"/"`) | Tras la microtarea, 1 sola llamada; `obtenerBusqueda() === ""` |
| U-3 | `window.history.replaceState(null, "", "/?eps=sura")` (escritura ajena) | 1 llamada tras la microtarea |
| U-4 | `reemplazarBusqueda("?eps=sura")` | 1 llamada en síncrono y sigue en 1 tras `await Promise.resolve()` |
| U-5 | Desde `"/?eps=sura"`, llamar una vez a `obtenerBusqueda()` (como hace React al renderizar) y luego `pushState(null, "", "/sobre")` | `obtenerBusqueda() === "?eps=sura"`; `reemplazarBusqueda("?eps=savia")` deja `location.pathname === "/sobre"` y `location.search === ""` |
| U-6 | Suscribir, desuscribir y volver a suscribir; un `pushState` | 1 llamada (la envoltura no se instaló dos veces) |

**b. `src/hooks/useSeleccionEps.test.ts` (se agrega):**

| # | Caso | Esperado |
| --- | --- | --- |
| S-1 | URL `"/?eps=savia"`; navegación de Next a `"/"` | `seleccion` = `[]` |
| S-2 | `vi.spyOn(console, "error")`; `renderHook(({ url }) => { useInsertionEffect(() => { if (url !== null) window.history.pushState({ __NA: true }, "", url); }, [url]); return useSeleccionEps(); }, { initialProps: { url: null as string \| null } })`; `rerender({ url: "/?eps=sura" })` y una microtarea dentro de `act` | `seleccion` = `["sura"]`, y ninguna llamada a `console.error` contiene `"useInsertionEffect must not schedule updates"` |

**c. `src/components/panorama/PanelPanorama.navegacion.test.ts` (nuevo, jsdom).** Usa `Activity` de `"react"` (React 19.3.1).

| # | Caso | Esperado |
| --- | --- | --- |
| N-1 | Enlace a `/`: listo con copia real, URL `"/?eps=savia"` y comparación resuelta (`h1` "Comparación de 1 EPS"); navegación de Next a `"/"` | `h1` = `"Todo Medellín"`; no existe el botón "Quitar Savia Salud"; la casilla "Savia Salud" de `barra-lateral` no está marcada; `comparaciones.length === 1` (RF-16, RF-11) |
| N-2 | Atrás y Adelante: tras N-1, `act(() => { window.history.pushState(null, "", "/?eps=savia"); window.dispatchEvent(new PopStateEvent("popstate")); })` | `comparaciones[1].url === C("savia")` y `h1` = `"Comparación de EPS"` mientras carga. Al resolver: `"Comparación de 1 EPS"`. Luego lo mismo hacia `"/"` → `"Todo Medellín"` (RF-16) |
| N-3 | `/sobre` ida y vuelta: `render(createElement(Activity, { mode: "visible" }, createElement(PanelPanorama)))`, listo, `"/?eps=savia"` resuelto; `rerender` con `mode: "hidden"`; navegación de Next a `"/sobre"` y después a `"/?eps=savia"`; `rerender` con `mode: "visible"` | `h1` = `"Comparación de 1 EPS"`, la etiqueta "Savia Salud" está, no hay `[aria-busy="true"]` y `comparaciones.length === 1` (no repite la petición) |
| N-4 | Como N-3, pero la vuelta es a `"/"` (enlace "Mi EPS en cifras" desde `/sobre`) | `h1` = `"Todo Medellín"`, sin etiquetas, `comparaciones.length === 1` |
| N-5 | Salir no altera el estado: listo, `"/?eps=savia"` resuelto; `fireEvent.change(combobox, { target: { value: "2025-S1" } })` y resolver `comparaciones[1]` con `panoramaComparacion({ eps: ["savia"], titulo: "T", semestre: "2025-S1" })`; ocultar; navegación de Next a `"/sobre"` y luego a `"/?eps=savia"`; mostrar | El `select` vale `"2025-S1"`, `h1` = `"T"` y `comparaciones.length === 2` |
| N-6 | En N-1 a N-5 | Toda URL pasada a `fetchFalso` empieza con `BASE` (la página no hace peticiones propias de navegación) |

Las pruebas 6.1 a 6.9 y las 117 de antes deben seguir en verde sin cambios.

### 10.4 Orden

1. Escribir 10.3.a, b y c y comprobar que `pnpm test` queda en rojo en ellas: U-1, U-2, U-3, U-5, U-6, S-1, S-2, N-1, N-3 y N-4 deben fallar con el código actual. U-4, N-2, N-5 y N-6 pueden pasar ya, y se dejan como protección.
2. Aplicar 10.2 en `url-navegador.ts` y luego en `usePanorama.ts`; `pnpm test` en verde.
3. Paso 5 de la sección 8 (lint, typecheck, build y test) y las búsquedas de 8.6.a. La de `history\.|location\.` sigue dando solo `src/lib/url-navegador.ts`, y `git diff --stat -- package.json pnpm-lock.yaml` sigue sin salida.

### 10.5 Verificación en Chrome DevTools (reemplaza el resto de 8.6.e)

Con el servidor falso de 8.6.c y `pnpm dev` desde `dev-copia`, a 1280 × 800. "Estado" significa evaluar `() => [location.search, document.querySelector("h1")?.textContent, !!document.querySelector('[aria-label^="Quitar "]')]`.

1. **Referencia:** en `/` sin `eps`, pulsar "Mi EPS en cifras" y anotar cuántas peticiones `?_rsc=` produce el clic (`list_network_requests`). Esa es la cifra propia de Next.
2. **Enlace a `/` desde `/?eps=savia`:** abrir `/?eps=savia`, esperar "Comparación de 1 EPS" y pulsar "Mi EPS en cifras" → estado `["", "Todo Medellín", false]`.
   - No hay ninguna petición nueva a `/panorama/comparacion`.
   - Las `?_rsc=` del clic no superan la referencia del punto 1.
   - Marcar y desmarcar casillas no produce ninguna `?_rsc=`.
3. **Atrás y Adelante:** `navigate_page` `back` → `wait_for` "Comparación de 1 EPS" → estado `["?eps=savia", "Comparación de 1 EPS", true]`. Luego `forward` → `["", "Todo Medellín", false]`.
4. **`/sobre` ida y vuelta:**
   - Abrir `/?eps=sura`, esperar la comparación, pulsar "Sobre el proyecto" y luego `back` → `["?eps=sura", "Comparación de 1 EPS", true]`, sin una petición nueva a `/panorama/comparacion` (si Next la hace porque descartó la ruta, se anota).
   - Luego `forward` a `/sobre` y pulsar "Mi EPS en cifras" → `["", "Todo Medellín", false]`.
5. **Consola** (`list_console_messages`) sin errores ni el aviso `useInsertionEffect must not schedule updates`. Capturas de 2, 3 y 4.

### 10.6 Alternativas descartadas

| Alternativa | Por qué no |
| --- | --- |
| `useSearchParams` en un componente vacío dentro de `Suspense` | Excluida por José. Además, lleva esa parte al renderizado en el cliente en el prerender. |
| Navigation API (`navigation.addEventListener("currententrychange")`) | No hace falta parchear, pero jsdom no la tiene, así que no se puede probar con Vitest. Safari la soporta solo desde 26.2, y la mayoría del público usa celular. Next mismo sigue usando `history` (comentario "TODO: Use Navigation API"). |
| `onNavigate` en el `Link` del encabezado | Solo arregla ese enlace. La 005 ("Comparar con otras") y la 006 (acción del chat) tendrían que repetirlo. |
| `instrumentation-client.ts` con `onRouterTransitionStart` | Avisa al **inicio** de la navegación, antes de que cambie la URL, y obligaría a esperar un momento arbitrario. No ve nuestras propias escrituras y suma un archivo global solo para esto. |
| `key={useRouter().bfcacheId}` | No cambia en navegaciones que solo cambian parámetros de búsqueda (docs de `useRouter`). |
| Contextos internos de Next (`next/dist/shared/lib/...`) | API privada que puede cambiar sin aviso. |

### 10.7 Hecho cuando

- 10.3 está en verde junto con todas las pruebas anteriores.
- El paso 5 de la sección 8 y las búsquedas de 8.6.a dan lo esperado.
- 10.5 da los estados indicados, sin `?_rsc=` extra, sin el aviso de `useInsertionEffect` y sin dependencias nuevas.
- El informe incluye las cifras de `?_rsc=` del punto 10.5.1 y del 10.5.2.
