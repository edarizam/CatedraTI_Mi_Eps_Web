# Plan 005 — Ficha de EPS

Spec: `specs/005-ficha-eps/spec.md`. Raíz del repositorio: `C:\Users\Jose Miguel\Documents\projects\CatedraTI_Mi_Eps_Web` (abajo, `<raiz>`). Los comandos se corren con la herramienta Bash (Git Bash) desde `<raiz>`.

**Forma de ejecución acordada:** no hay `tasks.md`. El implementador ejecuta todo este plan en una sola llamada, en el orden de la sección 7: primero las pruebas (en rojo) y después el código (en verde). No hace commits. Si algo no se puede cumplir tal como está escrito, responde `BLOQUEADO:` con la salida exacta y no inventa otra solución (sección 6).

Antes de escribir `page.tsx` y `not-found.tsx`, leer en `node_modules/next/dist/docs/app/api-reference/`: `file-conventions/dynamic-routes.md` (sección "With Cache Components"), `file-conventions/not-found.md` y `functions/generate-static-params.md`. El proyecto usa `cacheComponents: true`.

## 1. Resumen

`/eps/[epsId]` es una página de servidor mínima: `generateStaticParams` con los seis ids del catálogo, `generateMetadata` con el nombre y `notFound()` si el id no es del catálogo. La página "no encontrada" es un `not-found.tsx` propio del segmento (D-2 de la spec).
Todo lo demás es cliente: `<PanelFicha epsId />` (único `"use client"` nuevo) usa el hook `useFicha`, que espera a que el back esté `listo`, pide `obtenerFicha` con un `AbortController` dentro de un efecto y deriva la fase sin `setState` síncrono, con el mismo patrón que `usePanorama` (D-P2 de la 004).
Los bloques reutilizan `BloquePanorama`, `GraficoTendencia`, `ListaMotivos` y `RepartoRiesgo` sin cambiar sus props, gracias a adaptadores puros en `src/lib/ficha-vista.ts` que solo reacomodan objetos.
`GraficoRanking` envuelve el nombre en un `Link` a la ficha. Sin dependencias nuevas.

## 2. Archivos

| Archivo | Acción | Única responsabilidad | RF / RNF |
| --- | --- | --- | --- |
| `src/test/ficha-completa.test.datos.ts` | crea | Fixture `fichaCompleta` y `varianteFicha` (3.8) | pruebas |
| `src/lib/ficha-vista.ts` | crea | Textos fijos, rutas, validación y adaptadores de la ficha (3.1) | RF-5, RF-12, RF-14, RF-16, RF-18, RNF-1 |
| `src/lib/ficha-vista.test.ts` | crea | Pruebas puras (5.1) | RF-12, RF-14, RF-16, RNF-1 |
| `src/lib/panorama-vista.ts` | modifica | Ampliar el tipo del parámetro de `esCopiaEjemplo` y `lineaFuente` (3.2) | RF-15, RF-17 |
| `src/components/panorama/Esqueleto.tsx` | modifica | Prop opcional `texto` en `EsqueletoBloques` (3.3) | RF-6 |
| `src/hooks/useFicha.ts` | crea | Habilitación, petición, cancelación, fase y reintento (3.4) | RF-6 a RF-13 |
| `src/hooks/useFicha.test.ts` | crea | Pruebas del hook (5.2) | RF-6 a RF-13 |
| `src/components/ficha/PanelFicha.tsx` | crea | Vista de la ficha por fase (3.5) | RF-4 a RF-12, RF-17, RF-20 |
| `src/components/ficha/BloquesFicha.tsx` | crea | Los cuatro bloques (3.5) | RF-14 a RF-16 |
| `src/components/ficha/ErrorFicha.tsx` | crea | "No pudimos cargar la ficha." con "Reintentar" (3.5) | RF-12 |
| `src/components/ficha/PanelFicha.test.ts` | crea | Pruebas de la vista (5.3) | RF-4 a RF-17 |
| `src/app/eps/[epsId]/page.tsx` | crea | Parámetros estáticos, título y validación del id (3.6) | RF-1 a RF-3 |
| `src/app/eps/[epsId]/page.test.ts` | crea | Pruebas de la página (5.4) | RF-1 a RF-3 |
| `src/app/eps/[epsId]/not-found.tsx` | crea | Página "no encontrada" de la ficha (3.7) | RF-2, RF-21 |
| `src/app/eps/[epsId]/not-found.test.ts` | crea | Pruebas de la página "no encontrada" (5.5) | RF-2 |
| `src/components/panorama/GraficoRanking.tsx` | modifica | Nombre como enlace a la ficha (3.9) | RF-18, RF-21 |
| `src/components/panorama/GraficoRanking.test.ts` | modifica | Agregar dos pruebas (5.6) | RF-18 |

No se tocan (RNF-2, RNF-3): `api-client.ts`, `cache-medellin.ts`, `estado-back.ts`, `useEstadoBack.ts`, `useCopiaLeida.ts`, `useAnuncioEstado.ts`, `catalogo-eps.ts`, `seleccion-url.ts`, `url-navegador.ts`, `respaldo/`, `api-types.ts`, `tipos-api.ts`, `layout.tsx`, `globals.css`, `PanelPanorama.tsx`, `usePanorama.ts` ni los demás componentes de `src/components/panorama/`.

