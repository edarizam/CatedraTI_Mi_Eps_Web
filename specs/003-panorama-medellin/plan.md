# Plan 003 — Panorama de Medellín

Spec: `specs/003-panorama-medellin/spec.md` (aprobada). Raíz del repositorio: `/Users/softwaresolenium/CoursesExercises/CatedraTI_Mi_Eps_Web` (abajo, `<raiz>`).

**Forma de ejecución acordada con Camila:** no hay `tasks.md`. El implementador ejecuta todo este plan en una sola llamada, en el orden de la sección 8, con las pruebas primero (en rojo) y luego el código (en verde). No hace commits. Si algo de este plan no se puede cumplir tal como está escrito, responde `BLOQUEADO:` con la salida exacta, sin inventar otra solución (sección 7).

## 1. Resumen

`/` pasa a ser un componente de servidor que solo dibuja `<PanelPanorama />`, un componente cliente que no hace peticiones al montarse: lee el estado del back con `useEstadoBack()` y un indicador `useCopiaLeida()` (`useSyncExternalStore` sobre el almacén de la 002, que en el servidor es `false`), así que el servidor y la hidratación pintan un esqueleto y las cifras aparecen en el mismo render en que ya está la copia guardada (RF-6 a RF-8).
La lógica de datos vive en `src/hooks/usePanorama.ts` (copia en uso, semestre elegido con `obtenerPanoramaMedellin(semestre, signal)`, cancelación, carga y error) y `src/hooks/useAnuncioEstado.ts` (texto de la región `role="status"`). Los textos y la regla de `null` están en `src/lib/panorama-vista.ts`, y toda la aritmética, solo para dibujar, está en `src/lib/geometria-dibujo.ts`.
Los gráficos son HTML y SVG propios, sin dependencias nuevas. Hay 19 archivos de componentes pequeños en `src/components/panorama/`, se borra `MuestrarioColores`, `globals.css` fija `color-scheme: light` y el foco de `select`, y se agregan 9 archivos de prueba con Vitest más un archivo de datos de prueba.

## 2. Archivos

| Archivo | Acción | Única responsabilidad | RF / RNF |
| --- | --- | --- | --- |
| `src/lib/tipos-api.ts` | modifica | Agregar 10 alias de esquemas del contrato (3.1) | RNF-9 |
| `src/lib/eps-colores.ts` | modifica | Agregar `esIdColor` y `colorSerie` (3.2); los hexadecimales no cambian | RF-39, RF-49 |
| `src/lib/eps-colores.test.ts` | crea | Pruebas de `colorSerie` | RF-39 |
| `src/lib/geometria-dibujo.ts` | crea | Único módulo con aritmética: largos de barra, trazos y etiquetas del eje (3.3) | RF-38, RF-40, RF-41, RF-45 a RF-47, RNF-1 |
| `src/lib/geometria-dibujo.test.ts` | crea | Pruebas puras de la geometría | RF-38, RF-41, RF-45 a RF-47, RNF-1 |
| `src/lib/panorama-vista.ts` | crea | Textos fijos, regla de cifra nula, copia de ejemplo, línea de fuente y lista segura (3.4) | RF-5, RF-10, RF-14, RF-32, RF-34, RF-36, RF-47 |
| `src/lib/panorama-vista.test.ts` | crea | Pruebas de `panorama-vista` | RF-5, RF-10, RF-32, RF-34, RF-36 |
| `src/hooks/useCopiaLeida.ts` | crea | Indicador de "copia leída / página montada" con `useSyncExternalStore` (3.5) | RF-6, RF-7, RF-8, RNF-4 |
| `src/hooks/usePanorama.ts` | crea | Lógica de datos de la página: panorama mostrado, semestre, carga, error y selector (3.6) | RF-7, RF-9, RF-16, RF-17, RF-20 a RF-31, RNF-3 |
| `src/hooks/usePanorama.test.ts` | crea | Pruebas del hook | RF-7 a RF-9, RF-20 a RF-31, RNF-4 |
| `src/hooks/useAnuncioEstado.ts` | crea | Texto de la región de estado (3.7) | RF-13, RF-14 |
| `src/hooks/useAnuncioEstado.test.ts` | crea | Pruebas del anuncio | RF-13, RF-14 |
| `src/components/panorama/PanelPanorama.tsx` | crea (`"use client"`) | Orquesta la vista: esqueleto o panorama, avisos, selector, carga, error y bloques | RF-1, RF-2, RF-6, RF-7, RF-19, RF-28, RF-29 |
| `src/components/panorama/Esqueleto.tsx` | crea | `EsqueletoPanorama`, `EsqueletoResumen` y `EsqueletoBloques` | RF-6, RF-28 |
| `src/components/panorama/RegionEstado.tsx` | crea | Región `role="status"` visualmente oculta | RF-13, RF-14 |
| `src/components/panorama/AvisoEjemplo.tsx` | crea | Aviso de cifras de ejemplo | RF-10 |
| `src/components/panorama/AvisoConexion.tsx` | crea | Aviso visible de conexión y botón "Reintentar" | RF-12, RF-15 a RF-18 |
| `src/components/panorama/SelectorSemestre.tsx` | crea | Selector con etiqueta y texto de ayuda visible | RF-20, RF-21, RF-48 |
| `src/components/panorama/ErrorSemestre.tsx` | crea | Mensaje de error del semestre con "Reintentar" | RF-29, RF-30 |
| `src/components/panorama/BloquesPanorama.tsx` | crea | Los cinco bloques en orden, con su vacío y su línea de fuente | RF-1, RF-2, RF-5, RF-10, RF-34 |
| `src/components/panorama/BloquePanorama.tsx` | crea | Sección con `h2`, contenido o vacío y línea de fuente | RF-2, RF-5, RF-34 |
| `src/components/panorama/TarjetaIndicador.tsx` | crea | Tarjeta de un indicador | RF-32, RF-35 |
| `src/components/panorama/TextoVariacion.tsx` | crea | Flecha, texto de la variación y "frente a" | RF-33, RF-36 |
| `src/components/panorama/BarraHorizontal.tsx` | crea | Barra `aria-hidden` con un largo ya calculado | RF-37, RF-46, RF-47, RF-51, RNF-8 |
| `src/components/panorama/GraficoRanking.tsx` | crea | Lista ordenada del ranking con barras | RF-32, RF-37, RF-38, RF-39 |
| `src/components/panorama/GraficoTendencia.tsx` | crea | SVG de líneas, eje, leyenda, botón y tabla, o solo tabla si las series no están alineadas | RF-40 a RF-45, RF-50 |
| `src/components/panorama/EjeMeses.tsx` | crea | Etiquetas de mes bajo el SVG | RF-40, RF-45 |
| `src/components/panorama/LeyendaSeries.tsx` | crea | Leyenda de colores con la etiqueta de cada serie | RF-43, RF-49 |
| `src/components/panorama/TablaTendencia.tsx` | crea | Una tabla por serie con "Mes" y "Valor" | RF-32, RF-44 |
| `src/components/panorama/ListaMotivos.tsx` | crea | Motivos por serie con barras | RF-32, RF-46 |
| `src/components/panorama/RepartoRiesgo.tsx` | crea | Niveles de riesgo por serie con barras | RF-32, RF-47 |
| `src/components/panorama/GraficoRanking.test.ts` | crea | Prueba con valores sentinela y cifra nula | RF-32, RF-37, RF-38, RF-51, RNF-1 |
| `src/components/panorama/GraficoTendencia.test.ts` | crea | Prueba con valores sentinela, series no alineadas y tabla | RF-32, RF-40 a RF-44, RF-50, RNF-1 |
| `src/components/panorama/PanelPanorama.test.ts` | crea | Prueba de la página en el navegador (jsdom) | RF-8, RF-10, RF-12 a RF-18, RF-21, RF-28, RF-29, RF-32, RF-34 |
| `src/components/panorama/PanelPanorama.servidor.test.ts` | crea | Render en el servidor (entorno node) | RF-6, RF-13 |
| `src/test/panorama-completo.test.datos.ts` | crea | Datos de prueba `panoramaCompleto` y `variantePanorama` (3.9) | pruebas |
| `src/app/page.tsx` | reemplaza | Dibujar `<PanelPanorama />` | RF-1, RF-3 |
| `src/components/MuestrarioColores.tsx` | borra | Lo reemplaza el panorama | RF-3 |
| `src/app/globals.css` | modifica | `color-scheme: light` y foco visible en `select` | RF-48, RF-53 |
| `vitest.config.mts` | modifica | `esbuild: { jsx: "automatic" }` para importar `.tsx` en las pruebas | RNF-3 |

No se tocan: `src/lib/api-client.ts`, `src/lib/cache-medellin.ts`, `src/lib/estado-back.ts`, `src/hooks/useEstadoBack.ts`, `src/lib/respaldo/medellin.ts`, `src/lib/api-types.ts`, `layout.tsx` ni los componentes del marco (RNF-2). RF-4, RF-49, RF-52, RNF-5 a RNF-10 son transversales y se comprueban en la sección 8.

## 3. Interfaces

Todos los tipos de respuesta se importan de `@/lib/tipos-api`; `EstadoBack` de `@/lib/estado-back`; `ReactElement` como tipo de `"react"`. Exportaciones con nombre, salvo el `default` de `page.tsx`. Sin `any`, sin `as` y sin `@ts-ignore` (RNF-9).

### 3.1 `src/lib/tipos-api.ts` (se agregan al final, sin cambiar lo existente)

```ts
export type Indicador = Esquemas["Indicador"];
export type Variacion = Esquemas["Variacion"];
export type Tendencia = Esquemas["Tendencia"];
export type PosicionRanking = Esquemas["PosicionRanking"];
export type PuntoSerie = Esquemas["PuntoSerie"];
export type Serie = Esquemas["Serie"];
export type MotivoItem = Esquemas["MotivoItem"];
export type MotivosSerie = Esquemas["MotivosSerie"];
export type NivelRiesgo = Esquemas["NivelRiesgo"];
export type RiesgoSerie = Esquemas["RiesgoSerie"];
```