### 2.1 Cobertura de los RF

| RF | Dónde se implementa | Dónde se prueba |
| --- | --- | --- |
| RF-1, RF-3 | 3.6 | 5.4 #1, #2; 7.6.b |
| RF-2 | 3.6, 3.7 | 5.4 #3; 5.5; 7.6.c |
| RF-4, RF-5 | 3.5 `PanelFicha` | 5.3 #1; 7.6.d |
| RF-6 a RF-8 | 3.4 (fase), 3.3, 3.5 | 5.2 #1, #2; 5.3 #1, #2 |
| RF-9 a RF-13 | 3.4 | 5.2 #3 a #9; 5.3 #4 |
| RF-14 a RF-17 | 3.1, 3.2, 3.5 `BloquesFicha` | 5.1; 5.3 #3, #5, #6 |
| RF-18 | 3.9 | 5.6 |
| RF-19 | no se escribe la selección (nada que implementar) | 7.6.d |
| RF-20 | 3.5 (`useAnuncioEstado` existente) | 7.6.e |
| RF-21, RF-22 | clases de 3.5, 3.7, 3.9 | 7.6.c a 7.6.f |

## 3. Interfaces y algoritmos

Tipos de respuesta desde `@/lib/tipos-api`; `ReactElement` como tipo de `"react"`. Exportaciones con nombre, salvo los `default` de `page.tsx` y `not-found.tsx`. Sin `any`, sin `as` y sin `@ts-ignore` en producción (RNF-6). Sin `.filter(`, `.reduce(`, `.slice(`, `.sort(` ni `Number(` en producción (RNF-1). Ningún archivo de `src/lib/` usa React.

### 3.1 `src/lib/ficha-vista.ts`

```ts
import { esObjeto } from "@/lib/cache-medellin";
import type { IdEps } from "@/lib/catalogo-eps";
import { listaSegura } from "@/lib/panorama-vista";
import type { FichaEpsResponse, MotivoItem, MotivosSerie, RiesgoSerie, Serie } from "@/lib/tipos-api";

export const TEXTO_CARGANDO_FICHA = "Cargando la ficha…";
export const TEXTO_ESPERA_FICHA = "La ficha aparecerá cuando conectemos con los datos.";
export const TEXTO_ERROR_FICHA = "No pudimos cargar la ficha.";
export const TEXTO_COMPARAR = "Comparar con otras";

export function rutaFicha(epsId: IdEps): string;      // `/eps/${epsId}`
export function rutaComparar(epsId: IdEps): string;   // `/?eps=${epsId}`

// esObjeto(valor) && esObjeto(valor.data) && esObjeto(valor.meta)
// && typeof valor.data.resumen === "string" && typeof valor.data.semestre === "string"
// && typeof valor.meta.datosHasta === "string"
export function esFichaValida(valor: unknown): valor is FichaEpsResponse;

// const serie = ficha.data.serie;
// devuelve esObjeto(serie) && listaSegura(serie.puntos).length > 0 ? [serie] : []
export function seriesTendencia(ficha: FichaEpsResponse): readonly Serie[];

// [{ serieId: ficha.data.epsId, etiqueta: ficha.data.nombre, motivos: [...listaSegura(motivos)] }]
export function motivosComoSerie(ficha: FichaEpsResponse, motivos: readonly MotivoItem[] | null | undefined): readonly MotivosSerie[];

// [{ serieId: ficha.data.epsId, etiqueta: ficha.data.nombre, niveles: [...listaSegura(ficha.data.riesgo)] }]
export function riesgoComoSerie(ficha: FichaEpsResponse): readonly RiesgoSerie[];
```

### 3.2 `src/lib/panorama-vista.ts` (un cambio)

Agregar antes de `esCopiaEjemplo`:

```ts
interface ConFuente {
  readonly data: { readonly semestre: string };
  readonly meta: { readonly datosHasta: string };
}
```

y cambiar solo el tipo del parámetro: `esCopiaEjemplo(panorama: ConFuente)` y `lineaFuente(panorama: ConFuente)`. Los cuerpos no cambian. Las llamadas existentes siguen compilando (tipado estructural).

### 3.3 `src/components/panorama/Esqueleto.tsx` (un cambio)

`EsqueletoBloques` pasa a `({ texto = "Cargando el panorama…" }: { readonly texto?: string }): ReactElement` y su `<p className="sr-only">` muestra `{texto}`. `EsqueletoPanorama`, `EsqueletoResumen` y `BloquesGrises` no cambian.

### 3.4 `src/hooks/useFicha.ts`

```ts
import type { IdEps } from "@/lib/catalogo-eps";
import type { EstadoBack } from "@/lib/estado-back";
import type { FichaEpsResponse } from "@/lib/tipos-api";

export type FaseFicha = "esperando" | "sin-conexion" | "cargando" | "error" | "lista";
export interface VistaFicha {
  readonly montada: boolean;
  readonly estado: EstadoBack;
  readonly contador: number;
  readonly puedeReintentarConexion: boolean;
  readonly reintentarConexion: () => void;
  readonly fase: FaseFicha;
  readonly ficha: FichaEpsResponse | null;   // no null solo en "lista"
  readonly reintentarFicha: () => void;
}
export function useFicha(epsId: IdEps): VistaFicha;
```

Importa `obtenerFicha` y `tieneUrlBase` de `@/lib/api-client`, `esFichaValida` de `@/lib/ficha-vista`, `useEstadoBack` y `useCopiaLeida`. Tipo interno `interface ResultadoFicha { readonly clave: string; readonly ficha: FichaEpsResponse | null }` (`null` = error).

```
{ estado, contador, reintentar } = useEstadoBack()
montada = useCopiaLeida()
[intento, setIntento] = useState(0)
[resultado, setResultado] = useState<ResultadoFicha | null>(null)

habilitada = montada && estado === "listo"                                  (Definiciones)
clave = habilitada ? `${epsId}|${intento}` : null

useEffect(() => {
  si !habilitada: return                                                    (RF-8: sin petición)
  controlador = new AbortController()
  claveActual = `${epsId}|${intento}`
  void obtenerFicha(epsId, undefined, controlador.signal).then((r) => {      (RF-9: sin semestre)
    si controlador.signal.aborted: return                                   (RF-13)
    si r.ok y esFichaValida(r.datos): setResultado({ clave: claveActual, ficha: r.datos })   (RF-11)
    si no, si !r.ok y r.error.tipo === "cancelada": return                  (RF-13)
    si no: setResultado({ clave: claveActual, ficha: null })                (RF-12)
  })
  return () => controlador.abort()                                          (RF-13: desmontar o cambiar de EPS)
}, [habilitada, epsId, intento])

vigente = clave !== null && resultado !== null && resultado.clave === clave ? resultado : null
fase = clave === null ? (montada && estado === "sin-conexion" ? "sin-conexion" : "esperando")
     : vigente === null ? "cargando"
     : vigente.ficha === null ? "error" : "lista"
ficha = fase === "lista" && vigente !== null ? vigente.ficha : null

reintentarFicha = useCallback(() => { si fase === "error": setIntento((n) => n + 1) }, [fase])   (RF-12)
devolver { montada, estado, contador, puedeReintentarConexion: tieneUrlBase(), reintentarConexion: reintentar, fase, ficha, reintentarFicha }
```

Ningún `setState` síncrono dentro del efecto; dependencias primitivas. No escribe en ningún almacenamiento.

### 3.5 Componentes de `src/components/ficha/`

Solo `PanelFicha.tsx` lleva `"use client"` (primera línea). Clases literales y completas; texto solo en `text-gray-900` o `text-gray-700`.

**`ErrorFicha`** — `({ onReintentar }: { onReintentar: () => void }): ReactElement`. Igual que `src/components/panorama/ErrorComparacion.tsx`, pero con `{TEXTO_ERROR_FICHA}`.

**`BloquesFicha`** — `({ ficha }: { readonly ficha: FichaEpsResponse }): ReactElement`:

```
linea = lineaFuente(ficha); series = seriesTendencia(ficha)
generales = listaSegura(ficha.data.motivos); especificos = listaSegura(ficha.data.motivosEspecificos); niveles = listaSegura(ficha.data.riesgo)
<div className="flex flex-col gap-8">
  <BloquePanorama titulo="Tendencia mensual" linea={linea} vacio={series.length === 0}><GraficoTendencia series={series} /></BloquePanorama>
  <div className="grid gap-8 lg:grid-cols-2">
    <BloquePanorama titulo="Motivos generales" linea={linea} vacio={generales.length === 0}><ListaMotivos motivos={motivosComoSerie(ficha, generales)} /></BloquePanorama>
    <BloquePanorama titulo="Motivos específicos" linea={linea} vacio={especificos.length === 0}><ListaMotivos motivos={motivosComoSerie(ficha, especificos)} /></BloquePanorama>
  </div>
  <BloquePanorama titulo="Reclamos por nivel de riesgo" linea={linea} vacio={niveles.length === 0}><RepartoRiesgo riesgo={riesgoComoSerie(ficha)} /></BloquePanorama>
</div>
```

**`PanelFicha`** — `({ epsId }: { readonly epsId: IdEps }): ReactElement`:

```
vista = useFicha(epsId); anuncio = useAnuncioEstado(vista.estado, vista.montada); ficha = vista.ficha
<div className="flex flex-col gap-6">
  <RegionEstado mensaje={anuncio} />                                                         (RF-20)
  <header className="flex flex-col gap-2">
    <h1 className="text-2xl font-semibold text-gray-900 sm:text-3xl">{nombreEps(epsId)}</h1>  (RF-4)
    si ficha !== null: <p className="text-lg text-gray-900">{ficha.data.resumen}</p>         (RF-11)
  </header>
  <div><Link href={rutaComparar(epsId)} className={CLASE_BOTON}>{TEXTO_COMPARAR}</Link></div>  (RF-5; Link de "next/link")
  si ficha !== null y esCopiaEjemplo(ficha): <AvisoEjemplo />                                 (RF-17)
  si vista.montada: <AvisoConexion estado={vista.estado} contador={vista.contador} copiaEsEjemplo={true} datosHasta=""
                                   puedeReintentar={vista.puedeReintentarConexion} onReintentar={vista.reintentarConexion} />   (RF-7, D-P2)
  si fase === "esperando" o "cargando": <EsqueletoBloques texto={TEXTO_CARGANDO_FICHA} />    (RF-6, RF-10)
  si fase === "sin-conexion": <p className="text-base text-gray-700">{TEXTO_ESPERA_FICHA}</p> (RF-8)
  si fase === "error": <ErrorFicha onReintentar={vista.reintentarFicha} />                   (RF-12)
  si ficha !== null: <BloquesFicha ficha={ficha} />                                          (RF-14)
</div>
```