### 3.2 `src/lib/eps-colores.ts` (se agregan al final)

```ts
export function esIdColor(id: string): id is IdColor;  // IDS_COLOR.some((c) => c === id)
export function colorSerie(id: string): string;        // esIdColor(id) ? COLORES_EPS[id] : COLORES_EPS.medellin
```

Sin hexadecimales nuevos: el criterio RF-9 de la 001 (una coincidencia por hexadecimal) sigue igual.

### 3.3 `src/lib/geometria-dibujo.ts` (único módulo con aritmética, sin React)

```ts
export interface Dimensiones { readonly ancho: number; readonly alto: number; readonly margen: number; }
export const DIMENSIONES_TENDENCIA: Dimensiones = { ancho: 640, alto: 240, margen: 12 };
export const ETIQUETAS_EJE_CELULAR = 4;
export const ETIQUETAS_EJE_ESCRITORIO = 12;

export function largosRelativos(valores: ReadonlyArray<number | null>): ReadonlyArray<string | null>;
export function largoPorcentaje(porcentaje: number | null): string | null;

export interface LineaTrazada { readonly segmentos: readonly string[]; }  // cada uno es el atributo points de un <polyline>
export interface TrazoTendencia { readonly alineadas: boolean; readonly lineas: readonly LineaTrazada[]; }
export function trazarTendencia(series: ReadonlyArray<ReadonlyArray<number | null>>, dim: Dimensiones): TrazoTendencia;

export type AlineacionEtiqueta = "inicio" | "centro" | "fin";
export interface EtiquetaEje { readonly indice: number; readonly izquierda: string; readonly alineacion: AlineacionEtiqueta; }
export function etiquetasEje(cantidad: number, maximo: number, dim: Dimensiones): readonly EtiquetaEje[];
```

Funciones internas, no exportadas: `esFinito(v: number | null): v is number` (`typeof v === "number" && Number.isFinite(v)`), `redondear(n: number): number` (dos decimales), `mayorFinito(valores): number | null`, `posicionX(i, n, dim)` y `posicionY(v, mayor, dim)`. El algoritmo está en 4.1.

### 3.4 `src/lib/panorama-vista.ts` (sin React)

```ts
import type { EstadoBack } from "@/lib/estado-back";
import type { PanoramaResponse, Tendencia } from "@/lib/tipos-api";

export const TEXTO_MENOS_DE_5 = "menos de 5 reclamos";
export const DATOS_HASTA_EJEMPLO = "ejemplo";
export const TEXTO_FUENTE_EJEMPLO = "Cifras de ejemplo, no son datos reales";
export const CLASE_BOTON = "inline-flex min-h-11 min-w-11 items-center justify-center rounded-md border border-gray-400 bg-white px-4 text-base font-medium text-gray-900 hover:bg-gray-100";
export const TEXTOS_ANUNCIO: Readonly<Record<EstadoBack, string>> = {
  conectando: "Conectando con los datos",
  listo: "Conectado con los datos",
  "sin-conexion": "No pudimos conectar",
};
export const TENDENCIAS: Readonly<Record<Tendencia, { readonly flecha: string; readonly lector: string }>> = {
  sube: { flecha: "↑", lector: "sube" },
  baja: { flecha: "↓", lector: "baja" },
  estable: { flecha: "→", lector: "se mantiene" },
};

export function esCopiaEjemplo(panorama: PanoramaResponse): boolean;          // panorama.meta.datosHasta === DATOS_HASTA_EJEMPLO
export function textoCifra(valor: number | null, texto: string): string;      // valor === null ? TEXTO_MENOS_DE_5 : texto
export function lineaFuente(panorama: PanoramaResponse): string;              // ejemplo ? TEXTO_FUENTE_EJEMPLO : `Fuente: Supersalud y ADRES · Semestre ${panorama.data.semestre}`
export function listaSegura<T>(valor: readonly T[] | null | undefined): readonly T[];  // Array.isArray(valor) ? valor : []
export function nombreNivel(nivel: string): string;                           // "simple"→"Simple", "priorizado"→"Priorizado", "vital"→"Vital", otro→el mismo texto
```

`nombreNivel` usa un `Record<string, string>` con las tres claves y devuelve `NOMBRES[nivel] ?? nivel`.

### 3.5 `src/hooks/useCopiaLeida.ts`

```ts
import { useSyncExternalStore } from "react";
import { obtenerInstantanea, obtenerInstantaneaServidor, suscribir } from "@/lib/estado-back";

function copiaLeidaCliente(): boolean;   // obtenerInstantanea() !== obtenerInstantaneaServidor()
function copiaLeidaServidor(): boolean;  // false
export function useCopiaLeida(): boolean; // useSyncExternalStore(suscribir, copiaLeidaCliente, copiaLeidaServidor)
```

Usa solo funciones que la 002 ya exporta, sin cambiarlas (RNF-2). Debe usarse en el mismo componente que `useEstadoBack()`, que es quien inicia la secuencia. Por qué funciona está en la decisión D-P2.

### 3.6 `src/hooks/usePanorama.ts`

```ts
import type { EstadoBack } from "@/lib/estado-back";
import type { PanoramaResponse } from "@/lib/tipos-api";

export type FasePanorama = "copia" | "cargando" | "error" | "semestre";

export interface VistaPanorama {
  readonly copiaLeida: boolean;
  readonly estado: EstadoBack;
  readonly contador: number;
  readonly puedeReintentarConexion: boolean;          // tieneUrlBase()
  readonly reintentarConexion: () => void;            // reintentar de useEstadoBack
  readonly copiaMedellin: PanoramaResponse;
  readonly copiaEsEjemplo: boolean;
  readonly fase: FasePanorama;
  readonly panoramaMostrado: PanoramaResponse | null; // null en "cargando" y "error"
  readonly titulo: string;
  readonly semestreSeleccionado: string;
  readonly opcionesSemestre: readonly string[];
  readonly selectorHabilitado: boolean;
  readonly elegirSemestre: (semestre: string) => void;
  readonly reintentarSemestre: () => void;
}

export function usePanorama(): VistaPanorama;
```

Estado interno, no exportado:

```ts
type SeleccionSemestre =
  | { readonly semestre: string; readonly fase: "cargando" | "error"; readonly panorama: null }
  | { readonly semestre: string; readonly fase: "semestre"; readonly panorama: PanoramaResponse };
```

Importa `obtenerPanoramaMedellin` y `tieneUrlBase` de `@/lib/api-client`, `esCopiaValida` de `@/lib/cache-medellin`, `useEstadoBack`, `useCopiaLeida`, y `esCopiaEjemplo` y `listaSegura` de `@/lib/panorama-vista`. El algoritmo está en 4.2.

### 3.7 `src/hooks/useAnuncioEstado.ts`

```ts
export function useAnuncioEstado(estado: EstadoBack, copiaLeida: boolean): string;
```

Estado interno: `useState<{ readonly visto: EstadoBack | null; readonly mensaje: string }>({ visto: null, mensaje: "" })`. El algoritmo está en 4.3.

### 3.8 Componentes (`src/components/panorama/`)

Solo `PanelPanorama.tsx` lleva `"use client"` en la primera línea; los demás se vuelven cliente al importarse desde él. Las clases de Tailwind son literales completos: nunca se arman nombres de clase concatenando fragmentos, porque Tailwind no los detectaría. Las clases de color de texto son solo `text-gray-900` y `text-gray-700`, ambas con contraste mayor que 4,5:1 sobre `bg-white` y `bg-gray-50` (RF-49).