En el servidor y en la hidratación `montada` es `false`: se ven el `h1`, el enlace y el esqueleto, sin aviso (RNF-5).

### 3.6 `src/app/eps/[epsId]/page.tsx` (componente de servidor, sin `"use client"`)

```tsx
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { ReactElement } from "react";
import { PanelFicha } from "@/components/ficha/PanelFicha";
import { CATALOGO_EPS, esIdEps, nombreEps } from "@/lib/catalogo-eps";

interface Props {
  readonly params: Promise<{ epsId: string }>;
}

export function generateStaticParams(): { epsId: string }[] {
  return CATALOGO_EPS.map((e) => ({ epsId: e.epsId }));                    // RF-1
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { epsId } = await params;
  return esIdEps(epsId) ? { title: `${nombreEps(epsId)} · Mi EPS en cifras` } : {};   // RF-3
}

export default async function PaginaFicha({ params }: Props): Promise<ReactElement> {
  const { epsId } = await params;
  if (!esIdEps(epsId)) notFound();                                          // RF-2
  return <PanelFicha epsId={epsId} />;
}
```

No exportar nada más (Next rechaza exportaciones desconocidas en `page`). No usar `dynamicParams` (no existe con Cache Components).

### 3.7 `src/app/eps/[epsId]/not-found.tsx` (servidor)

`export default function FichaNoEncontrada(): ReactElement`:

```
<div className="flex flex-col gap-6">
  <h1 className="text-2xl font-semibold text-gray-900 sm:text-3xl">No encontramos esa EPS</h1>
  <p className="text-base text-gray-900">Revisa el enlace o elige una de estas EPS:</p>
  <ul className="flex flex-col gap-1">
    CATALOGO_EPS.map((e) => <li key={e.epsId}>
      <Link href={rutaFicha(e.epsId)} className="inline-flex min-h-11 items-center gap-3 text-base text-gray-900 underline underline-offset-4 hover:text-gray-700">
        <MuestraColor epsId={e.epsId} />{e.nombre}
      </Link></li>)
  </ul>
  <div><Link href="/" className={CLASE_BOTON}>Ver el panorama de Medellín</Link></div>
</div>
```

`MuestraColor` es el de `src/components/panorama/MuestraColor.tsx` (`aria-hidden`).

### 3.8 `src/test/ficha-completa.test.datos.ts`

```ts
import type { FichaEpsResponse, MotivoItem } from "@/lib/tipos-api";

export const fichaCompleta: FichaEpsResponse = {
  data: {
    epsId: "savia", nombre: "Savia Salud",
    resumen: "Prueba: resumen de la ficha de Savia Salud en 2026-S1.",
    semestre: "2026-S1", semestreBase: "2025-S1", semestresDisponibles: ["2026-S1", "2025-S2", "2025-S1"],
    indicadores: [{ serieId: "savia", etiqueta: "Savia Salud", valor: 440.9, texto: "440,9", variacion: { porcentaje: 48.1, texto: "+48,1 %", tendencia: "sube" } }],
    serie: { serieId: "savia", etiqueta: "Savia Salud", puntos: [
      { mes: "2026-01", valor: 70.1, texto: "70,1" }, { mes: "2026-02", valor: 68.3, texto: "68,3" },
      { mes: "2026-03", valor: null, texto: "0,0" }, { mes: "2026-04", valor: 75, texto: "75,0" },
      { mes: "2026-05", valor: 74.2, texto: "74,2" }, { mes: "2026-06", valor: 77.7, texto: "77,7" } ] },
    motivos: [
      { codigo: "1", etiqueta: "Negación de servicios o medicamentos", porcentaje: 35.2, texto: "35,2 %" },
      { codigo: "2", etiqueta: "Demora en servicios o entregas", porcentaje: 22.5, texto: "22,5 %" },
      { codigo: "3", etiqueta: "Demora en autorizaciones", porcentaje: 14.1, texto: "14,1 %" } ],
    motivosEspecificos: [
      { codigo: "1.1", etiqueta: "Medicamentos no entregados", porcentaje: 18.4, texto: "18,4 %" },
      { codigo: "2.3", etiqueta: "Citas con especialista", porcentaje: null, texto: "0,0 %" } ],
    riesgo: [
      { nivel: "simple", porcentaje: 70.4, texto: "70,4 %" },
      { nivel: "priorizado", porcentaje: 26.3, texto: "26,3 %" },
      { nivel: "vital", porcentaje: 3.3, texto: "3,3 %" } ],
  },
  meta: { datosHasta: "2026-06", unidad: "reclamos por cada 10.000 afiliados" },
};

export function varianteFicha(cambios: { epsId?: string; nombre?: string; datosHasta?: string; motivosEspecificos?: MotivoItem[] }): FichaEpsResponse {
  return {
    data: {
      ...fichaCompleta.data,
      epsId: cambios.epsId ?? fichaCompleta.data.epsId,
      nombre: cambios.nombre ?? fichaCompleta.data.nombre,
      motivosEspecificos: cambios.motivosEspecificos ?? fichaCompleta.data.motivosEspecificos,
    },
    meta: { ...fichaCompleta.meta, datosHasta: cambios.datosHasta ?? fichaCompleta.meta.datosHasta },
  };
}
```