| Componente | Firma | Marcado y clases exactas |
| --- | --- | --- |
| `PanelPanorama` | `(): ReactElement` | Ver 4.4. Contenedor raíz `<div className="flex flex-col gap-6">`. |
| `EsqueletoPanorama` | `(): ReactElement` | `<div aria-busy="true" className="flex flex-col gap-6">` con `<p className="sr-only">Cargando el panorama…</p>`, un bloque título `h-9 w-48`, un bloque resumen `h-6 w-full max-w-xl` y, a continuación, el contenido de `EsqueletoBloques` sin su propio `aria-busy`. Cada bloque gris es un `<div aria-hidden="true">` con `animate-pulse rounded-md bg-gray-200 motion-reduce:animate-none` más su alto y ancho. |
| `EsqueletoResumen` | `(): ReactElement` | `<div aria-busy="true">` + `sr-only` "Cargando el panorama…" + bloque `h-6 w-full max-w-xl`. |
| `EsqueletoBloques` | `(): ReactElement` | `<div aria-busy="true" className="flex flex-col gap-8">` + `sr-only` "Cargando el panorama…" + 5 bloques `w-full` con altos `h-32`, `h-64`, `h-56`, `h-48` y `h-32`. Para no duplicar marcado, el archivo usa una función interna `BloquesGrises(): ReactElement` que dibuja los 5 bloques; `EsqueletoBloques` la envuelve con `aria-busy` y `EsqueletoPanorama` la usa directamente. |
| `RegionEstado` | `({ mensaje }: { mensaje: string }): ReactElement` | `<p role="status" className="sr-only">{mensaje}</p>` |
| `AvisoEjemplo` | `(): ReactElement` | `<p className="rounded-md border border-gray-300 bg-gray-50 px-3 py-2 text-base text-gray-900">Estas cifras son de ejemplo, no son datos reales. Las reales aparecen cuando conectemos con los datos.</p>` |
| `AvisoConexion` | `({ estado, contador, copiaEsEjemplo, datosHasta, puedeReintentar, onReintentar }: { estado: EstadoBack; contador: number; copiaEsEjemplo: boolean; datosHasta: string; puedeReintentar: boolean; onReintentar: () => void }): ReactElement \| null` | `listo` → `null`. `conectando` → `<p className="text-base text-gray-700">Conectando con los datos… {contador} s</p>`. `sin-conexion` → `<div className="flex flex-wrap items-center gap-3 rounded-md border border-gray-300 bg-gray-50 px-3 py-2">` con `<p className="text-base text-gray-900">` y el texto de RF-16 (ejemplo) o de RF-17 (`No pudimos conectar con los datos. Ves la última copia guardada (datos hasta {datosHasta}).`), más el botón "Reintentar" con la clase de botón (abajo) solo si `puedeReintentar`. Sin `role` ni `aria-live` (RF-12). |
| `SelectorSemestre` | `({ opciones, seleccionado, habilitado, onElegir }: { opciones: readonly string[]; seleccionado: string; habilitado: boolean; onElegir: (semestre: string) => void }): ReactElement` | `const id = useId()`, `const idAyuda = useId()`. `<div className="flex flex-col gap-1">`, `<label htmlFor={id} className="text-base font-medium text-gray-900">Semestre</label>`, `<select id={id} value={seleccionado} disabled={!habilitado} aria-describedby={habilitado ? undefined : idAyuda} onChange={(e) => onElegir(e.target.value)} className="min-h-11 w-full rounded-md border border-gray-400 bg-white px-3 text-base text-gray-900 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-700 sm:w-56">` con un `<option key value>` por opción; si `!habilitado`, `<p id={idAyuda} className="text-base text-gray-700">Podrás cambiar de semestre cuando conectemos con los datos.</p>` como texto visible (RF-21). |
| `ErrorSemestre` | `({ semestre, onReintentar }: { semestre: string; onReintentar: () => void }): ReactElement` | `<div className="flex flex-col items-start gap-3 rounded-md border border-gray-300 bg-white p-4">`, `<p className="text-base text-gray-900">No pudimos cargar el semestre {semestre}.</p>` y el botón "Reintentar". |
| `BloquesPanorama` | `({ panorama }: { panorama: PanoramaResponse }): ReactElement` | `<div className="flex flex-col gap-8">`: bloques Indicadores, Ranking y Tendencia, y luego `<div className="grid gap-8 lg:grid-cols-2">` con Motivos y Riesgo. Cada uno es un `BloquePanorama` con `linea = lineaFuente(panorama)` y `vacio = lista.length === 0`, con `lista = listaSegura(panorama.data.<campo>)`. Indicadores: `<ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">` con un `<li key={\`${i.serieId}-${indice}\`}>` y su `TarjetaIndicador` por elemento. |
| `BloquePanorama` | `({ titulo, linea, vacio, children }: { titulo: string; linea: string; vacio: boolean; children: ReactNode }): ReactElement` | `const id = useId()`. `<section aria-labelledby={id} className="flex flex-col gap-4">`, `<h2 id={id} className="text-xl font-semibold text-gray-900">{titulo}</h2>`, luego `vacio ? <p className="text-base text-gray-700">No hay datos para este semestre.</p> : children`, y `<p className="text-base text-gray-700">{linea}</p>`. |
| `TarjetaIndicador` | `({ indicador, unidad, semestreBase }: { indicador: Indicador; unidad: string \| undefined; semestreBase: string }): ReactElement` | `<div className="flex h-full flex-col gap-1 rounded-lg border border-gray-200 bg-white p-4">`: `<p className="text-base text-gray-700">{etiqueta}</p>`, `<p className="text-4xl font-semibold tabular-nums text-gray-900">{textoCifra(valor, texto)}</p>`, `{unidad !== undefined && <p className="text-base text-gray-700">{unidad}</p>}` y `TextoVariacion`. |
| `TextoVariacion` | `({ variacion, semestreBase }: { variacion: Variacion \| null; semestreBase: string }): ReactElement` | Si `!variacion`: `<p className="text-base text-gray-700">Sin dato para comparar con {semestreBase}</p>`. Si no: `<p className="text-base text-gray-700"><span aria-hidden="true">{flecha}</span> <span className="sr-only">{lector} </span>{variacion.texto} frente a {semestreBase}</p>`, con `flecha` y `lector` de `TENDENCIAS[variacion.tendencia]`. |
| `BarraHorizontal` | `({ largo, color }: { largo: string \| null; color: string }): ReactElement` | `<div aria-hidden="true" className="h-3 w-full">{largo !== null && <div className="h-3 rounded-sm" style={{ width: largo, backgroundColor: color }} />}</div>`. Sin pista gris ni borde (RNF-8). |
| `GraficoRanking` | `({ ranking, semestreBase }: { ranking: readonly PosicionRanking[]; semestreBase: string }): ReactElement` | `const largos = largosRelativos(ranking.map((r) => r.tasa))`. `<ol className="flex flex-col gap-4">`; por elemento `<li key={\`${r.epsId}-${i}\`} className="flex flex-col gap-1">`: `<div className="flex flex-wrap items-baseline justify-between gap-x-3">` con `<span className="text-base font-medium text-gray-900">{r.posicion}. {r.nombre}</span>` y `<span className="text-base font-semibold tabular-nums text-gray-900">{textoCifra(r.tasa, r.texto)}</span>`; luego `<BarraHorizontal largo={largos[i] ?? null} color={colorSerie(r.epsId)} />` y `<TextoVariacion variacion={r.variacion} semestreBase={semestreBase} />`. |
| `GraficoTendencia` | `({ series }: { series: readonly Serie[] }): ReactElement` | Ver 4.5. |
| `EjeMeses` | `({ etiquetas, puntos, visibilidad }: { etiquetas: readonly EtiquetaEje[]; puntos: readonly PuntoSerie[]; visibilidad: "celular" \| "escritorio" }): ReactElement` | `<div aria-hidden="true" className={visibilidad === "celular" ? "relative h-6 lg:hidden" : "relative hidden h-6 lg:block"}>`; por etiqueta, `<span key={e.indice} className={CLASE_ALINEACION[e.alineacion]} style={{ left: e.izquierda }}>{puntos[e.indice]?.mes}</span>`, con la constante `CLASE_ALINEACION: Record<AlineacionEtiqueta, string>` = `inicio: "absolute top-0 whitespace-nowrap text-sm text-gray-700"`, `centro: "absolute top-0 -translate-x-1/2 whitespace-nowrap text-sm text-gray-700"`, `fin: "absolute top-0 -translate-x-full whitespace-nowrap text-sm text-gray-700"`. Las etiquetas de mes son la única excepción a `text-base`: duplican lo que ya está en la tabla (RF-45). |
| `LeyendaSeries` | `({ series }: { series: readonly Serie[] }): ReactElement` | `<ul className="flex flex-wrap gap-x-4 gap-y-2">`; por serie, `<li key className="flex items-center gap-2 text-base text-gray-900"><span aria-hidden="true" className="inline-block size-3 rounded-sm" style={{ backgroundColor: colorSerie(s.serieId) }} />{s.etiqueta}</li>`. |
| `TablaTendencia` | `({ series, id, oculta }: { series: readonly Serie[]; id: string; oculta: boolean }): ReactElement` | `<div id={id} hidden={oculta} className="flex flex-col gap-4">`; por serie, `<table className="w-full border-collapse bg-white text-left text-base text-gray-900">` con `<caption className="py-2 text-left font-medium">{s.etiqueta}</caption>`, `<thead>` con `<th scope="col" className="border-b border-gray-300 py-2">Mes</th>` y `<th scope="col" className="border-b border-gray-300 py-2">Valor</th>`, y `<tbody>` con una fila por punto de `listaSegura(s.puntos)`: `<td className="border-b border-gray-200 py-2">{p.mes}</td><td className="border-b border-gray-200 py-2 tabular-nums">{textoCifra(p.valor, p.texto)}</td>`. |
| `ListaMotivos` | `({ motivos }: { motivos: readonly MotivosSerie[] }): ReactElement` | `<div className="flex flex-col gap-6">`; por serie, `<div className="flex flex-col gap-3">` con `<h3 className="text-lg font-medium text-gray-900">{s.etiqueta}</h3>` y, si `listaSegura(s.motivos).length === 0`, `<p className="text-base text-gray-700">No hay datos para este semestre.</p>`; si no, `<ol className="flex flex-col gap-3">` con, por motivo, `<li key={\`${m.codigo}-${i}\`} className="flex flex-col gap-1">`: `<div className="flex flex-wrap items-baseline justify-between gap-x-3"><span className="text-base text-gray-900">{m.etiqueta}</span><span className="text-base font-semibold tabular-nums text-gray-900">{textoCifra(m.porcentaje, m.texto)}</span></div>` y `<BarraHorizontal largo={largoPorcentaje(m.porcentaje)} color={colorSerie(s.serieId)} />`. |
| `RepartoRiesgo` | `({ riesgo }: { riesgo: readonly RiesgoSerie[] }): ReactElement` | Igual que `ListaMotivos`, pero la lista es `<ul>`, el nombre es `nombreNivel(n.nivel)`, la cifra es `textoCifra(n.porcentaje, n.texto)` y la barra usa `color={colorSerie("medellin")}` (el neutro oscuro de la fuente única), con `largoPorcentaje(n.porcentaje)`. Key `\`${n.nivel}-${i}\``. |

**Clase de botón** (los dos "Reintentar" y "Ver datos en tabla"), literal: `inline-flex min-h-11 min-w-11 items-center justify-center rounded-md border border-gray-400 bg-white px-4 text-base font-medium text-gray-900 hover:bg-gray-100`, con `type="button"`. Se declara como `const CLASE_BOTON = "…"` en `src/lib/panorama-vista.ts` y la importan los tres componentes.

**Títulos de bloque** (`BloquesPanorama`, RF-2): "Indicadores clave", "Ranking de EPS por tasa de reclamos", "Tendencia mensual", "Motivos más frecuentes" y "Reclamos por nivel de riesgo".

### 3.9 `src/test/panorama-completo.test.datos.ts` (datos de prueba; contenido exacto)

El nombre termina en `.test.datos.ts`. Así las búsquedas con `':!*.test.*'` lo excluyen, y Vitest no lo ejecuta, porque solo incluye `*.test.ts`. Las cifras son de prueba, no publicables.

```ts
import type { PanoramaResponse } from "@/lib/tipos-api";

export const panoramaCompleto: PanoramaResponse = {
  data: {
    alcance: { tipo: "medellin", eps: [] },
    titulo: "Todo Medellín",
    resumen: "Prueba: resumen del panorama de 2026-S1.",
    semestre: "2026-S1",
    semestreBase: "2025-S1",
    semestresDisponibles: ["2026-S1", "2025-S2", "2025-S1"],
    indicadores: [
      { serieId: "medellin", etiqueta: "Medellín", valor: 319.4, texto: "319,4", variacion: { porcentaje: 8.4, texto: "+8,4 %", tendencia: "sube" } },
    ],
    ranking: [
      { epsId: "coosalud", nombre: "Coosalud", posicion: 1, tasa: 519.3, texto: "519,3", variacion: { porcentaje: 4.8, texto: "+4,8 %", tendencia: "estable" }, elegida: false },
      { epsId: "nueva-eps", nombre: "Nueva EPS", posicion: 2, tasa: 488.5, texto: "488,5", variacion: { porcentaje: -28.9, texto: "-28,9 %", tendencia: "baja" }, elegida: false },
      { epsId: "savia", nombre: "Savia Salud", posicion: 3, tasa: 440.9, texto: "440,9", variacion: { porcentaje: 48.1, texto: "+48,1 %", tendencia: "sube" }, elegida: false },
      { epsId: "sanitas", nombre: "Sanitas", posicion: 4, tasa: 404.5, texto: "404,5", variacion: { porcentaje: 28, texto: "+28,0 %", tendencia: "sube" }, elegida: false },
      { epsId: "salud-total", nombre: "Salud Total", posicion: 5, tasa: 250.1, texto: "250,1", variacion: null, elegida: false },
      { epsId: "sura", nombre: "Sura", posicion: 6, tasa: null, texto: "0,0", variacion: null, elegida: false },
    ],
    series: [
      {
        serieId: "medellin",
        etiqueta: "Medellín",
        puntos: [
          { mes: "2026-01", valor: 52.1, texto: "52,1" },
          { mes: "2026-02", valor: 50.3, texto: "50,3" },
          { mes: "2026-03", valor: null, texto: "0,0" },
          { mes: "2026-04", valor: 55, texto: "55,0" },
          { mes: "2026-05", valor: 54.2, texto: "54,2" },
          { mes: "2026-06", valor: 57.7, texto: "57,7" },
        ],
      },
    ],
    motivos: [
      {
        serieId: "medellin",
        etiqueta: "Medellín",
        motivos: [
          { codigo: "1", etiqueta: "Negación de servicios o medicamentos", porcentaje: 31.2, texto: "31,2 %" },
          { codigo: "2", etiqueta: "Demora en servicios o entregas", porcentaje: 24.5, texto: "24,5 %" },
          { codigo: "3", etiqueta: "Demora en autorizaciones", porcentaje: 15.1, texto: "15,1 %" },
          { codigo: "5", etiqueta: "Trámites administrativos", porcentaje: 9.8, texto: "9,8 %" },
          { codigo: "7", etiqueta: "Trato del personal de salud", porcentaje: null, texto: "0,0 %" },
        ],
      },
    ],
    riesgo: [
      {
        serieId: "medellin",
        etiqueta: "Medellín",
        niveles: [
          { nivel: "simple", porcentaje: 71.4, texto: "71,4 %" },
          { nivel: "priorizado", porcentaje: 25.3, texto: "25,3 %" },
          { nivel: "vital", porcentaje: 3.3, texto: "3,3 %" },
        ],
      },
    ],
  },
  meta: { datosHasta: "2026-06", unidad: "reclamos por cada 10.000 afiliados" },
};

export function variantePanorama(cambios: { semestre: string; datosHasta?: string; semestresDisponibles?: string[] }): PanoramaResponse {
  return {
    data: {
      ...panoramaCompleto.data,
      semestre: cambios.semestre,
      resumen: `Prueba: resumen del panorama de ${cambios.semestre}.`,
      semestresDisponibles: cambios.semestresDisponibles ?? panoramaCompleto.data.semestresDisponibles,
    },
    meta: { ...panoramaCompleto.meta, datosHasta: cambios.datosHasta ?? panoramaCompleto.meta.datosHasta },
  };
}
```

## 4. Algoritmos

### 4.1 Geometría de dibujo

```
esFinito(v) = typeof v === "number" && Number.isFinite(v)
redondear(n) = Math.round(n * 100) / 100
mayorFinito(valores): mayor = null; para v en valores: si esFinito(v) y (mayor === null o v > mayor): mayor = v; devolver mayor

largosRelativos(valores):
  mayor = mayorFinito(valores)
  si mayor === null o mayor <= 0: devolver valores.map(() => null)
  devolver valores.map(v => esFinito(v) ? `${redondear(Math.min(100, Math.max(0, v / mayor * 100)))}%` : null)

largoPorcentaje(p):
  si !esFinito(p): devolver null
  devolver `${redondear(Math.min(100, Math.max(0, p)))}%`

posicionX(i, n, dim) = n === 1 ? dim.ancho / 2 : dim.margen + i * (dim.ancho - 2 * dim.margen) / (n - 1)
posicionY(v, mayor, dim) = dim.alto - dim.margen - (Math.min(mayor, Math.max(0, v)) / mayor) * (dim.alto - 2 * dim.margen)

trazarTendencia(series, dim):
  si series.length === 0: devolver { alineadas: true, lineas: [] }
  n = series[0].length
  para s en series: si s.length !== n: devolver { alineadas: false, lineas: [] }
  mayor = mayor de los valores finitos de todas las series (recorriendo con for…of)
  si mayor === null o mayor <= 0: devolver { alineadas: true, lineas: series.map(() => ({ segmentos: [] })) }
  para cada serie:
    segmentos = []; tramo = []
    para i de 0 a n-1:
      v = serie[i]
      si esFinito(v): tramo.push(`${redondear(posicionX(i, n, dim))},${redondear(posicionY(v, mayor, dim))}`)
      si no: cerrar(tramo)
    cerrar(tramo)
    donde cerrar(tramo): si tramo.length === 1: segmentos.push(`${tramo[0]} ${tramo[0]}`) (un punto aislado se dibuja como punto)
                         si tramo.length >= 2: segmentos.push(tramo.join(" "))
                         tramo = []
  devolver { alineadas: true, lineas }

etiquetasEje(cantidad, maximo, dim):
  si cantidad <= 0 o maximo <= 0: devolver []
  paso = Math.max(1, Math.ceil(cantidad / maximo))
  para i = 0; i < cantidad; i += paso:
    izquierda = `${redondear(posicionX(i, cantidad, dim) / dim.ancho * 100)}%`
    alineacion = cantidad === 1 ? "centro" : i === 0 ? "inicio" : i === cantidad - 1 ? "fin" : "centro"
```

Ningún resultado es `NaN` ni `Infinity`: los valores no finitos se descartan y se divide solo por `mayor > 0` o por `n - 1 >= 1`. Sin `.filter`, `.reduce`, `.slice` ni `.sort` (RNF-1): se recorre con `for…of` y `for`.

### 4.2 `usePanorama`

```
{ estado, contador, reintentar, copiaMedellin: copia } = useEstadoBack()   (primero: inicia la secuencia)
copiaLeida = useCopiaLeida()
[seleccion, setSeleccion] = useState<SeleccionSemestre | null>(null)
controladorRef = useRef<AbortController | null>(null)

// RF-26: ajuste durante el render (patrón "información de renders anteriores" de React; setState condicional)
si seleccion !== null y seleccion.semestre === copia.data.semestre: setSeleccion(null)
seleccionEfectiva = (seleccion !== null y seleccion.semestre !== copia.data.semestre) ? seleccion : null

copiaEsEjemplo = esCopiaEjemplo(copia)
selectorHabilitado = copiaLeida && estado === "listo" && !copiaEsEjemplo          (RF-21)
semestreSeleccionado = seleccionEfectiva?.semestre ?? copia.data.semestre
lista = listaSegura(copia.data.semestresDisponibles)
opcionesSemestre = lista.includes(semestreSeleccionado) ? lista : [semestreSeleccionado, ...lista]   (RF-20, RF-27)
fase = seleccionEfectiva === null ? "copia" : seleccionEfectiva.fase
panoramaMostrado = seleccionEfectiva === null ? copia : seleccionEfectiva.panorama      (null en cargando/error)
titulo = (panoramaMostrado ?? copia).data.titulo

useEffect(() => {                                     // RF-23, RF-26: sin selección no queda petición viva
  si seleccionEfectiva === null: controladorRef.current?.abort(); controladorRef.current = null
}, [seleccionEfectiva])
useEffect(() => { const ref = controladorRef; return () => { ref.current?.abort(); }; }, [])   // al desmontar

pedir(semestre):                                      // solo desde manejadores, nunca en el render
  controladorRef.current?.abort()                     // RF-24
  controlador = new AbortController(); controladorRef.current = controlador
  setSeleccion({ semestre, fase: "cargando", panorama: null })                     // RF-28
  void obtenerPanoramaMedellin(semestre, controlador.signal).then((r) => {
    si controlador.signal.aborted: return                                         // RF-24, RF-31
    si controladorRef.current === controlador: controladorRef.current = null
    si r.ok y esCopiaValida(r.datos): setSeleccion({ semestre, fase: "semestre", panorama: r.datos })   // RF-22
    si no, si r.ok o r.error.tipo !== "cancelada": setSeleccion({ semestre, fase: "error", panorama: null })  // RF-29
  })

elegirSemestre(s):
  si !selectorHabilitado: return
  si s === copia.data.semestre: controladorRef.current?.abort(); controladorRef.current = null; setSeleccion(null); return   // RF-23
  pedir(s)                                                                         // RF-22

reintentarSemestre():
  si seleccionEfectiva !== null y seleccionEfectiva.fase === "error": pedir(seleccionEfectiva.semestre)   // RF-30

devolver { copiaLeida, estado, contador, puedeReintentarConexion: tieneUrlBase(), reintentarConexion: reintentar,
           copiaMedellin: copia, copiaEsEjemplo, fase, panoramaMostrado, titulo, semestreSeleccionado,
           opcionesSemestre, selectorHabilitado, elegirSemestre, reintentarSemestre }
```