### 3.9 `src/components/panorama/GraficoRanking.tsx` (un cambio)

Agregar los imports `Link` de `"next/link"`, `esIdEps` de `@/lib/catalogo-eps` y `rutaFicha` de `@/lib/ficha-vista`. Reemplazar solo el `<span>` del nombre (línea 21) por:

```tsx
{esIdEps(r.epsId) ? (
  <Link href={rutaFicha(r.epsId)} className="inline-flex min-h-11 items-center text-base font-medium text-gray-900 underline underline-offset-4 hover:text-gray-700">
    {`${r.posicion}. ${r.nombre}`}
    <span className="sr-only">, ver ficha</span>
  </Link>
) : (
  <span className="text-base font-medium text-gray-900">{`${r.posicion}. ${r.nombre}`}</span>
)}
```

Las props, las barras y la variación no cambian (RNF-3).

## 4. Decisiones

| Id | Decisión | Alternativa descartada y por qué |
| --- | --- | --- |
| D-P1 | Con Cache Components, `generateStaticParams` con los seis ids permite leer `params` sin `Suspense` y prerenderiza las seis fichas. Un id desconocido se valida en la primera petición y `notFound()` muestra el `not-found.tsx` del segmento. | `Suspense` sin `generateStaticParams`: sin prerender y con más marcado. `dynamicParams = false`: no existe con Cache Components. |
| D-P2 | Se reutiliza `AvisoConexion` con `copiaEsEjemplo={true}` y `datosHasta=""`: así da el texto genérico "No pudimos conectar con los datos." sin mencionar copias, que en la ficha no existen (RF-7). | Un aviso nuevo para la ficha: duplica el componente por un texto. Cambiar las props de `AvisoConexion`: toca la 003 sin necesidad. |
| D-P3 | Adaptadores puros (`motivosComoSerie`, `riesgoComoSerie`, `seriesTendencia`) envuelven los datos de la ficha en la forma "lista por serie" de la 003; no tocan cifras (RNF-1). | Componentes nuevos para listas de una sola serie: duplican el dibujo de barras y de "menos de 5". |
| D-P4 | `esCopiaEjemplo` y `lineaFuente` aceptan cualquier objeto con `data.semestre` y `meta.datosHasta` (tipo estructural `ConFuente`). | Funciones gemelas para la ficha: duplican textos fijos. |
| D-P5 | El `h1` usa el nombre del catálogo, conocido en el servidor, para que sea igual en el HTML, en la hidratación y con el back apagado (RF-4). `data.nombre` del back solo se usa como subtítulo de motivos y riesgo. | `data.nombre` en el `h1`: no existe hasta que responde el back y cambiaría el título al cargar. |
| D-P6 | Sin anuncios propios de la ficha en la región de estado; solo los del estado del back de la 003 (RF-20). El esqueleto lleva `aria-busy` y texto para lectores. | Anuncios "Cargando ficha"/"Ficha lista": exigen ampliar `useAnuncioEstado`; se piden con `/sdd-change` si hacen falta. |

**Dependencias nuevas: ninguna.**

## 5. Pruebas (primero en rojo, luego en verde)

Todas con Vitest (`pnpm test`), archivos `.test.ts` con `createElement` (no `.tsx`). Las de hook y componentes copian la preparación de `src/hooks/usePanorama.test.ts` (líneas 7 a 97): `BASE`, `respuestaJson`, `salud`, `nuncaResponde`, `avanzar`, temporizadores falsos, `vi.stubEnv("NEXT_PUBLIC_API_URL", BASE)`, `vi.stubGlobal("fetch", fetchFalso)` y el mismo `afterEach` (con `cleanup()` y `reiniciarParaPruebas()`). Su enrutador queda así:

```ts
interface PeticionFicha { readonly url: string; readonly signal: AbortSignal | undefined; readonly resolver: (r: Response) => void }
let fichas: PeticionFicha[] = [];          // se vacía en beforeEach
let saludResponde = true;                 // se pone en true en beforeEach
function enrutador(url: RequestInfo | URL, init?: RequestInit): Promise<Response> {
  const texto = String(url);
  if (texto.endsWith("/salud")) return saludResponde ? Promise.resolve(salud("2026-06")) : nuncaResponde(url, init);
  if (texto.includes("/eps/")) {
    return new Promise((resolver, rechazar) => {
      fichas.push({ url: texto, signal: init?.signal ?? undefined, resolver });
      init?.signal?.addEventListener("abort", () => rechazar(new DOMException("Abortada", "AbortError")));
    });
  }
  return nuncaResponde(url, init);
}
```

"**Listo**": montar y `await avanzar(0)`. "**Sin URL**": `vi.stubEnv("NEXT_PUBLIC_API_URL", "")` antes de montar. "**Dormido**": `saludResponde = false` antes de montar. Para resolver: `fichas[i].resolver(respuestaJson(cuerpo, estado))` y `await avanzar(0)`.