Nunca escribe en `localStorage` ni en la URL (RF-25). Ningún `setState` se llama de forma síncrona dentro de un efecto (regla `react-hooks/set-state-in-effect`). `controladorRef.current` solo se lee o escribe en manejadores, en promesas y en efectos, nunca en el render (regla `react-hooks/refs`).

### 4.3 `useAnuncioEstado`

```
[seguimiento, setSeguimiento] = useState({ visto: null, mensaje: "" })
si copiaLeida y seguimiento.visto === null: setSeguimiento({ visto: estado, mensaje: "" })          // estado al montarse: no se anuncia
si no, si copiaLeida y seguimiento.visto !== null y seguimiento.visto !== estado:
  setSeguimiento({ visto: estado, mensaje: TEXTOS_ANUNCIO[estado] })                                  // RF-14
devolver copiaLeida ? seguimiento.mensaje : ""                                                       // RF-13
```

Las dos llamadas son condicionales: es el patrón que React documenta para guardar información de renders anteriores. El contador no entra en el hook, así que nunca se anuncia.

### 4.4 `PanelPanorama`

```
vista = usePanorama(); anuncio = useAnuncioEstado(vista.estado, vista.copiaLeida)
<div className="flex flex-col gap-6">
  <RegionEstado mensaje={anuncio} />                                  (siempre, también en el esqueleto: RF-13)
  si !vista.copiaLeida: <EsqueletoPanorama />                          (RF-6)
  si no:
    <header className="flex flex-col gap-2">
      <h1 className="text-2xl font-semibold text-gray-900 sm:text-3xl">{vista.titulo}</h1>
      si vista.panoramaMostrado: <p className="text-lg text-gray-900">{vista.panoramaMostrado.data.resumen}</p>
      si no, si vista.fase === "cargando": <EsqueletoResumen />
    </header>
    si vista.panoramaMostrado y esCopiaEjemplo(vista.panoramaMostrado): <AvisoEjemplo />             (RF-10, RF-11)
    <AvisoConexion estado contador copiaEsEjemplo={vista.copiaEsEjemplo} datosHasta={vista.copiaMedellin.meta.datosHasta}
                   puedeReintentar={vista.puedeReintentarConexion} onReintentar={vista.reintentarConexion} />
    <SelectorSemestre opciones={vista.opcionesSemestre} seleccionado={vista.semestreSeleccionado}
                      habilitado={vista.selectorHabilitado} onElegir={vista.elegirSemestre} />
    si vista.fase === "cargando": <EsqueletoBloques />                                                  (RF-28)
    si vista.fase === "error": <ErrorSemestre semestre={vista.semestreSeleccionado} onReintentar={vista.reintentarSemestre} />  (RF-29)
    si vista.panoramaMostrado: <BloquesPanorama panorama={vista.panoramaMostrado} />
</div>
```

### 4.5 `GraficoTendencia`

```
[abierta, setAbierta] = useState(false); idTabla = useId()
listas = series.map((s) => listaSegura(s.puntos))
trazo = trazarTendencia(listas.map((ps) => ps.map((p) => p.valor)), DIMENSIONES_TENDENCIA)
si !trazo.alineadas:                                                                 (RF-42)
  <div className="flex flex-col gap-4">
    <p className="text-base text-gray-700">No podemos dibujar el gráfico de estos datos; aquí están en tabla.</p>
    <TablaTendencia series={series} id={idTabla} oculta={false} />
  </div>
si no:
  puntosEje = listas[0] ?? []
  <div className="flex flex-col gap-3">
    <LeyendaSeries series={series} />                                                (RF-43)
    <div>
      <svg role="img" aria-label="Gráfico de líneas de la tendencia mensual; los valores están en la tabla"
           viewBox={`0 0 ${DIMENSIONES_TENDENCIA.ancho} ${DIMENSIONES_TENDENCIA.alto}`} preserveAspectRatio="none"
           className="block h-48 w-full bg-white">                                   (RF-50)
        <g aria-hidden="true">
          por cada línea i y segmento j: <polyline key={`${i}-${j}`} points={segmento} fill="none" stroke={colorSerie(series[i]?.serieId ?? "medellin")}
                                         strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
        </g>
      </svg>
      <EjeMeses etiquetas={etiquetasEje(puntosEje.length, ETIQUETAS_EJE_CELULAR, DIMENSIONES_TENDENCIA)} puntos={puntosEje} visibilidad="celular" />
      <EjeMeses etiquetas={etiquetasEje(puntosEje.length, ETIQUETAS_EJE_ESCRITORIO, DIMENSIONES_TENDENCIA)} puntos={puntosEje} visibilidad="escritorio" />
    </div>
    <button type="button" className={CLASE_BOTON} aria-expanded={abierta} aria-controls={idTabla} onClick={() => setAbierta((a) => !a)}>Ver datos en tabla</button>
    <TablaTendencia series={series} id={idTabla} oculta={!abierta} />               (RF-44)
  </div>
```

El texto del botón es siempre "Ver datos en tabla"; el estado lo anuncia `aria-expanded`.

### 4.6 `src/app/page.tsx` (contenido exacto)

```tsx
import type { ReactElement } from "react";
import { PanelPanorama } from "@/components/panorama/PanelPanorama";

export default function Inicio(): ReactElement {
  return <PanelPanorama />;
}
```

### 4.7 `src/app/globals.css` (dos cambios, nada más)

1. La regla `:where(a, button):focus-visible { … }` pasa a ser `:where(a, button, select):focus-visible { … }`, con el mismo cuerpo.
2. Después de esa regla, se agrega la línea `:root { color-scheme: light; }` (RF-53): los controles nativos (`select`, barras de desplazamiento) se dibujan claros aunque el sistema esté en modo oscuro. La regla `html body { … }` de la 001 no cambia.

### 4.8 `vitest.config.mts` (un cambio)

Al objeto de `defineConfig`, después de `resolve`, se agrega `esbuild: { jsx: "automatic" },`. Las pruebas siguen siendo `.ts` con `createElement`, pero importan componentes `.tsx`.

## 5. Decisiones

| Id | Decisión | Alternativa descartada y por qué |
| --- | --- | --- |
| D-P1 | Gráficos con HTML (barras `div` con `width`) y SVG propio (`polyline`). **Sin dependencias nuevas.** | Recharts, Chart.js o visx: no hacen falta para barras y líneas simples. Además, calculan escalas y escriben ejes con cifras formateadas en el front (RNF-1), y suman peso y riesgo de hidratación. |
| D-P2 | El indicador de RNF-4 es `useCopiaLeida()`: `useSyncExternalStore(suscribir, () => obtenerInstantanea() !== obtenerInstantaneaServidor(), () => false)`. Vale `false` en el servidor y en la hidratación. Pasa a `true` en el mismo render en que `useEstadoBack` ya tiene la copia guardada: ambos leen el mismo almacén, y React vuelve a renderizar una sola vez después de los efectos pasivos (`iniciarSecuencia` publica la copia). También cubre la navegación del cliente desde `/sobre`, donde no hay hidratación (RF-8). | `useEffect` + `useState(montado)`: puede dar un render con `montado = true` y la copia todavía en el respaldo de ejemplo, y la spec lo prohíbe (H-6). Un "montado" con `getSnapshot = () => true`: en la navegación del cliente ya es `true` en el primer render, antes de leer la copia. Cambiar `estado-back.ts` para exponer `iniciada`: RNF-2 lo prohíbe. |
| D-P3 | El semestre elegido se pide en el manejador del `select`, no en un efecto, y se cancela con su propio `AbortController`. | Pedirlo en un `useEffect` que dependa del semestre: obliga a llamar a `setState` dentro del efecto (`react-hooks/set-state-in-effect`) y complica la cancelación con Strict Mode. |
| D-P4 | RF-26 se resuelve con un `setSeleccion(null)` condicional durante el render, más un efecto que solo aborta la petición. | Solo derivar `seleccionEfectiva` sin limpiar el estado: si la copia cambiara otra vez de semestre, reaparecería una selección vieja. |
| D-P5 | Región de estado `sr-only` aparte del aviso visible. El aviso visible es un `<p>` sin `role` y con el contador. | Poner `aria-live` en el aviso con contador: anunciaría cada segundo (RF-12, RF-14). |
| D-P6 | La página (`page.tsx`) sigue siendo componente de servidor sin datos; solo `PanelPanorama` es cliente. Con `cacheComponents: true`, `/` se prerenderiza estática y el HTML del servidor es el esqueleto. No hace falta `Suspense`, porque no se usan `useSearchParams`, `cookies` ni `fetch` en el servidor. | Pedir el panorama en el servidor con `"use cache"`: contradice la caché del navegador acordada y la regla de que solo `api-client.ts` hace `fetch`. |
| D-P7 | `color-scheme: light` en `:root` y clases explícitas `bg-white text-gray-900` en `select`, botones y tablas (RF-53). | Copiar la regla sin capas de la 001 para cada control: es más frágil y no cubre los controles nativos. |
| D-P8 | Etiquetas del eje como HTML posicionado con `left: %` (que da la geometría), con 4 etiquetas por debajo de `lg` y 12 desde `lg`. | Texto dentro del SVG: con `preserveAspectRatio="none"` se deforma, y a 375 px queda ilegible. |
| D-P9 | `vectorEffect="non-scaling-stroke"` y puntos aislados dibujados como un tramo de largo cero con `strokeLinecap="round"`. | Dibujar los puntos con `<circle>`: con `preserveAspectRatio="none"` se convierten en óvalos. |
| D-P10 | Datos de prueba en `src/test/panorama-completo.test.datos.ts`. | Repetir el objeto en cada prueba: 7 copias que se desincronizan. |
| D-P11 | Las pruebas de componentes son `.ts` con `createElement` y `@testing-library/react` (ya instalado), con `esbuild.jsx = "automatic"`. | Agregar `@vitejs/plugin-react` o `@testing-library/jest-dom`: son dependencias que la spec no necesita (RNF-6). |
| D-P12 | `CLASE_BOTON` vive en `panorama-vista.ts` para que los tres botones sean idénticos. | Repetir la cadena en tres archivos. |