### 5.1 `src/lib/ficha-vista.test.ts`

1. `esFichaValida(fichaCompleta)` → `true`; `null`, `{}`, `{ data: {}, meta: { datosHasta: "x" } }` y `{ data: { resumen: "r", semestre: "s" }, meta: {} }` → `false`.
2. `rutaFicha("savia")` → `"/eps/savia"`; `rutaComparar("nueva-eps")` → `"/?eps=nueva-eps"`.
3. `seriesTendencia(fichaCompleta)` → arreglo de largo 1 cuyo elemento es `fichaCompleta.data.serie` (`toBe`); con una ficha cuya `serie.puntos` es `[]` → `[]`; con una ficha creada con `JSON.parse` sin `serie` y comprobada con `esFichaValida` → `[]`.
4. `motivosComoSerie(fichaCompleta, fichaCompleta.data.motivosEspecificos)` → `toEqual([{ serieId: "savia", etiqueta: "Savia Salud", motivos: fichaCompleta.data.motivosEspecificos }])`; con `undefined` → `motivos: []`.
5. `riesgoComoSerie(fichaCompleta)` → `toEqual([{ serieId: "savia", etiqueta: "Savia Salud", niveles: fichaCompleta.data.riesgo }])`.

### 5.2 `src/hooks/useFicha.test.ts`

`montar(id)` = `renderHook((p: { id: IdEps }) => useFicha(p.id), { initialProps: { id } })`.

1. Sin URL, `montar("savia")`, `avanzar(0)` → `fase === "sin-conexion"`, `montada === true`, `fichas.length === 0`, `puedeReintentarConexion === false`.
2. Dormido → `fase === "esperando"`, `estado === "conectando"`, `fichas.length === 0`.
3. Listo → `fichas.length === 1`, `fichas[0].url === \`${BASE}/eps/savia\`` (sin `?semestre`) y `fase === "cargando"`.
4. Listo y resolver `fichaCompleta` → `fase === "lista"` y `ficha?.data.resumen === fichaCompleta.data.resumen`.
5. Listo y resolver `respuestaJson({ title: "No encontrado", status: 404 }, 404)` → `fase === "error"` y `ficha === null`; `act(() => result.current.reintentarFicha())` y `avanzar(0)` → `fichas.length === 2` y `fase === "cargando"`; resolver `fichas[1]` con `fichaCompleta` → `fase === "lista"`.
6. Listo y resolver `{ data: 1 }` → `fase === "error"`.
7. Listo; `rerender({ id: "sura" })` y `avanzar(0)` → `fichas[0].signal?.aborted === true`, `fichas[1].url === \`${BASE}/eps/sura\``, `fase === "cargando"`; resolver `fichas[1]` con `varianteFicha({ epsId: "sura", nombre: "EPS Sura" })` → `ficha?.data.epsId === "sura"`.
8. Listo; `unmount()` → `fichas[0].signal?.aborted === true`.
9. Listo, resolver `fichaCompleta`, `reintentarFicha()` y `avanzar(0)` → `fichas.length === 1` y `fase === "lista"`.

### 5.3 `src/components/ficha/PanelFicha.test.ts`

`render(createElement(PanelFicha, { epsId: "savia" }))`; consultas con `container.querySelector…` y `container.textContent`.

1. Sin URL, `avanzar(0)` → `h1` con texto `"Savia Salud"`; el `a` con texto `"Comparar con otras"` tiene `getAttribute("href") === "/?eps=savia"`; el texto contiene `"La ficha aparecerá cuando conectemos con los datos."` y `"No pudimos conectar con los datos."`; no hay ningún `button`; no hay `[aria-busy="true"]`.
2. Dormido, `avanzar(0)` → hay `[aria-busy="true"]` con texto `"Cargando la ficha…"`; el texto contiene `"Conectando con los datos…"`.
3. Listo y resolver `fichaCompleta` → contiene `fichaCompleta.data.resumen`; los `h2`, en orden, son `["Tendencia mensual", "Motivos generales", "Motivos específicos", "Reclamos por nivel de riesgo"]`; `"menos de 5 reclamos"` aparece; `"Fuente: Supersalud y ADRES · Semestre 2026-S1"` aparece 4 veces; no contiene `"Estas cifras son de ejemplo"`; no hay `[aria-busy="true"]`.
4. Listo y resolver `respuestaJson({ title: "Error" }, 500)` → contiene `"No pudimos cargar la ficha."`; clic en el botón "Reintentar" (`fireEvent.click`) y `avanzar(0)` → `fichas.length === 2`.
5. Listo y resolver `varianteFicha({ motivosEspecificos: [] })` → `"No hay datos para este semestre."` aparece exactamente 1 vez.
6. Listo y resolver `varianteFicha({ datosHasta: "ejemplo" })` → contiene `"Estas cifras son de ejemplo"` y `"Cifras de ejemplo, no son datos reales"` aparece 4 veces.

### 5.4 `src/app/eps/[epsId]/page.test.ts`

Importa `PaginaFicha, { generateMetadata, generateStaticParams } from "@/app/eps/[epsId]/page"`. Sin URL (`vi.stubEnv("NEXT_PUBLIC_API_URL", "")`), `afterEach` con `cleanup()`, `reiniciarParaPruebas()` y `vi.unstubAllEnvs()`.

1. `generateStaticParams()` → `toEqual([{ epsId: "coosalud" }, { epsId: "nueva-eps" }, { epsId: "savia" }, { epsId: "sanitas" }, { epsId: "salud-total" }, { epsId: "sura" }])`.
2. `await generateMetadata({ params: Promise.resolve({ epsId: "savia" }) })` → `{ title: "Savia Salud · Mi EPS en cifras" }`; con `"foo"` → `{}`.
3. `PaginaFicha({ params: Promise.resolve({ epsId: x }) })` con `x` en `"foo"`, `"medellin"` y `"Savia"` → `rejects.toMatchObject({ digest: "NEXT_HTTP_ERROR_FALLBACK;404" })`.
4. `render(await PaginaFicha({ params: Promise.resolve({ epsId: "savia" }) }))` → `h1` con `"Savia Salud"`.

### 5.5 `src/app/eps/[epsId]/not-found.test.ts`

`render(createElement(FichaNoEncontrada))` → `h1` `"No encontramos esa EPS"`; los `a` son 7: los 6 primeros con `href` `/eps/coosalud`, `/eps/nueva-eps`, `/eps/savia`, `/eps/sanitas`, `/eps/salud-total`, `/eps/sura` y textos `"Coosalud"`, `"Nueva EPS"`, `"Savia Salud"`, `"Sanitas"`, `"Salud Total"`, `"EPS Sura"`; el 7.º con `href` `"/"` y texto `"Ver el panorama de Medellín"`.

### 5.6 `src/components/panorama/GraficoRanking.test.ts` (agregar al `describe`)

1. "enlaza a la ficha las EPS del catálogo (RF-18)": con `panoramaCompleto.data.ranking` → 6 `a`; `container.querySelector('a[href="/eps/savia"]')?.textContent === "3. Savia Salud, ver ficha"`.
2. "no enlaza un epsId fuera del catálogo": con `[{ epsId: "otra", nombre: "Otra", posicion: 1, tasa: 10, texto: "10,0", variacion: null, elegida: false }]` → 0 `a` y el texto contiene `"1. Otra"`.

Las cuatro pruebas existentes de ese archivo no se cambian y deben seguir en verde.

## 6. Riesgos

| Riesgo | Cómo se nota | Qué hacer |
| --- | --- | --- |
| Con Cache Components, `/eps/foo` da error en `pnpm dev` o en `pnpm build` (datos sin caché fuera de `Suspense`) | Error en consola o en el build | `BLOQUEADO:` con la salida. No agregar `Suspense` ni `dynamicParams` por cuenta propia. |
| `/eps/foo` muestra la 404 de Next en inglés en lugar de `not-found.tsx` | Paso 7.6.c | `BLOQUEADO:` con la captura. No crear `src/app/not-found.tsx`. |
| `/eps/foo` responde 200 en lugar de 404 | Pestaña Red en 7.6.c | Anotarlo en el informe; no bloquea (casos límite de la spec). |
| El tipo de `Props` choca con los tipos que genera Next para la ruta | Error de `pnpm typecheck` o `pnpm build` | `BLOQUEADO:` con la salida. |
| `next/link` falla en jsdom | Error en 5.5 o 5.6 | `BLOQUEADO:` con el error; no cambiar a `<a>`. |
| Strict Mode hace dos peticiones en `pnpm dev` | Una `(canceled)` en Red | Esperado; anotarlo. |
| `next dev` reescribe `AGENTS.md` | `git status` | Correr `pnpm dev` desde la copia `dev-copia` del scratchpad (MEMORY); si cambia, `git checkout -- AGENTS.md`. |

## 7. Orden de ejecución y verificación final