**Dependencias nuevas: ninguna.**

## 6. Pruebas (primero en rojo, luego en verde)

Todas con Vitest (`pnpm test`). Para las que usan el almacén de la 002:
- Repiten la preparación de `src/hooks/useEstadoBack.arranque.test.ts`: temporizadores falsos con `toFake: ["setTimeout", "clearTimeout", "setInterval", "clearInterval", "Date", "performance"]`, `vi.stubGlobal("fetch", fetchFalso)` y `vi.stubEnv`.
- En `afterEach`: `cleanup()`, `reiniciarParaPruebas()`, `vi.restoreAllMocks()`, `vi.unstubAllGlobals()`, `vi.unstubAllEnvs()`, `vi.useRealTimers()` y `localStorage.clear()`.
- Usan los ayudantes `respuestaJson`, `salud(datosHasta)` y `avanzar(ms)` copiados de ese archivo, sin `waitFor`.

`BASE = "https://x/api/v1"`, `CLAVE = "mieps:medellin"`. **Copia real** = `localStorage.setItem(CLAVE, JSON.stringify(panoramaCompleto))` antes de renderizar.

**Enrutador del `fetch` falso** (en `usePanorama.test.ts` y `PanelPanorama.test.ts`):
- URL que termina en `/salud` → `salud(versionSalud)`, con `versionSalud = "2026-06"` salvo que la prueba diga otra.
- URL igual a `${BASE}/panorama/medellin` → promesa diferida `actualizacion`, que la prueba resuelve con `respuestaJson(…)`.
- URL que contiene `/panorama/medellin?semestre=` → se guarda `{ url, signal: init?.signal, resolver }` en la lista `semestres`. La promesa se rechaza con `new DOMException("Abortada", "AbortError")` si la señal se aborta.

### 6.1 `src/lib/geometria-dibujo.test.ts` (RF-38, RF-41, RF-45 a RF-47, RNF-1)

| Caso | Entrada | Salida esperada |
| --- | --- | --- |
| `largosRelativos` normal | `[519.3, 488.5, null]` | `["100%", "94.07%", null]` |
| `largosRelativos` sin mayor positivo | `[0, null]` y `[null]` y `[]` | `[null, null]`, `[null]`, `[]` |
| `largosRelativos` no finitos y negativos | `[NaN, 10]`, `[Infinity, 10]`, `[-5, 10]` | `[null, "100%"]`, `[null, "100%"]`, `["0%", "100%"]` |
| `largoPorcentaje` | `31.2`, `33.333`, `120`, `-5`, `null`, `NaN` | `"31.2%"`, `"33.33%"`, `"100%"`, `"0%"`, `null`, `null` |
| `trazarTendencia` con hueco | `[[10, 20, null, 40]]`, dim `{ ancho: 100, alto: 100, margen: 0 }` | `{ alineadas: true, lineas: [{ segmentos: ["0,75 33.33,50", "100,0 100,0"] }] }` |
| `trazarTendencia` no alineadas | `[[1, 2], [1, 2, 3]]` | `{ alineadas: false, lineas: [] }` |
| `trazarTendencia` todos nulos o mayor 0 | `[[null, null]]` y `[[0, 0]]` | `lineas: [{ segmentos: [] }]` en ambos, `alineadas: true` |
| `trazarTendencia` sin series | `[]` | `{ alineadas: true, lineas: [] }` |
| `trazarTendencia` un solo punto | `[[5]]`, dim 100/100/0 | `segmentos: ["50,0 50,0"]` |
| Ningún `NaN` ni `Infinity` | los casos anteriores | ningún segmento ni largo contiene `"NaN"` ni `"Infinity"` |
| `etiquetasEje` 18 meses en celular | `(18, 4, dim 100/100/0)` | índices `[0, 5, 10, 15]`, izquierdas `["0%", "29.41%", "58.82%", "88.24%"]`, alineaciones `["inicio", "centro", "centro", "centro"]` |
| `etiquetasEje` 6 meses en escritorio | `(6, 12, dim 100/100/0)` | 6 etiquetas; la última `{ indice: 5, izquierda: "100%", alineacion: "fin" }` |
| `etiquetasEje` uno y cero | `(1, 4, dim)` y `(0, 4, dim)` | `[{ indice: 0, izquierda: "50%", alineacion: "centro" }]` y `[]` |

### 6.2 `src/lib/panorama-vista.test.ts` (RF-5, RF-10, RF-32, RF-34, RF-36, RF-47)

- `textoCifra(null, "0,0")` → `"menos de 5 reclamos"`; `textoCifra(12.5, "12,5")` → `"12,5"`; `textoCifra(0, "0,0")` → `"0,0"`.
- `esCopiaEjemplo(respaldoMedellin)` → `true`; `esCopiaEjemplo(panoramaCompleto)` → `false`.
- `lineaFuente(panoramaCompleto)` → `"Fuente: Supersalud y ADRES · Semestre 2026-S1"`; `lineaFuente(respaldoMedellin)` → `"Cifras de ejemplo, no son datos reales"`.
- `listaSegura(undefined)` → `[]`; `listaSegura(null)` → `[]`; `listaSegura([1])` → `[1]`.
- `nombreNivel("vital")` → `"Vital"`; `nombreNivel("otro")` → `"otro"`.
- `TENDENCIAS.estable.lector` → `"se mantiene"`; `TEXTOS_ANUNCIO["sin-conexion"]` → `"No pudimos conectar"`.

### 6.3 `src/lib/eps-colores.test.ts` (RF-39)

`colorSerie("savia")` → `COLORES_EPS.savia`; `colorSerie("desconocida")` → `COLORES_EPS.medellin`; `esIdColor("sura")` → `true`; `esIdColor("x")` → `false`.

### 6.4 `src/hooks/usePanorama.test.ts` (RF-7 a RF-9, RF-20 a RF-31, RNF-4)

Cada prueba usa `renderHook(() => { const v = usePanorama(); vistas.push(v); return v; })` y luego `await avanzar(0)`. "Listo con copia real" significa: `vi.stubEnv("NEXT_PUBLIC_API_URL", BASE)`, copia real guardada, `/salud` con `"2026-06"`, `await avanzar(0)`, y entonces `estado === "listo"` y no se pidió `${BASE}/panorama/medellin`.

| # | Caso | Salida esperada |
| --- | --- | --- |
| 1 | Primer render con copia real, sin URL (`vi.stubEnv("NEXT_PUBLIC_API_URL", "")`) | `vistas[0].copiaLeida === false` |
| 2 | Mismo caso tras `avanzar(0)` | Último: `copiaLeida === true`, `panoramaMostrado.meta.datosHasta === "2026-06"`, `fase === "copia"`. En **ninguna** vista hay `copiaLeida === true` con `copiaMedellin.meta.datosHasta === "ejemplo"` (RF-8, RNF-4). `fetchFalso` no se llamó (RF-7). |
| 3 | Sin copia guardada y sin URL | `copiaEsEjemplo === true`, `selectorHabilitado === false`, `puedeReintentarConexion === false`, `estado === "sin-conexion"` |
| 4 | Con URL y copia real, `/salud` nunca responde | `estado === "conectando"`, `selectorHabilitado === false` (RF-21) |
| 5 | Listo con copia real | `selectorHabilitado === true`, `opcionesSemestre` = `["2026-S1", "2025-S2", "2025-S1"]`, `semestreSeleccionado === "2026-S1"` |
| 6 | Listo; `act(() => elegirSemestre("2025-S1"))` | Se pidió `${BASE}/panorama/medellin?semestre=2025-S1`; `fase === "cargando"`, `panoramaMostrado === null`, `semestreSeleccionado === "2025-S1"`. Al resolver con `variantePanorama({ semestre: "2025-S1" })` y `avanzar(0)`: `fase === "semestre"` y `panoramaMostrado.data.semestre === "2025-S1"` (RF-22, RF-28). |
| 7 | Como 6, pero luego `elegirSemestre("2026-S1")` con la petición en curso | La señal guardada de `2025-S1` tiene `aborted === true`; `fase === "copia"`; no hubo una petición nueva con `semestre=2026-S1` (RF-23). |
| 8 | Elegir `"2025-S1"` y luego `"2025-S2"`; resolver las dos en orden inverso | La primera señal está abortada; el panorama final es el de `2025-S2`; nunca hubo `fase === "error"` (RF-24, RF-31). |
| 9 | Error por categoría: la petición de semestre responde 503 `application/problem+json`; rechaza con `TypeError` (`sin-red`); responde 200 con texto `"no es json"`; responde 200 con `{}` (forma inválida); nunca responde y se avanzan 10 000 ms (`tiempo-agotado`) | En los cinco: `fase === "error"`, `panoramaMostrado === null`, `selectorHabilitado === true` (RF-29) |
| 10 | Tras el error de 503, `act(() => reintentarSemestre())` | Una segunda petición a la misma URL y `fase === "cargando"` (RF-30) |
| 11 | RF-26: con URL, copia real y `versionSalud = "2026-07"` (la 002 pide la actualización); elegir `"2025-S2"` con la actualización pendiente; resolver la actualización con `variantePanorama({ semestre: "2025-S2", datosHasta: "2026-07" })` | `fase === "copia"`, `semestreSeleccionado === "2025-S2"`, `panoramaMostrado.meta.datosHasta === "2026-07"` y la señal de la petición de `2025-S2` tiene `aborted === true` |
| 12 | RF-27: igual que 11, pero se elige `"2025-S2"`, se resuelve su petición y luego la actualización llega con `variantePanorama({ semestre: "2026-S2", datosHasta: "2026-07", semestresDisponibles: ["2026-S2", "2026-S1"] })` | `fase === "semestre"`, `semestreSeleccionado === "2025-S2"`, `opcionesSemestre` = `["2025-S2", "2026-S2", "2026-S1"]` |
| 13 | Elegir `"2025-S1"` y desmontar (`unmount()`) con la petición en curso | Señal abortada; no hay error en consola |
| 14 | Tras el caso 6 resuelto | `localStorage.length === 1` y `localStorage.getItem(CLAVE)` igual a `JSON.stringify(panoramaCompleto)` (RF-25) |

### 6.5 `src/hooks/useAnuncioEstado.test.ts` (RF-13, RF-14)

Con `renderHook(({ estado, copiaLeida }) => useAnuncioEstado(estado, copiaLeida), { initialProps })` y `rerender`:
- `{ "conectando", false }` → `""`.
- `rerender({ "conectando", true })` → `""` (no anuncia el estado al montarse).
- `rerender({ "listo", true })` → `"Conectado con los datos"`.
- Desde `{ "sin-conexion", true }` inicial → `""`; luego `"conectando"` → `"Conectando con los datos"`; luego `"sin-conexion"` → `"No pudimos conectar"`.
- `rerender({ "listo", false })` desde el inicio → `""`.

### 6.6 `src/components/panorama/GraficoRanking.test.ts` (RF-32, RF-37, RF-38, RF-51, RNF-1)

- **Sentinela:** `ranking` con dos elementos (`{ epsId: "savia", nombre: "Uno", posicion: 1, tasa: 777.125, texto: "AAA", variacion: null, elegida: false }` y `{ epsId: "sura", nombre: "Dos", posicion: 2, tasa: 333.5, texto: "BBB", variacion: null, elegida: false }`), y `semestreBase: "S0"`.
  - `container.textContent` no contiene `"777"`, `"333"`, `"42.91"` ni `"100"`.
  - Ningún atributo `aria-*`, `title` ni `alt` de ningún elemento contiene esas cadenas.
  - Hay exactamente dos elementos con `style`, con `width` `"100%"` y `"42.91%"`, y cada uno está dentro de un ancestro con `aria-hidden="true"`.
- **Nula:** un elemento con `tasa: null, texto: "0,0"` → el texto contiene `"menos de 5 reclamos"` y no contiene `"0,0"`; no hay ningún elemento con `style` de `width`.
- **Orden:** con `panoramaCompleto.data.ranking`, los `li` muestran `"1. Coosalud"` … `"6. Sura"` en ese orden.

### 6.7 `src/components/panorama/GraficoTendencia.test.ts` (RF-32, RF-40 a RF-44, RF-50, RNF-1)

- **Sentinela:** una serie `medellin` con puntos `{ mes: "M1", valor: 777.125, texto: "AAA" }` y `{ mes: "M2", valor: 333.5, texto: "BBB" }`.
  - El `svg` tiene `role="img"` y `aria-label` exacto `"Gráfico de líneas de la tendencia mensual; los valores están en la tabla"`.
  - `container.textContent` no contiene `"777"` ni `"333"`, y ningún atributo `aria-*`, `title` ni `alt` las contiene.
- **Botón:** el botón "Ver datos en tabla" tiene `aria-expanded="false"` y la tabla está `hidden`. Tras `fireEvent.click`, `aria-expanded="true"`, la tabla no está `hidden` y tiene 2 filas en `tbody`.
- **Nula:** un punto con `valor: null, texto: "0,0"` → su celda dice `"menos de 5 reclamos"`.
- **No alineadas:** dos series de 2 y 3 puntos →
  - no hay `svg`;
  - aparece el texto `"No podemos dibujar el gráfico de estos datos; aquí están en tabla."`;
  - hay 2 `table` visibles;
  - no hay ningún botón "Ver datos en tabla".
- **Leyenda:** con dos series (`medellin`, `savia`) se ven los dos textos de `etiqueta` en la leyenda.

### 6.8 `src/components/panorama/PanelPanorama.test.ts` (jsdom)

| # | Preparación | Esperado |
| --- | --- | --- |
| 1 | Sin URL y sin copia guardada; `render(createElement(PanelPanorama))`, `avanzar(0)` | Se ven: el texto de `AvisoEjemplo`, `"No pudimos conectar con los datos."` y `"Podrás cambiar de semestre cuando conectemos con los datos."`. No hay ningún botón "Reintentar". El `select` está `disabled`. `"No hay datos para este semestre."` aparece 3 veces. Las 5 líneas de fuente dicen `"Cifras de ejemplo, no son datos reales"` (RF-10, RF-16, RF-21, RF-34). |
| 2 | Sin URL y con copia real. Antes de `render`, un `MutationObserver` sobre `document.body` (`childList`, `subtree`, `characterData`) junta en un arreglo el `textContent` de cada nodo agregado y de cada nodo con `characterData` cambiado. Después de `avanzar(0)` se agregan los `takeRecords()` y se desconecta. | Ningún texto juntado contiene `"de ejemplo"` (lo tienen el aviso, la línea de fuente de ejemplo y el resumen del respaldo). El DOM final tiene un `h1` con `"Todo Medellín"`, el resumen `"Prueba: resumen del panorama de 2026-S1."`, `"6. Sura"` junto a `"menos de 5 reclamos"`, `"Trato del personal de salud"` con `"menos de 5 reclamos"`, `"Fuente: Supersalud y ADRES · Semestre 2026-S1"` y el aviso `"No pudimos conectar con los datos. Ves la última copia guardada (datos hasta 2026-06)."` sin botón (RF-8, RF-17, RF-32). |
| 3 | Mismo que 1 | Hay exactamente un elemento `role="status"` y su texto es `""` (RF-13) |
| 4 | Con URL, copia real, `/salud` nunca responde | Se ve `"Conectando con los datos… 0 s"`; tras `avanzar(3000)`, `"Conectando con los datos… 3 s"`; el `role="status"` sigue en `""` (RF-12, RF-14) |
| 5 | Como 4, `avanzar(90000)` | `role="status"` = `"No pudimos conectar"`; hay un botón "Reintentar". Tras `fireEvent.click` y `avanzar(0)`: `"Conectando con los datos… 0 s"` y `role="status"` = `"Conectando con los datos"` (RF-16 a RF-18) |
| 6 | Con URL, copia real, `/salud` con `"2026-06"` | Tras `avanzar(0)`: no se ve ningún texto que empiece con `"Conectando"`; `role="status"` = `"Conectado con los datos"`; `select` habilitado (RF-14, RF-15, RF-21) |
| 7 | Como 6; `fireEvent.change(select, { target: { value: "2025-S1" } })` | Hay un elemento con `aria-busy="true"`; el texto no contiene `"319,4"`. Al resolver la petición con estado 503 y `avanzar(0)`: se ve `"No pudimos cargar el semestre 2025-S1."` con su botón "Reintentar", y el `select` sigue habilitado (RF-28, RF-29) |

### 6.9 `src/components/panorama/PanelPanorama.servidor.test.ts` (`// @vitest-environment node` en la primera línea)

Con `vi.stubEnv("NEXT_PUBLIC_API_URL", "")` y `reiniciarParaPruebas()` antes, `renderToString(createElement(PanelPanorama))` de `"react-dom/server"` da un HTML que:
- contiene `role="status"` y `aria-busy="true"`;
- no contiene `"Todo Medellín"`, `"319,4"`, `"de ejemplo"` ni `"<h1"` (RF-6, RF-13).

### 6.10 Qué se verifica con Chrome DevTools

Lo detalla la sección 8, paso 6: capturas a 375 y 1280 px, consola, scroll horizontal, `MutationObserver` para RF-8, árbol de accesibilidad, teclado, modo oscuro y el escenario "Conectando".

## 7. Riesgos

| Riesgo | Cómo se nota | Qué hacer |
| --- | --- | --- |
| La regla `react-hooks/set-state-in-render` (eslint-plugin-react-hooks 7.1.1) marca los `setState` condicionales de 4.2 o 4.3 | `pnpm lint` con error en `usePanorama.ts` o `useAnuncioEstado.ts` | `BLOQUEADO:` con la salida de `pnpm lint`. No reescribir con `useEffect` + `setState` (lo prohíbe `set-state-in-effect`) ni desactivar la regla. |
| La regla `react-hooks/refs` marca las funciones devueltas por `usePanorama` que usan `controladorRef` | Error de lint en `usePanorama.ts` | `BLOQUEADO:` con la salida. No mover el controlador a estado ni a una variable de módulo. |
| `esbuild.jsx` no se acepta en `vitest.config.mts` o las pruebas fallan con `React is not defined` | Error al importar `.tsx` | `BLOQUEADO:` con el error |
| `react-dom/server` no carga en el entorno node de Vitest | Error de importación en `PanelPanorama.servidor.test.ts` | `BLOQUEADO:` con el error |
| Advertencia de hidratación (por ejemplo, por `useId` o por diferencias en el esqueleto) | Mensaje en la consola de Chrome al cargar `/` | Revisar que el esqueleto no dependa de `window`, de la hora ni de `localStorage`. Si persiste, `BLOQUEADO:` con el mensaje. |
| `next build` con `cacheComponents` exige `Suspense` o marca acceso a datos sin caché en `/` | Error de `pnpm build` | `BLOQUEADO:` con la salida (no hay datos del servidor en `/`, así que no debería pasar) |
| Clases de Tailwind que no se generan | Un estilo no se aplica (por ejemplo, la traslación de las etiquetas) | Comprobar que la clase está escrita completa y literal en el archivo |
| `navigate_page` del MCP no acepta `initScript` | Error del MCP en el paso 6.d | Anotar "RF-8 en DevTools: sin `initScript` en el MCP; cubierto por la prueba 6.8 #2" en el informe y seguir |
| `next dev` reescribe `AGENTS.md` (MEMORY) | `git status` lo muestra modificado | `git checkout -- AGENTS.md` al terminar la verificación |
| Errores de red en consola en el escenario "Conectando" (puerto sin servidor) | `ERR_CONNECTION_REFUSED` en la consola | Esperado solo en el paso 6.g; RNF-7 se mide en 6.b y 6.c, sin URL |
| El texto de la línea de fuente o de los avisos en el `MutationObserver` de 6.8 #2 coincide con `"de ejemplo"` por otro motivo | La prueba falla con la copia real | Revisar que con copia real no se dibuja `AvisoEjemplo` ni `TEXTO_FUENTE_EJEMPLO`; no cambiar la prueba |