1. **Preparación:** crear 3.8; cambiar `panorama-vista.ts` (3.2) y `Esqueleto.tsx` (3.3); `pnpm typecheck` en verde.
2. **Librería:** escribir 5.1 (rojo); crear `ficha-vista.ts` (3.1); `pnpm test` en verde.
3. **Hook:** escribir 5.2 (rojo); crear `useFicha.ts` (3.4); verde.
4. **Vista y rutas:** escribir 5.3, 5.4, 5.5 y 5.6 (rojo); crear 3.5, 3.6 y 3.7 y cambiar `GraficoRanking.tsx` (3.9); `pnpm test` en verde, incluidas las 210 pruebas anteriores.
5. **Comandos:** `env -u NEXT_PUBLIC_API_URL pnpm lint && env -u NEXT_PUBLIC_API_URL pnpm typecheck && env -u NEXT_PUBLIC_API_URL pnpm build && pnpm test`. Todo en verde.
6. **Verificación**, sin leer, listar ni crear `.env*`:
   a. **Búsquedas** (todas con `git grep --untracked`): las de RNF-1 de la 003 (paso 6.b de su plan) con el mismo resultado; `fetch(` solo en `src/lib/api-client.ts`; `localStorage` solo en `src/lib/cache-medellin.ts`; `git diff --stat -- src/lib/api-client.ts src/lib/cache-medellin.ts src/lib/estado-back.ts src/lib/catalogo-eps.ts src/lib/seleccion-url.ts src/lib/url-navegador.ts src/hooks/useEstadoBack.ts src/hooks/useCopiaLeida.ts src/hooks/useAnuncioEstado.ts src/components/panorama/BloquePanorama.tsx src/components/panorama/GraficoTendencia.tsx src/components/panorama/ListaMotivos.tsx src/components/panorama/RepartoRiesgo.tsx src/components/panorama/AvisoConexion.tsx src/components/panorama/PanelPanorama.tsx package.json pnpm-lock.yaml` → sin salida (RNF-2, RNF-3).
   b. **Build** (RF-1): la salida de `pnpm build` del paso 5 lista `/eps/[epsId]` con las seis rutas (o `/eps/savia` entre ellas); copiar esas líneas al informe.
   c. **Back apagado** (`env -u NEXT_PUBLIC_API_URL pnpm dev` en `dev-copia`), a 375 × 812 y 1280 × 800:
      - `/eps/savia`: captura; `list_console_messages` sin errores ni advertencias de hidratación; evaluar `() => [document.documentElement.scrollWidth <= innerWidth, document.title, document.querySelector("h1")?.textContent, document.body.innerText.includes("La ficha aparecerá"), document.querySelector('main a[href="/?eps=savia"]') !== null]` → `[true, "Savia Salud · Mi EPS en cifras", "Savia Salud", true, true]`; `list_network_requests` sin ninguna URL con `/api/v1/eps/` (RF-3, RF-4, RF-5, RF-8).
      - `/eps/foo`: captura; evaluar `() => [document.documentElement.scrollWidth <= innerWidth, document.querySelector("h1")?.textContent, document.querySelectorAll("main a").length]` → `[true, "No encontramos esa EPS", 7]`; anotar el código HTTP del documento en Red (RF-2).
   d. **Servidor falso** en `<scratchpad>/servidor-falso/servidor.mjs` (`node:http`, puerto 59998, `Access-Control-Allow-Origin: *`, `Content-Type: application/json`): `GET /api/v1/salud` → `{"data":{"estado":"ok","datosHasta":"2026-06"},"meta":{"datosHasta":"2026-06"}}`; `GET /api/v1/panorama/medellin` y `/panorama/comparacion` → el literal de `panoramaCompleto` (para la comparación, con `data.alcance = { tipo: "comparacion", eps: ids }`); `GET /api/v1/eps/sura` → 500; `GET /api/v1/eps/{id}` → tras 1 500 ms, el literal de `fichaCompleta` (3.8) con `data.epsId = id`. Arrancar con `node servidor.mjs` y el front con `NEXT_PUBLIC_API_URL=http://127.0.0.1:59998/api/v1 pnpm dev`. A 375 × 812 y 1280 × 800:
      - `/eps/savia`: captura durante la carga (esqueleto) y al terminar (resumen y 4 bloques), sin errores en consola y con `scrollWidth <= innerWidth` (RF-9 a RF-16, RF-22).
      - `/eps/sura`: "No pudimos cargar la ficha." con "Reintentar"; captura (RF-12).
      - Recorrido (RF-5, RF-18, RF-19): abrir `/?eps=sura`, esperar la comparación, clic en "3. Savia Salud" del ranking → `location.pathname === "/eps/savia"`; clic en "Comparar con otras" → `location.search === "?eps=savia"` y una sola etiqueta "Savia Salud"; `navigate_page` atrás dos veces → `location.search === "?eps=sura"` y la etiqueta "EPS Sura". Capturas de cada paso.
   e. **Accesibilidad** (RF-20, RF-21): `take_snapshot` de `/eps/savia` cargada (un `h1`, cuatro `h2`, enlace "Comparar con otras", `status`) y del ranking de `/` (enlaces "N. Nombre, ver ficha"). Recorrer con `Tab` un enlace del ranking, "Comparar con otras", "Reintentar" (en `/eps/sura`) y un enlace de `/eps/foo`; en cada uno, captura del foco visible y evaluar `() => document.activeElement.getBoundingClientRect().height >= 44` → `true`.
   f. **Modo oscuro** (RF-22): emulando `colorScheme: dark` a 375 y 1280, `/eps/savia` y `/eps/foo` siguen con fondo blanco y texto oscuro. Capturas.
   g. **Cierre:** detener `pnpm dev` y el servidor falso; si `git status` muestra `AGENTS.md` modificado, `git checkout -- AGENTS.md`. No hacer commits.

**Hecho cuando:**
- Los pasos 5 y 6.a a 6.f dan lo esperado.
- Pasan todas las pruebas de la sección 5 y las 210 anteriores.
- El informe incluye las capturas o su descripción, las salidas de las búsquedas, las líneas del build y el código HTTP de `/eps/foo`.

## 8. Skills para el implementador

- `sdd`: siempre.
- `ui-mi-eps`: siempre (colores por EPS, no calcular, estados, verificación a 375 px).
- `vercel-react-best-practices`: pasos 3 y 4 (efecto con `AbortController`, estado derivado, componentes de servidor y cliente).
- `frontend-design` y `web-design-guidelines`: paso 4 y pasos 6.c a 6.f (página "no encontrada", enlaces, foco y accesibilidad).