## 8. Orden de ejecución y verificación final

1. **Preparación:**
   - `tipos-api.ts` (3.1), `eps-colores.ts` (3.2), `vitest.config.mts` (4.8) y `globals.css` (4.7).
   - Crear `src/test/panorama-completo.test.datos.ts` (3.9).
   - `pnpm typecheck` en verde.
2. **Librerías:**
   - Escribir 6.1, 6.2 y 6.3; `pnpm test` en rojo en esos archivos.
   - Crear `geometria-dibujo.ts` y `panorama-vista.ts` (3.3, 3.4, 4.1); `pnpm test` en verde.
3. **Hooks:**
   - Escribir 6.4 y 6.5 (rojo).
   - Crear `useCopiaLeida.ts`, `useAnuncioEstado.ts` y `usePanorama.ts` (3.5 a 3.7, 4.2, 4.3); verde.
4. **Componentes:**
   - Escribir 6.6 a 6.9 (rojo).
   - Crear los 19 archivos de componentes de 3.8 (4.4, 4.5); verde.
5. **Página:** reemplazar `src/app/page.tsx` (4.6) y borrar `src/components/MuestrarioColores.tsx`.
6. **Verificación**, sin `.env*`, sin leerlos ni listarlos:
   a. **Comandos:** `env -u NEXT_PUBLIC_API_URL pnpm lint && env -u NEXT_PUBLIC_API_URL pnpm typecheck && env -u NEXT_PUBLIC_API_URL pnpm build && pnpm test`. Todo en verde; `pnpm test` incluye las 53 pruebas anteriores.
   b. **Búsquedas de RNF-1.** Todas las búsquedas de este paso llevan `--untracked` después de `git grep`, para incluir los archivos nuevos sin tocar el índice; abajo se omite por brevedad.
      - `git grep -nE "toFixed|toLocaleString|Intl\.|\.sort\(|\.toSorted\(|\.reverse\(|\.reduce\(|\.filter\(|\.slice\(|parseFloat|parseInt|Number\(" -- src ':!*.test.*'` → sin salida (código de salida 1).
      - `git grep -nE "Math\." -- src ':!*.test.*'` → solo `src/lib/estado-back.ts:60` y líneas de `src/lib/geometria-dibujo.ts`.
      - `git grep -nE "(valor|tasa|porcentaje)[[:space:]]*[-+*/]|[-+*/][[:space:]]*[a-zA-Z.]*(valor|tasa|porcentaje)\b" -- src ':!*.test.*'` → copiar la salida al informe y anotar, línea por línea, que todas son de `src/lib/geometria-dibujo.ts`. Una línea de otro archivo es un fallo que se corrige.
      - Las de la 002: `git grep -n "fetch(" -- src ':!*.test.*'` → solo `src/lib/api-client.ts`; `git grep -n "localStorage" -- src ':!*.test.*'` → solo `src/lib/cache-medellin.ts`.
      - La de la 001: cada uno de los 7 hexadecimales con `git grep -niF "<hex>" -- . ':!specs' ':!docs' ':!.claude'` → una coincidencia, en `src/lib/eps-colores.ts`.
   c. **DevTools sin URL y sin copia** (`env -u NEXT_PUBLIC_API_URL pnpm dev` en segundo plano):
      - Abrir `http://localhost:3000/`, evaluar `() => localStorage.clear()` y recargar.
      - A 375 × 812 y a 1280 × 800: captura, `list_console_messages` sin errores ni advertencias (tampoco de hidratación) y evaluar:
        `() => [document.documentElement.scrollWidth <= innerWidth, document.querySelector("select").disabled, [...document.querySelectorAll("button")].some((b) => b.textContent === "Reintentar"), document.body.innerText.includes("Estas cifras son de ejemplo"), document.body.innerText.split("No hay datos para este semestre.").length - 1, getComputedStyle(document.body).fontSize]`
      - Esperado: `[true, true, false, true, 3, "16px"]` (RF-10, RF-16, RF-21, RF-34, RF-52, RNF-7).
   d. **DevTools con copia real (RF-8):**
      - Evaluar `() => localStorage.setItem("mieps:medellin", JSON.stringify(<objeto>))`, donde `<objeto>` es el literal de `panoramaCompleto` de 3.9 copiado sin la anotación de tipo.
      - `navigate_page` a `http://localhost:3000/` con `initScript`:
        `window.__ejemploVisto = false; new MutationObserver((rs) => { for (const r of rs) { const ns = r.type === "characterData" ? [r.target] : [...r.addedNodes]; for (const n of ns) if ((n.textContent ?? "").includes("de ejemplo")) window.__ejemploVisto = true; } }).observe(document, { childList: true, subtree: true, characterData: true });`
      - Luego evaluar `() => [window.__ejemploVisto, document.querySelector("h1")?.textContent]` → `[false, "Todo Medellín"]`.
      - Capturas a 375 y 1280: seis barras de color sobre blanco, Sura con "menos de 5 reclamos" sin barra, tendencia con leyenda y hueco en 2026-03, motivos y riesgo.
      - Pulsar "Ver datos en tabla" y tomar otra captura (RF-32, RF-37 a RF-47, RNF-8).
   e. **Accesibilidad y teclado:**
      - `take_snapshot` (árbol de accesibilidad): el `svg` aparece como imagen con su `aria-label` y sin hijos; las barras no aparecen; el texto del selector deshabilitado está presente; existe el `status` (RF-21, RF-50, RF-51).
      - Recorrer con `press_key` `Tab` hasta el `select`, el botón "Ver datos en tabla" y "Reintentar" (este en el paso g). En cada uno: captura con el foco visible y evaluar `() => { const r = document.activeElement.getBoundingClientRect(); return [r.width >= 44, r.height >= 44]; }` → `[true, true]` (RF-48).
   f. **Modo oscuro (RF-53)**, emulando `colorScheme: dark` como en la 001, a 375 y 1280:
      - Con copia real, evaluar `() => [matchMedia("(prefers-color-scheme: dark)").matches, ...["select", "button", "table"].map((s) => { const e = document.querySelector(s); const c = getComputedStyle(e); return [c.backgroundColor, c.color, c.colorScheme]; })]`. Hay que haber abierto la tabla.
      - Esperado: `true`; para cada control, fondo `rgb(255, 255, 255)`, el mismo color de texto que sin emulación y `colorScheme` `"light"`. Captura.
      - Esqueleto y avisos:
        - Evaluar `async () => { const h = await (await fetch("/")).text(); document.open(); document.write(h.replace(/<script[\s\S]*?<\/script>/g, "")); document.close(); return [h.includes("319,4"), h.includes("aria-busy")]; }` → `[false, true]`. Así queda el HTML del servidor sin scripts, con el esqueleto (RF-6).
        - Captura en modo oscuro y evaluar `() => [getComputedStyle(document.body).backgroundColor, getComputedStyle(document.querySelector("[aria-busy] [aria-hidden]")).backgroundColor]` → fondo `rgb(255, 255, 255)` y bloque gris claro, no negro.
        - Recargar y repetir el modo oscuro sin copia para ver los avisos de ejemplo y de conexión claros (captura).
   g. **Escenario "Conectando"** (RF-12, RF-14, RF-16 a RF-18):
      - Detener el servidor y arrancar `NEXT_PUBLIC_API_URL=http://127.0.0.1:59999/api/v1 pnpm dev`.
      - Con copia real guardada, abrir `/`: se ve `"Conectando con los datos… N s"`. Evaluar dos veces, con 3 s de diferencia, `() => [document.body.innerText.match(/Conectando con los datos… (\d+) s/)?.[1], document.querySelector('[role="status"]').textContent]` → el número sube y el `status` sigue en `""`.
      - `wait_for` el texto `"No pudimos conectar con los datos."` (hasta 100 s); `status` = `"No pudimos conectar"`; hay botón "Reintentar".
      - Pulsarlo: aparece `"Conectando con los datos… 0 s"` (o 1 s) y `status` = `"Conectando con los datos"`. Captura.
   h. **Cierre:**
      - Detener `pnpm dev`. Si `git status` muestra `AGENTS.md` modificado, `git checkout -- AGENTS.md`.
      - No hacer commits.

**Hecho cuando:**
- Los pasos 6.a a 6.g dan lo esperado.
- Todas las pruebas de la sección 6 pasan.
- `src/components/MuestrarioColores.tsx` ya no existe y `/` no muestra la línea provisional (RF-3).
- El informe incluye las capturas o su descripción, las salidas de las búsquedas y cualquier anotación de riesgo de la sección 7.

## 9. Skills para el implementador

- `sdd`: siempre.
- `ui-mi-eps`: siempre (colores por EPS, no calcular, estados, caché, verificación a 375 px).
- `vercel-react-best-practices`: hooks (`useSyncExternalStore`, estado derivado, efectos sin `setState`) y rendimiento del render (pasos 3 y 4).
- `frontend-design` y `web-design-guidelines`: componentes y revisión de accesibilidad (pasos 4 y 6.e, 6.f).
