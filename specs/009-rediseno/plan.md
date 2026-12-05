# Plan 009 — Rediseño de la interfaz

Spec: `specs/009-rediseno/spec.md`. Raíz: `/home/jose-miguel-pulgarin/Documents/projects/CatedraTI_Mi_Eps_Web` (abajo, `<raiz>`).

Forma de ejecución: un implementador ejecuta las tareas de `tasks.md` en orden, una por una, con las pruebas primero. Si algo no se puede cumplir tal como está escrito, responde `BLOQUEADO:` con la salida exacta y no inventa otra solución.

Skills:
- En todas las tareas: `sdd` (`.claude/skills/sdd/SKILL.md`) y `ui-mi-eps` (`.claude/skills/ui-mi-eps/SKILL.md`).
- En las tareas de componentes React (T2 a T7): también `vercel-react-best-practices`.
- En T10: también `web-design-guidelines`.
- `frontend-design` no hace falta: la dirección visual ya está fijada en este plan.

## 1. Resumen

El tema de Tailwind recibe los tokens de la maqueta (tinta, ámbar, fondo, suave, borde y los textos del hero), y Public Sans se carga con `next/font/google`. El `<main>` deja de centrar el contenido: cada página lo centra a su modo, y así el hero del panorama puede ocupar todo el ancho.

Componentes nuevos o reescritos:
- Panorama: `HeroPanorama`, `TarjetaControles` con `PildorasEps` y `ChipVariacion`. Se reescriben `GraficoRanking` y `BloquePanorama`.
- Encabezado: `MenuPrincipal` y `EnlaceNav`, con `usePathname` dentro de `Suspense`.
- Se borran la barra lateral, el panel inferior, las etiquetas con X, `TarjetaIndicador` y `TextoVariacion`.

Los hooks de datos no cambian (RNF-4). Sin dependencias nuevas. El favicon pasa a `src/app/icon.svg`.

## 2. Archivos

| Archivo | Acción | Única responsabilidad | RF / RNF | Tarea |
| --- | --- | --- | --- | --- |
| `src/app/globals.css` | modifica | Tokens del tema, fuente, fondo, `tabular-nums` y foco en fondos oscuros (3.1) | RF-1, RF-2, RF-30, RNF-3 | T1 |
| `src/app/layout.tsx` | modifica | Public Sans (T1); `<main>` sin contenedor (T3) (3.2) | RF-1, RF-9, RF-11 | T1, T3 |
| `src/lib/estilo-vista.ts` | crea | Clases compartidas de contenedor, página, tarjeta y enlace de texto (3.3) | RF-9, RF-10 | T1 |
| `src/lib/panorama-vista.ts` | modifica | Flechas nuevas, títulos de bloque, clases de chip, `etiquetaSemestre`, `notaRanking`, `esComparacion` y botones con el estilo nuevo (3.4) | RF-12, RF-23, RF-25 a RF-27 | T1 |
| `src/lib/panorama-vista.test.ts` | modifica | Casos de 6.1 | RF-25, RF-26, RF-27 | T1 |
| `src/lib/eps-colores.ts` | modifica | `fondoSuave(id)` (3.5) | RF-19 | T1 |
| `src/lib/eps-colores.test.ts` | modifica | Casos de 6.1 | RF-19 | T1 |
| `src/components/Encabezado.tsx` | modifica | Encabezado oscuro con marca y `MenuPrincipal` (3.6) | RF-3 | T2 |
| `src/components/MenuPrincipal.tsx` | crea | Botón "Menú" y navegación (3.7) | RF-3, RF-5 | T2 |
| `src/components/EnlaceNav.tsx` | crea | Enlace de la navegación con `aria-current` (3.8) | RF-4 | T2 |
| `src/components/MenuPrincipal.test.ts` | crea | Pruebas de 6.2 | RF-4, RF-5 | T2 |
| `src/components/chat/BotonMiReclamo.tsx` | modifica | Botón en ámbar (3.6) | RF-3 | T2 |
| `src/components/AvisoDiscreto.tsx` | modifica | Aviso sobre fondo tinta (3.9) | RF-6 | T2 |
| `src/components/chat/disparadores.test.ts` | modifica | T-1 con el nuevo orden del encabezado | RF-3 | T2 |
| `src/app/sobre/page.tsx` | modifica | Contenedor, tarjeta y enlaces (3.10) | RF-9, RF-10 | T3 |
| `src/app/eps/[epsId]/page.tsx` | modifica | Envolver `PanelFicha` en el contenedor de página | RF-9 | T3 |
| `src/app/eps/[epsId]/not-found.tsx` | modifica | Contenedor, tarjeta y enlaces | RF-9, RF-10 | T3 |
| `src/components/panorama/BloquePanorama.tsx` | modifica | Tarjeta con subtítulo y ancho en la rejilla (3.11) | RF-23, RF-24 | T3 |
| `src/components/panorama/GraficoTendencia.tsx` | modifica | Contenedor `@container` para el eje | RF-29 | T3 |
| `src/components/panorama/EjeMeses.tsx` | modifica | Visibilidad por ancho del contenedor (3.12) | RF-29 | T3 |
| `src/lib/chat-vista.ts` | modifica | `ETIQUETA_BOTON_CHAT = "Pregúntale a los datos"` | RF-7 | T4 |
| `src/components/chat/BotonChat.tsx` | modifica | Botón con texto visible (3.13) | RF-7 | T4 |
| `src/components/EspacioBotonChat.tsx` | modifica | Espacio de `h-18 sm:h-20` | RF-7 | T4 |
| `src/components/chat/VentanaChat.tsx` | modifica | Barra de título tinta (3.14) | RF-8 | T4 |
| `src/components/chat/Chat.test.ts`, `src/components/chat/Chat.servidor.test.ts` | modifica | Nuevo nombre del botón (6.3) | RF-7 | T4 |
| `src/components/panorama/ChipVariacion.tsx` | crea | Flecha y variación como chip o como texto del hero (3.15) | RF-14, RF-25 | T5 |
| `src/components/panorama/ChipVariacion.test.ts` | crea | Pruebas de 6.4 | RF-25 | T5 |
| `src/components/panorama/BarraHorizontal.tsx` | modifica | Prop `atenuada` | RF-27 | T5 |
| `src/components/panorama/GraficoRanking.tsx` | modifica | Fila en rejilla, chip y atenuación (3.16) | RF-25, RF-27, RF-28 | T5 |
| `src/components/panorama/GraficoRanking.test.ts` | modifica | Pruebas de 6.4 | RF-25, RF-27 | T5 |
| `src/components/panorama/valores-nulos.test.ts` | modifica | Casos del ranking según 6.4 | RF-25 | T5 |
| `src/components/panorama/BloquesPanorama.tsx` | modifica | T5: `comparando` y la nota; T7: rejilla, títulos y sin indicadores (3.17) | RF-23, RF-24, RF-26, RF-27 | T5, T7 |
| `src/components/panorama/PildorasEps.tsx` | crea | Grupo "Comparar EPS" con las seis píldoras y el texto de ayuda (3.18) | RF-17 a RF-21 | T6 |
| `src/components/panorama/TarjetaControles.tsx` | crea | Tarjeta blanca con las píldoras y el selector de semestre (3.19) | RF-17, RF-22 | T6 |
| `src/components/panorama/SelectorSemestre.tsx` | modifica | Solo clases (3.20) | RF-22 | T6 |
| `src/components/panorama/HeroPanorama.tsx` | crea | Franja oscura con título, cifra, resumen y datos (3.21) | RF-12 a RF-16 | T6 |
| `src/components/panorama/Esqueleto.tsx` | modifica | T6: agrega `EsqueletoHero`; T7: borra `EsqueletoPanorama` y `EsqueletoResumen` | RF-16 | T6, T7 |
| `src/components/panorama/MuestraColor.tsx` | modifica | Punto redondo de 10 px | RF-17 | T6 |
| `src/components/panorama/PildorasEps.test.ts`, `src/components/panorama/HeroPanorama.test.ts` | crea | Pruebas de 6.5 | RF-12 a RF-20 | T6 |
| `src/components/panorama/PanelPanorama.tsx` | modifica | Orden final de `/` (3.22) | RF-11, RF-16, RF-22 | T7 |
| `src/components/panorama/BarraLateralEps.tsx`, `ControlesEpsCelular.tsx`, `PanelInferiorEps.tsx`, `EtiquetasEps.tsx`, `SelectorEps.tsx`, `TarjetaIndicador.tsx`, `TextoVariacion.tsx` | borra | Los reemplazan `PildorasEps`, `HeroPanorama` y `ChipVariacion` | RF-21 | T7 |
| `src/components/panorama/PanelPanorama.comparacion.test.ts`, `PanelPanorama.navegacion.test.ts`, `PanelPanorama.servidor.test.ts`, `PanelPanorama.test.ts`, `valores-nulos.test.ts` | modifica | Reescritura de 6.6 | RNF-5 | T7 |
| `src/app/icon.svg` | crea | Ícono del sitio (3.23) | RF-33 | T8 |
| `src/app/favicon.ico` | borra | Lo reemplaza `icon.svg` | RF-33 | T8 |
| `docs/diseno.md` | modifica | Secciones "Estructura de la página" y "Estilo" (3.24) | Criterios | T9 |

No se tocan:
- `src/lib/api-client.ts`, `cache-medellin.ts`, `estado-back.ts`, `seleccion-url.ts`, `url-navegador.ts`, `catalogo-eps.ts`, `geometria-dibujo.ts`, `api-types.ts`, `tipos-api.ts` y `respaldo/`.
- `src/hooks/*` ni sus pruebas.
- `ListaMotivos`, `RepartoRiesgo`, `LeyendaSeries`, `TablaTendencia`, `AvisoConexion`, `ErrorSemestre`, `ErrorComparacion`, `RegionEstado`, `PanelFicha` y `BloquesFicha`.

### 2.1 Cobertura de los RF

| RF | Dónde se implementa | Dónde se prueba |
| --- | --- | --- |
| RF-1, RF-2 | 3.1, 3.2 | T10 (Red, sin `fonts.g*`; captura en modo oscuro) |
| RF-3, RF-4, RF-5 | 3.6 a 3.8 | 6.2; T10 |
| RF-6 | 3.9 | `Chat.servidor` S-3 (sin cambios); T10 |
| RF-7, RF-8 | 3.13, 3.14 | 6.3; T10 |
| RF-9, RF-10 | 3.3, 3.10 | `sobre.test`, `PanelFicha.test`, `not-found.test` (sin cambios); T10 |
| RF-11 | 3.22 | 6.6; T10 |
| RF-12 a RF-16 | 3.21, 3.22 | 6.5 (HeroPanorama); 6.6 |
| RF-17 a RF-22 | 3.18 a 3.20 | 6.5 (PildorasEps); 6.6 |
| RF-23, RF-24 | 3.11, 3.17 | 6.6 (títulos); T10 (rejilla a 1280 px) |
| RF-25, RF-26, RF-27, RF-28 | 3.15, 3.16, 3.4 | 6.1, 6.4; T10 |
| RF-29 | 3.12 | T10 |
| RF-30, RF-31, RF-32 | 3.1, clases | T10 |
| RF-33 | 3.23 | T8 (`pnpm build` lista `/icon.svg`); T10 |

## 3. Interfaces y marcado

Reglas generales:
- Los tipos se importan de `@/lib/tipos-api`.
- Todas las exportaciones llevan nombre.
- Sin `any`, `as` ni `@ts-ignore`.
- Las clases de Tailwind se escriben literales y completas, y se eligen con ternarios entre cadenas completas.
- Las pruebas son `.test.ts` con `createElement` (sin JSX), como las existentes.

### 3.1 `src/app/globals.css` (contenido completo)

```css
@import "tailwindcss";

@theme inline {
  --color-eps-coosalud: var(--eps-coosalud);
  --color-eps-nueva-eps: var(--eps-nueva-eps);
  --color-eps-savia: var(--eps-savia);
  --color-eps-sanitas: var(--eps-sanitas);
  --color-eps-salud-total: var(--eps-salud-total);
  --color-eps-sura: var(--eps-sura);
  --color-eps-medellin: var(--eps-medellin);
  --font-sans: var(--font-public-sans), ui-sans-serif, system-ui, sans-serif;
}

@theme {
  --color-tinta: #0F1B2D;
  --color-ambar: #F2B84B;
  --color-fondo: #F3F5F8;
  --color-enlace: #1D4ED8;
  --color-suave: #556277;
  --color-borde: #CBD5E1;
  --color-hero-texto: #DCE3EC;
  --color-hero-suave: #C9D3E1;
  --color-hero-etiqueta: #AEBBCD;
}

:where(a, button, select, input, textarea):focus-visible {
  outline: 2px solid currentColor;
  outline-offset: 2px;
}

[data-fondo="oscuro"] :where(a, button, select, input, textarea):focus-visible {
  outline-color: var(--color-ambar);
}

:root { color-scheme: light; }

html body { background-color: var(--color-fondo); color: var(--color-tinta); font-variant-numeric: tabular-nums; }

#boton-chat:focus-visible { outline-color: var(--color-tinta); }
```

### 3.2 `src/app/layout.tsx`

T1 (fuente):
```tsx
import { Public_Sans } from "next/font/google";
const publicSans = Public_Sans({ subsets: ["latin"], variable: "--font-public-sans", display: "swap" });
// <html lang="es" className={publicSans.variable} style={variablesCssColores() as CSSProperties}>
// <body className="flex min-h-dvh flex-col bg-fondo font-sans text-base text-tinta antialiased">
```
El `as CSSProperties` que ya existe se queda tal cual.

T3 (contenedor): `<main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6">` pasa a `<main className="flex w-full flex-1 flex-col">`.

### 3.3 `src/lib/estilo-vista.ts`

```ts
export const CLASE_CONTENEDOR = "mx-auto w-full max-w-[1200px] px-4 sm:px-8";
export const CLASE_PAGINA = "mx-auto w-full max-w-[1200px] px-4 py-8 sm:px-8";
export const CLASE_TARJETA = "rounded-2xl bg-white p-4 sm:p-6";
export const CLASE_ENLACE_TEXTO = "inline-flex min-h-11 items-center font-medium text-enlace underline underline-offset-2 hover:text-[#1E3A8A]";
```

### 3.4 `src/lib/panorama-vista.ts`

Cambios a lo existente:
```ts
export const CLASE_BOTON = "inline-flex min-h-11 min-w-11 items-center justify-center rounded-full border border-borde bg-white px-5 text-base font-semibold text-tinta hover:bg-fondo";
export const CLASE_BOTON_DESHABILITABLE = "inline-flex min-h-11 min-w-11 items-center justify-center rounded-full border border-borde bg-white px-5 text-base font-semibold text-tinta hover:bg-fondo disabled:cursor-not-allowed disabled:bg-fondo disabled:text-suave";
export const TENDENCIAS = {
  sube: { flecha: "▲", lector: "sube" },
  baja: { flecha: "▼", lector: "baja" },
  estable: { flecha: "●", lector: "se mantiene" },
}; // mismo tipo que hoy
```

Se agrega al final (con `import type { OpcionSemestreDto, RespuestaPanorama, Tendencia } from "@/lib/tipos-api";`):
```ts
export const TEXTO_SIN_DATOS = "No hay datos para este semestre.";
export const TEXTO_CHIP_SIN_DATO = "Sin dato";
export const TITULOS_BLOQUE = {
  ranking: "¿Qué EPS recibe más reclamos?",
  tendencia: "Mes a mes",
  motivos: "¿Por qué reclama la gente?",
  riesgo: "¿Qué tan urgentes son?",
} as const;
export const SUBTITULO_MOTIVOS = "Motivos principales del semestre";
export const SUBTITULO_RIESGO = "Reparto por riesgo para la salud";

export type ClaveChip = Tendencia | "sin-dato";
export const CLASES_CHIP: Readonly<Record<ClaveChip, string>> = {
  sube: "inline-flex items-center gap-1 whitespace-nowrap rounded-full bg-[#FDECEA] px-2 py-1 text-sm font-semibold text-[#9F1D12]",
  baja: "inline-flex items-center gap-1 whitespace-nowrap rounded-full bg-[#E6F4EE] px-2 py-1 text-sm font-semibold text-[#11603F]",
  estable: "inline-flex items-center gap-1 whitespace-nowrap rounded-full bg-[#EEF1F5] px-2 py-1 text-sm font-semibold text-[#334155]",
  "sin-dato": "inline-flex items-center gap-1 whitespace-nowrap rounded-full bg-[#EEF1F5] px-2 py-1 text-sm font-semibold text-[#334155]",
};
export const CLASES_VARIACION_HERO: Readonly<Record<ClaveChip, string>> = {
  sube: "whitespace-nowrap text-[#FFB4A8]",
  baja: "whitespace-nowrap text-[#9FE0C0]",
  estable: "whitespace-nowrap text-white",
  "sin-dato": "text-base font-semibold text-hero-suave",
};

export function etiquetaSemestre(opciones: readonly OpcionSemestreDto[] | null | undefined, codigo: string): string {
  for (const opcion of listaSegura(opciones)) {
    if (opcion.codigo === codigo) return opcion.etiqueta;
  }
  return codigo;
}

export function notaRanking(panorama: RespuestaPanorama): string {
  const base = panorama.data.semestreBase;
  return base === null
    ? `Toca una EPS para ver su ficha. ${TEXTO_SIN_COMPARAR}.`
    : `Toca una EPS para ver su ficha. Variación frente al semestre base: ${etiquetaSemestre(panorama.data.semestresDisponibles, base)}.`;
}

export function esComparacion(panorama: RespuestaPanorama): boolean {
  const alcance: unknown = panorama.data.alcance;
  return typeof alcance === "object" && alcance !== null && "tipo" in alcance && alcance.tipo === "comparacion";
}
```

### 3.5 `src/lib/eps-colores.ts` (se agrega)

```ts
export function fondoSuave(id: string): string {
  return `${colorSerie(id)}1F`; // el color de la EPS al 12 % de opacidad (0x1F = 31/255)
}
```

### 3.6 `src/components/Encabezado.tsx` y `BotonMiReclamo.tsx`

```tsx
import Link from "next/link";
import type { ReactElement } from "react";
import { MenuPrincipal } from "@/components/MenuPrincipal";

function IconoMarca(): ReactElement {
  return (
    <svg aria-hidden="true" viewBox="0 0 28 28" className="size-6 shrink-0 sm:size-7">
      <rect x="2" y="14" width="6" height="12" rx="2" fill="#F2B84B" />
      <rect x="11" y="8" width="6" height="18" rx="2" fill="#FFFFFF" />
      <rect x="20" y="2" width="6" height="24" rx="2" fill="#FFFFFF" opacity="0.6" />
    </svg>
  );
}

export function Encabezado(): ReactElement {
  return (
    <header data-fondo="oscuro" className="bg-tinta text-white">
      <div className="mx-auto flex w-full max-w-[1200px] flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 py-3 sm:px-8 sm:py-4">
        <Link href="/" className="inline-flex min-h-11 items-center gap-2.5 text-lg font-bold text-white sm:text-xl">
          <IconoMarca />
          Mi EPS en cifras
        </Link>
        <MenuPrincipal />
      </div>
    </header>
  );
}
```

`BotonMiReclamo`: solo cambia `className` a `"inline-flex min-h-11 items-center self-start rounded-full bg-ambar px-4.5 text-base font-semibold text-tinta hover:bg-[#F5C870] sm:self-auto"`. El texto sigue siendo `{TEXTO_MI_RECLAMO}`, sin hijos adicionales (la prueba S-2 busca `>Mi reclamo</button>`).

### 3.7 `src/components/MenuPrincipal.tsx`

```tsx
"use client";

import { type ReactElement, Suspense, useId, useState } from "react";
import { EnlaceNav, EnlaceNavVista } from "@/components/EnlaceNav";
import { BotonMiReclamo } from "@/components/chat/BotonMiReclamo";

export const TEXTO_MENU = "Menú";
const CLASE_NAV_CERRADA = "hidden w-full flex-col gap-1 pb-2 sm:flex sm:w-auto sm:flex-row sm:items-center sm:gap-2 sm:pb-0";
const CLASE_NAV_ABIERTA = "flex w-full flex-col gap-1 pb-2 sm:w-auto sm:flex-row sm:items-center sm:gap-2 sm:pb-0";

export function MenuPrincipal(): ReactElement {
  const [abierto, setAbierto] = useState(false);
  const idMenu = useId();
  const cerrar = (): void => setAbierto(false);
  return (
    <>
      <button
        type="button"
        aria-expanded={abierto}
        aria-controls={idMenu}
        onClick={() => setAbierto((a) => !a)}
        className="inline-flex min-h-11 min-w-11 items-center gap-2 rounded-[10px] bg-white/10 px-3 text-base font-semibold text-white sm:hidden"
      >
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" className="size-5">
          <path d="M4 7h16M4 12h16M4 17h16" />
        </svg>
        {TEXTO_MENU}
      </button>
      <nav id={idMenu} aria-label="Principal" className={abierto ? CLASE_NAV_ABIERTA : CLASE_NAV_CERRADA}>
        <Suspense fallback={<EnlaceNavVista href="/" texto="Panorama" activo={false} onNavegar={cerrar} />}>
          <EnlaceNav href="/" texto="Panorama" onNavegar={cerrar} />
        </Suspense>
        <Suspense fallback={<EnlaceNavVista href="/sobre" texto="Sobre el proyecto" activo={false} onNavegar={cerrar} />}>
          <EnlaceNav href="/sobre" texto="Sobre el proyecto" onNavegar={cerrar} />
        </Suspense>
        <BotonMiReclamo />
      </nav>
    </>
  );
}
```

### 3.8 `src/components/EnlaceNav.tsx`

```tsx
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactElement } from "react";

export type RutaNav = "/" | "/sobre";
interface PropsVista {
  readonly href: RutaNav;
  readonly texto: string;
  readonly activo: boolean;
  readonly onNavegar: () => void;
}

export function EnlaceNavVista({ href, texto, activo, onNavegar }: PropsVista): ReactElement {
  return (
    <Link
      href={href}
      aria-current={activo ? "page" : undefined}
      onClick={onNavegar}
      className={activo
        ? "inline-flex min-h-11 items-center rounded-lg bg-white/10 px-3.5 text-base font-semibold text-white"
        : "inline-flex min-h-11 items-center rounded-lg px-3.5 text-base font-medium text-hero-suave hover:bg-white/5 hover:text-white"}
    >
      {texto}
    </Link>
  );
}

export function EnlaceNav({ href, texto, onNavegar }: Omit<PropsVista, "activo">): ReactElement {
  const ruta = usePathname();
  return <EnlaceNavVista href={href} texto={texto} activo={ruta === href} onNavegar={onNavegar} />;
}
```

### 3.9 `src/components/AvisoDiscreto.tsx` (solo clases y un atributo)

| Elemento | Clase o atributo nuevo |
| --- | --- |
| `<section>` | agrega `data-fondo="oscuro"`; `className="border-t border-white/10 bg-tinta text-hero-texto"` |
| `<div>` interno | `"mx-auto flex w-full max-w-[1200px] items-center justify-between gap-2 px-4 py-1 sm:px-8"` |
| botón "Te orientamos" | `"inline-flex min-h-11 items-center font-semibold text-ambar underline underline-offset-2 hover:text-white"` |
| botón X | `"inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-lg text-2xl leading-none text-white hover:bg-white/10"` |

### 3.10 Páginas

- **`/sobre`:**
  - El `<div className="flex max-w-3xl flex-col gap-6">` raíz pasa a `<div className={CLASE_PAGINA}><div className="flex max-w-3xl flex-col gap-6 rounded-2xl bg-white p-6 sm:p-8">…</div></div>`.
  - Los enlaces de repositorios usan `className={CLASE_ENLACE_TEXTO}`.
  - `h1`, `h2` y `p` cambian `text-gray-900` por `text-tinta`.
- **`/eps/[epsId]/page.tsx`:** `return <div className={CLASE_PAGINA}><PanelFicha epsId={epsId} /></div>;`
- **`not-found.tsx`:**
  - La raíz pasa a `<div className={CLASE_PAGINA}><div className="flex flex-col gap-6 rounded-2xl bg-white p-6 sm:p-8">…</div></div>`.
  - Los enlaces de EPS usan `"inline-flex min-h-11 items-center gap-3 text-base text-enlace underline underline-offset-4 hover:text-[#1E3A8A]"`.
  - `text-gray-900` pasa a `text-tinta`.

Importar `CLASE_PAGINA` y `CLASE_ENLACE_TEXTO` de `@/lib/estilo-vista`.

### 3.11 `src/components/panorama/BloquePanorama.tsx`

```tsx
export type AnchoBloque = "completo" | "ancho" | "angosto";
interface Props {
  readonly titulo: string;
  readonly subtitulo?: string;
  readonly linea: string;
  readonly vacio: boolean;
  readonly ancho?: AnchoBloque;          // por defecto "completo"
  readonly children: ReactNode;
}
const CLASE_SECCION: Readonly<Record<AnchoBloque, string>> = {
  completo: "flex min-w-0 flex-col gap-4 rounded-2xl bg-white p-4 sm:p-6",
  ancho: "flex min-w-0 flex-col gap-4 rounded-2xl bg-white p-4 sm:p-6 lg:col-span-7",
  angosto: "flex min-w-0 flex-col gap-4 rounded-2xl bg-white p-4 sm:p-6 lg:col-span-5",
};
// <section aria-labelledby={id} className={CLASE_SECCION[ancho]}>
//   <div className="flex flex-col gap-1">
//     <h2 id={id} className="text-xl font-semibold text-tinta">{titulo}</h2>
//     {subtitulo !== undefined && <p className="text-sm text-suave">{subtitulo}</p>}
//   </div>
//   {vacio ? <p className="text-base text-suave">{TEXTO_SIN_DATOS}</p> : children}
//   <p className="mt-auto text-sm text-suave">{linea}</p>
// </section>
```

### 3.12 Eje de meses por ancho de contenedor (RF-29)

- `GraficoTendencia.tsx`: el `<div>` que envuelve el `<svg>` y los dos `<EjeMeses>` pasa a `<div className="@container">`.
- `EjeMeses.tsx`: `"relative h-6 lg:hidden"` pasa a `"relative h-6 @2xl:hidden"`, y `"relative hidden h-6 lg:block"` pasa a `"relative hidden h-6 @2xl:block"`. Tailwind 4 trae las consultas de contenedor; `@2xl` equivale a 42 rem (672 px).

### 3.13 `src/components/chat/BotonChat.tsx`

```tsx
<button
  id={ID_BOTON_CHAT}
  type="button"
  aria-haspopup="dialog"
  onClick={() => abrirChat()}
  className="fixed right-4 bottom-4 z-40 inline-flex min-h-13 items-center gap-2.5 rounded-full bg-tinta pr-5.5 pl-4.5 text-base font-semibold text-white shadow-[0_10px_24px_rgba(15,27,45,0.25)] hover:bg-[#1B2B44] sm:right-6 sm:bottom-6 sm:min-h-14"
>
  <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="#F2B84B" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="size-5.5 shrink-0">
    <path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z" />
  </svg>
  {ETIQUETA_BOTON_CHAT}
</button>
```
Sin `aria-label`. `EspacioBotonChat`: `className="h-18 shrink-0 sm:h-20"`.

### 3.14 `src/components/chat/VentanaChat.tsx` (solo clases y un atributo)

| Elemento | Clase o atributo nuevo |
| --- | --- |
| `<dialog>` | `"m-0 h-dvh max-h-none w-full max-w-none overflow-hidden border-0 bg-white p-0 text-tinta backdrop:bg-tinta/40 sm:mt-auto sm:mr-6 sm:mb-6 sm:ml-auto sm:h-[min(40rem,calc(100dvh_-_3rem))] sm:w-96 sm:rounded-2xl sm:shadow-xl"` |
| `<div>` de la barra de título | agrega `data-fondo="oscuro"`; `"flex items-center justify-between gap-2 bg-tinta px-4 py-2 text-white"` |
| `<h2>` | `"text-lg font-semibold text-white"` |
| botón cerrar | `"inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-lg text-2xl leading-none text-white hover:bg-white/10"` |
| textos `text-gray-700` y `text-gray-900` del cuerpo | `text-suave` y `text-tinta` |

### 3.15 `src/components/panorama/ChipVariacion.tsx`

```tsx
import type { ReactElement } from "react";
import { CLASES_CHIP, CLASES_VARIACION_HERO, TENDENCIAS, TEXTO_CHIP_SIN_DATO, TEXTO_SIN_COMPARAR } from "@/lib/panorama-vista";
import type { VariacionDto } from "@/lib/tipos-api";

interface Props {
  readonly variacion: VariacionDto | null;
  readonly variante: "chip" | "hero";
}

export function ChipVariacion({ variacion, variante }: Props): ReactElement {
  const clases = variante === "chip" ? CLASES_CHIP : CLASES_VARIACION_HERO;
  if (variacion === null) {
    return <span className={clases["sin-dato"]}>{variante === "chip" ? TEXTO_CHIP_SIN_DATO : TEXTO_SIN_COMPARAR}</span>;
  }
  const { flecha, lector } = TENDENCIAS[variacion.tendencia];
  return (
    <span className={clases[variacion.tendencia]}>
      <span aria-hidden="true">{flecha}</span> <span className="sr-only">{lector} </span>
      {variacion.texto}
    </span>
  );
}
```

### 3.16 `GraficoRanking.tsx` y `BarraHorizontal.tsx`

`BarraHorizontal` recibe `readonly atenuada?: boolean`. La barra interna usa `className={atenuada === true ? "h-3 rounded-sm opacity-30" : "h-3 rounded-sm"}`. Lo demás no cambia.

```tsx
interface Props {
  readonly ranking: readonly PuestoRankingDto[];
  readonly comparando: boolean;
}

export function GraficoRanking({ ranking, comparando }: Props): ReactElement {
  const largos = largosRelativos(ranking.map((r) => r.valor));
  return (
    <ol className="flex flex-col gap-3.5">
      {ranking.map((r, i) => (
        <li key={`${r.epsId}-${i}`} className="grid grid-cols-[1.5rem_minmax(0,1fr)_auto_auto] items-center gap-x-3 gap-y-1.5 sm:grid-cols-[1.5rem_8rem_minmax(0,1fr)_4.5rem_6.5rem]">
          <span aria-hidden="true" className="col-start-1 row-start-1 text-sm font-semibold text-suave">{r.posicion ?? ""}</span>
          <span className="col-start-2 row-start-1 min-w-0 break-words">
            {esIdEps(r.epsId) ? (
              <Link
                href={rutaFicha(r.epsId)}
                aria-label={`${textoPuesto(r.posicion, r.nombre)}, ver ficha`}
                className="inline-flex min-h-11 items-center font-semibold text-tinta underline-offset-4 hover:underline"
              >
                {r.nombre}
              </Link>
            ) : (
              <span className="font-semibold text-tinta">{r.nombre}</span>
            )}
          </span>
          <div className="col-span-3 col-start-2 row-start-2 sm:col-span-1 sm:col-start-3 sm:row-start-1">
            <BarraHorizontal largo={largos[i] ?? null} color={colorSerie(r.epsId)} atenuada={comparando && !r.elegida} />
          </div>
          <span className="col-start-3 row-start-1 text-right text-[17px] font-bold text-tinta sm:col-start-4">{textoCifra(r.valor, r.texto)}</span>
          <span className="col-start-4 row-start-1 justify-self-end sm:col-start-5">
            <ChipVariacion variacion={r.variacion} variante="chip" />
          </span>
        </li>
      ))}
    </ol>
  );
}
```

### 3.17 `BloquesPanorama.tsx`

**T5 (interino):**
- El bloque de ranking pasa a `<GraficoRanking ranking={ranking} comparando={esComparacion(panorama)} />`, seguido de `<p className="text-sm text-suave">{notaRanking(panorama)}</p>` dentro del mismo `BloquePanorama`, envuelto en un fragmento.
- Lo demás no cambia.

**T7 (final), contenido completo del retorno:**
```tsx
<div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
  <BloquePanorama titulo={TITULOS_BLOQUE.ranking} subtitulo={panorama.meta.unidad} linea={linea} vacio={ranking.length === 0} ancho="ancho">
    <GraficoRanking ranking={ranking} comparando={esComparacion(panorama)} />
    <p className="text-sm text-suave">{notaRanking(panorama)}</p>
  </BloquePanorama>
  <BloquePanorama titulo={TITULOS_BLOQUE.tendencia} subtitulo={panorama.meta.unidad} linea={linea} vacio={series.length === 0} ancho="angosto">
    <GraficoTendencia series={series} />
  </BloquePanorama>
  <BloquePanorama titulo={TITULOS_BLOQUE.motivos} subtitulo={SUBTITULO_MOTIVOS} linea={linea} vacio={motivos.length === 0} ancho="ancho">
    <ListaMotivos motivos={motivos} />
  </BloquePanorama>
  <BloquePanorama titulo={TITULOS_BLOQUE.riesgo} subtitulo={SUBTITULO_RIESGO} linea={linea} vacio={riesgo.length === 0} ancho="angosto">
    <RepartoRiesgo riesgo={riesgo} />
  </BloquePanorama>
</div>
```
Se eliminan la variable `indicadores`, `semestreBase` y las importaciones de `TarjetaIndicador`. `BloquePanorama` acepta varios hijos porque `children` es `ReactNode`.

### 3.18 `src/components/panorama/PildorasEps.tsx`

```tsx
import { type ReactElement, useId } from "react";
import { MuestraColor } from "@/components/panorama/MuestraColor";
import { CATALOGO_EPS, type IdEps } from "@/lib/catalogo-eps";
import { colorSerie, fondoSuave } from "@/lib/eps-colores";

const CLASE_PILDORA = "inline-flex min-h-11 items-center gap-2 whitespace-nowrap rounded-full border border-borde bg-white px-3.5 text-base font-medium text-[#334155] hover:bg-fondo disabled:cursor-not-allowed disabled:bg-fondo disabled:text-suave";
const CLASE_PILDORA_ELEGIDA = "inline-flex min-h-11 items-center gap-2 whitespace-nowrap rounded-full border-2 px-3.5 text-base font-semibold text-tinta disabled:cursor-not-allowed";

interface Props {
  readonly seleccion: readonly IdEps[];
  readonly habilitado: boolean;
  readonly ayuda: string | null;
  readonly onAlternar: (epsId: IdEps) => void;
}

export function PildorasEps({ seleccion, habilitado, ayuda, onAlternar }: Props): ReactElement {
  const idTitulo = useId();
  const idAyuda = useId();
  return (
    <div role="group" aria-labelledby={idTitulo} aria-describedby={ayuda === null ? undefined : idAyuda} className="flex min-w-0 flex-col gap-2 lg:flex-1">
      <div className="flex min-w-0 flex-col gap-2 lg:flex-row lg:items-center lg:gap-3">
        <span id={idTitulo} className="shrink-0 px-1 text-base font-semibold text-tinta">Comparar EPS</span>
        <ul className="-mx-1 flex min-w-0 gap-2 overflow-x-auto px-1 py-1 lg:flex-wrap lg:overflow-visible">
          {CATALOGO_EPS.map((e) => {
            const elegida = seleccion.includes(e.epsId);
            return (
              <li key={e.epsId} className="shrink-0">
                <button
                  type="button"
                  aria-pressed={elegida}
                  disabled={!habilitado}
                  onClick={() => onAlternar(e.epsId)}
                  className={elegida ? CLASE_PILDORA_ELEGIDA : CLASE_PILDORA}
                  style={elegida ? { borderColor: colorSerie(e.epsId), backgroundColor: fondoSuave(e.epsId) } : undefined}
                >
                  <MuestraColor epsId={e.epsId} />
                  {e.nombre}
                </button>
              </li>
            );
          })}
        </ul>
      </div>
      {ayuda !== null && <p id={idAyuda} className="px-1 text-base text-suave">{ayuda}</p>}
    </div>
  );
}
```

`MuestraColor`: la clase pasa a `"inline-block size-2.5 shrink-0 rounded-full"`. Lo demás igual.

### 3.19 `src/components/panorama/TarjetaControles.tsx`

```tsx
import type { ReactElement } from "react";
import { PildorasEps } from "@/components/panorama/PildorasEps";
import { SelectorSemestre } from "@/components/panorama/SelectorSemestre";
import type { IdEps } from "@/lib/catalogo-eps";
import type { OpcionSemestreDto } from "@/lib/tipos-api";

export interface ControlSemestre {
  readonly opciones: readonly OpcionSemestreDto[];
  readonly seleccionado: string;
  readonly habilitado: boolean;
  readonly onElegir: (semestre: string) => void;
}
interface Props {
  readonly seleccion: readonly IdEps[];
  readonly habilitado: boolean;
  readonly ayuda: string | null;
  readonly onAlternar: (epsId: IdEps) => void;
  readonly semestre: ControlSemestre | null;   // null mientras se muestra el esqueleto (RF-22)
}

export function TarjetaControles({ seleccion, habilitado, ayuda, onAlternar, semestre }: Props): ReactElement {
  return (
    <div data-zona="controles" className="relative flex flex-col gap-4 rounded-2xl bg-white p-3 shadow-[0_8px_24px_rgba(15,27,45,0.10)] sm:p-4 lg:flex-row lg:items-start lg:justify-between">
      <PildorasEps seleccion={seleccion} habilitado={habilitado} ayuda={ayuda} onAlternar={onAlternar} />
      {semestre !== null && (
        <SelectorSemestre opciones={semestre.opciones} seleccionado={semestre.seleccionado} habilitado={semestre.habilitado} onElegir={semestre.onElegir} />
      )}
    </div>
  );
}
```

### 3.20 `SelectorSemestre.tsx` (solo marcado de clases)

- El `<div>` raíz pasa a `"flex shrink-0 flex-col gap-1 px-1 lg:max-w-xs"`.
- El `<label>` y el `<select>` quedan dentro de un `<div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:gap-2">` nuevo:
  - `<label>`: `"text-sm font-medium text-suave"`.
  - `<select>`: `"min-h-11 w-full rounded-[10px] border border-borde bg-white px-3 text-base font-medium text-tinta disabled:cursor-not-allowed disabled:bg-fondo disabled:text-suave sm:w-64"`.
- El `<p>` de ayuda: `"text-base text-suave"`.
- Ids, `htmlFor` y `aria-describedby` no cambian.

### 3.21 `src/components/panorama/HeroPanorama.tsx` y `EsqueletoHero`

```tsx
interface Props {
  readonly titulo: string | null;            // null: no hay h1 (esqueleto)
  readonly etiquetaSemestre: string | null;
  readonly panorama: RespuestaPanorama | null;
  readonly cargando: boolean;
}
```

Marcado, en orden:
1. `<div data-fondo="oscuro" className="bg-tinta pt-4 pb-14 text-white sm:pt-6 sm:pb-[72px]">` y, dentro, `<div className={CLASE_CONTENEDOR}>`.
2. `<div className="flex flex-wrap items-end gap-6 lg:gap-10">`. Dentro, la columna izquierda `<div className="min-w-0 flex-[999_1_520px]">` con:
   - Si `titulo !== null`: `<div className="mb-2 flex flex-wrap items-baseline gap-x-2 text-sm font-semibold uppercase tracking-[0.06em] text-ambar sm:mb-3">` con `<h1 className="text-sm font-semibold">{titulo}</h1>`. Si además `etiquetaSemestre !== null`, siguen `<span aria-hidden="true">·</span><span>{etiquetaSemestre}</span>`.
   - Si `cargando`: `<EsqueletoHero />`.
   - Si no, y `panorama !== null` y `principal === null`: `<p className="text-lg text-hero-texto">{TEXTO_SIN_DATOS}</p>` y el resumen (abajo).
   - Si no, y `principal !== null`:
     - Si `indicadores.length > 1`: `<p className="mb-1 text-base font-semibold text-hero-suave">{principal.etiqueta}</p>`.
     - `<p className="flex flex-wrap items-baseline gap-x-4 gap-y-1">` con la cifra: `<span className={principal.valor === null ? "text-[30px] font-bold leading-tight" : "text-[76px] font-bold leading-none tracking-[-0.03em] sm:text-[120px] sm:leading-[0.95]"}>{textoCifra(principal.valor, principal.texto)}</span>` y la unidad: `<span className="max-w-[220px] text-base font-medium leading-snug text-hero-suave sm:text-xl">{panorama.meta.unidad}</span>`.
     - Resumen: `<p className="mt-4 max-w-[640px] text-base leading-relaxed text-hero-texto sm:mt-5 sm:text-lg">{panorama.data.resumen}</p>`.
3. Columna derecha, solo si `!cargando && principal !== null`: `<dl className="grid flex-[1_1_300px] grid-cols-2 gap-3">` con tres `<div className="rounded-[14px] bg-white/[0.07] p-4">`. El tercero lleva `col-span-2`. Cada uno tiene `<dt className="text-sm text-hero-etiqueta">` y `<dd className="mt-1.5 text-2xl font-bold sm:text-[28px]">`:
   - "Variación anual": `<ChipVariacion variacion={principal.variacion} variante="hero" />`
   - "Reclamos": `{textoCifra(principal.reclamos, principal.reclamosTexto)}`
   - "Afiliados": `{principal.afiliadosTexto}`
4. Si `!cargando && indicadores.length > 1`: `<ul aria-label="EPS en la comparación" className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">` con `indicadores.map((ind, i) => i === 0 ? null : <li key={`${ind.serieId}-${i}`} className="rounded-[14px] bg-white/[0.07] p-4">…</li>)`. Cada `li` contiene:
   - `<p className="flex items-center gap-2 text-sm text-hero-etiqueta"><MuestraColor epsId={ind.serieId} />{ind.etiqueta}</p>`
   - `<p className="mt-1.5 text-[28px] font-bold">{textoCifra(ind.valor, ind.texto)}</p>`
   - `<p className="text-base font-semibold"><ChipVariacion variacion={ind.variacion} variante="hero" /></p>`

Variables: `const indicadores = panorama === null ? [] : listaSegura(panorama.data.indicadores); const principal = indicadores[0] ?? null;`. No se usa `.slice`, `.filter` ni `.sort` (RNF-1).

`EsqueletoHero` (en `Esqueleto.tsx`):
```tsx
export function EsqueletoHero(): ReactElement {
  return (
    <div aria-busy="true" className="flex flex-col gap-4">
      <p className="sr-only">Cargando el panorama…</p>
      <div aria-hidden="true" className="h-[76px] w-56 animate-pulse rounded-lg bg-white/10 motion-reduce:animate-none sm:h-[114px] sm:w-80" />
      <div aria-hidden="true" className="h-6 w-full max-w-xl animate-pulse rounded-md bg-white/10 motion-reduce:animate-none" />
    </div>
  );
}
```

### 3.22 `src/components/panorama/PanelPanorama.tsx` (final, T7)

```tsx
export function PanelPanorama(): ReactElement {
  const vista = usePanorama();
  const anuncio = useAnuncioEstado(vista.estado, vista.copiaLeida, vista.anuncioComparacion);
  const cargando = !vista.copiaLeida || vista.fase === "cargando";
  return (
    <div className="flex flex-col">
      <RegionEstado mensaje={anuncio} />
      <HeroPanorama
        titulo={vista.copiaLeida ? vista.titulo : null}
        etiquetaSemestre={vista.copiaLeida ? etiquetaSemestre(vista.opcionesSemestre, vista.semestreSeleccionado) : null}
        panorama={vista.copiaLeida ? vista.panoramaMostrado : null}
        cargando={cargando}
      />
      <div className="mx-auto -mt-9 flex w-full max-w-[1200px] flex-col gap-6 px-4 pb-8 sm:-mt-11 sm:px-8">
        <TarjetaControles
          seleccion={vista.seleccion}
          habilitado={vista.comparacionHabilitada}
          ayuda={vista.textoAyudaEps}
          onAlternar={vista.alternarEps}
          semestre={vista.copiaLeida ? { opciones: vista.opcionesSemestre, seleccionado: vista.semestreSeleccionado, habilitado: vista.selectorHabilitado, onElegir: vista.elegirSemestre } : null}
        />
        {vista.copiaLeida && (
          <AvisoConexion estado={vista.estado} contador={vista.contador} datosHasta={vista.copiaMedellin.meta.datosHasta} puedeReintentar={vista.puedeReintentarConexion} onReintentar={vista.reintentarConexion} />
        )}
        {cargando && <EsqueletoBloques />}
        {vista.copiaLeida && vista.fase === "error" &&
          (vista.modo === "comparacion"
            ? <ErrorComparacion onReintentar={vista.reintentarPeticion} />
            : <ErrorSemestre semestre={vista.semestreSeleccionado} onReintentar={vista.reintentarPeticion} />)}
        {vista.copiaLeida && vista.panoramaMostrado !== null && <BloquesPanorama panorama={vista.panoramaMostrado} />}
      </div>
    </div>
  );
}
```
`vista.quitarEps` ya no se usa en la vista; el hook no cambia (RNF-4).

### 3.23 `src/app/icon.svg` (contenido exacto)

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="7" fill="#0F1B2D"/><rect x="4" y="16" width="6" height="12" rx="2" fill="#F2B84B"/><rect x="13" y="10" width="6" height="18" rx="2" fill="#FFFFFF"/><rect x="22" y="4" width="6" height="24" rx="2" fill="#FFFFFF" fill-opacity="0.6"/></svg>
```

Convención: en `node_modules/next/dist/docs/app/getting-started/project-structure.md`, tabla "App icons", `icon` admite `.svg` en `app/`. Se borra `src/app/favicon.ico`. No se agrega `apple-icon` (fuera de alcance).

### 3.24 `docs/diseno.md`

Se reemplazan las viñetas de "Estructura de la página" y "Estilo" por el texto exacto de T9. "Arranque y estados" no cambia.

## 4. Algoritmos

No hay lógica nueva fuera de `etiquetaSemestre`, `notaRanking` y `esComparacion` (3.4): son un recorrido con `for…of` que devuelve la primera coincidencia y dos comparaciones. Todo lo demás es marcado.

## 5. Decisiones

| Id | Decisión | Alternativa descartada y por qué |
| --- | --- | --- |
| D-P1 | `<main>` sin contenedor; cada página se centra con `CLASE_PAGINA` y el panorama con su hero a todo el ancho. | Márgenes negativos en el hero dentro del `max-w`: deja un hueco blanco a los lados en escritorio y complica el `scrollWidth`. |
| D-P2 | El `h1` es el título del back dentro de la línea superior del hero (S-1). | Cifra grande como `h1`: rompe RF-2 de la 003, RF-29 de la 004 y una decena de pruebas que leen el `h1`. |
| D-P3 | Selector como `<button aria-pressed>` dentro de `role="group"`, una sola copia en el DOM para todos los anchos. | Casillas ocultas con píldoras dibujadas encima: dos fuentes de verdad visual y más CSS. Barra lateral más panel inferior: es justo lo que se elimina. |
| D-P4 | `usePathname` solo dentro de `EnlaceNav`, envuelto en `Suspense` con el mismo enlace sin `aria-current` como respaldo. Los docs de Next 16 (`use-pathname.md`, "cacheComponents") indican que suspende en rutas con parámetros fuera de `generateStaticParams`, como `/eps/no-existe`. | Sin `Suspense`: `next build` falla. Sin estado activo: se pierde lo que muestra la maqueta. |
| D-P5 | Menú bajo 640 px con un solo `<nav>` que cambia de clase; el botón "Menú" es `sm:hidden`. | Dos navegaciones (escritorio y celular): duplica "Mi reclamo" y rompe `getByRole` en las pruebas. `<dialog>` para el menú: excesivo para tres enlaces. |
| D-P6 | Eje de meses con consultas de contenedor de Tailwind 4 (`@container`, `@2xl:`). | Mantener `lg:`: a 1280 px la tarjeta de 5 columnas mide unos 450 px y las 12 etiquetas se encimarían. |
| D-P7 | Sin pista gris detrás de las barras (RNF-6). | Pista `#EEF1F5` de la maqueta: Sura `#1D9E75` sobre ella da 2,99:1. |
| D-P8 | La atenuación depende de `esComparacion(panorama)` y del campo `elegida`, calculada dentro de `BloquesPanorama`. | Pasar `modo` desde `PanelPanorama`: acopla la vista al hook sin necesidad, y la respuesta ya dice si es comparación. |
| D-P9 | Tokens en `@theme` (valores fijos) y la fuente en `@theme inline` (variable de `next/font`). | Todo en `@theme inline`: innecesario para colores fijos. Colores sueltos en cada componente: viola RNF-3. |
| D-P10 | El botón del chat se nombra por su texto visible (S-4). | Mantener `aria-label="Abrir el chat"` con otro texto visible: incumple WCAG 2.5.3 (la etiqueta visible debe estar en el nombre). |
| D-P11 | Ícono del sitio como `src/app/icon.svg` estático. | `icon.tsx` con `ImageResponse`: más código para un ícono fijo. Mantener `favicon.ico`: es el de Next por defecto. |

**Dependencias nuevas: ninguna.**

## 6. Pruebas (primero en rojo, luego en verde)

### 6.1 Puras (T1)

`panorama-vista.test.ts`:

| Caso | Entrada | Esperado |
| --- | --- | --- |
| flechas | `TENDENCIAS.sube.flecha`, `.baja.flecha`, `.estable.flecha` | `"▲"`, `"▼"`, `"●"` (el `lector` no cambia) |
| etiqueta encontrada | `etiquetaSemestre(panoramaCompleto.data.semestresDisponibles, "2025-S1")` | `"Primer semestre de 2025"` |
| etiqueta no encontrada | `etiquetaSemestre(panoramaCompleto.data.semestresDisponibles, "2024-S2")` | `"2024-S2"` |
| lista nula | `etiquetaSemestre(null, "2026-S1")` | `"2026-S1"` |
| nota con base | `notaRanking(panoramaCompleto)` | `"Toca una EPS para ver su ficha. Variación frente al semestre base: Primer semestre de 2025."` |
| nota sin base | `notaRanking({ ...panoramaCompleto, data: { ...panoramaCompleto.data, semestreBase: null } })` | `"Toca una EPS para ver su ficha. Sin dato para comparar."` |
| Medellín | `esComparacion(panoramaCompleto)` | `false` |
| comparación | `esComparacion(panoramaComparacion({ eps: ["savia"], titulo: "x" }))` | `true` |
| títulos | `TITULOS_BLOQUE` | `{ ranking: "¿Qué EPS recibe más reclamos?", tendencia: "Mes a mes", motivos: "¿Por qué reclama la gente?", riesgo: "¿Qué tan urgentes son?" }` |
| botón | `CLASE_BOTON_DESHABILITABLE` (las aserciones actuales siguen) | contiene `"disabled:cursor-not-allowed"` y `"min-h-11"` |

`eps-colores.test.ts`:

| Entrada | Esperado |
| --- | --- |
| `fondoSuave("savia")` | `"#7F77DD1F"` |
| `fondoSuave("otra")` | `"#3741511F"` |

### 6.2 Encabezado (T2), `src/components/MenuPrincipal.test.ts`

Arriba del archivo, con `let rutaFalsa: string | null = "/";` antes:
```ts
vi.mock("next/navigation", () => ({ usePathname: () => rutaFalsa }));
```
Se monta `createElement(Encabezado)`.

1. Con `rutaFalsa = "/"`:
   - `getByRole("link", { name: "Panorama" }).getAttribute("aria-current")` es `"page"`.
   - `getByRole("link", { name: "Sobre el proyecto" }).getAttribute("aria-current")` es `null`.
2. Con `rutaFalsa = "/sobre"`: lo contrario.
3. Con `rutaFalsa = "/eps/savia"`: ningún enlace con `aria-current` (`document.querySelectorAll("[aria-current]").length === 0`).
4. Botón "Menú":
   - Al inicio, `getByRole("button", { name: "Menú" }).getAttribute("aria-expanded")` es `"false"`, y su `aria-controls` es igual al `id` de `getByRole("navigation", { name: "Principal" })`.
   - Tras `fireEvent.click`, `aria-expanded` es `"true"` y `nav.className.startsWith("flex ")` es `true`.
   - Tras otro clic, `aria-expanded` es `"false"` y `nav.className.startsWith("hidden ")` es `true`.
5. La marca es `getByRole("link", { name: "Mi EPS en cifras" })`, con `href` `/`, y su `svg` tiene `aria-hidden="true"`.

`disparadores.test.ts` T-1: el arreglo esperado pasa a `["Mi EPS en cifras", "Menú", "Panorama", "Sobre el proyecto", "Mi reclamo"]` y el nombre del `it` a "T-1: el encabezado tiene Menú, Panorama, Sobre el proyecto y Mi reclamo". Lo demás no cambia.

### 6.3 Chat (T4)

- `Chat.test.ts` línea 11: `{ name: "Pregúntale a los datos" }`.
- `Chat.servidor.test.ts` S-1:
  - La línea `toContain('aria-label="Abrir el chat"')` pasa a `expect(html).not.toContain('aria-label="Abrir el chat"')`.
  - La línea `not.toContain("Pregúntale a los datos")` pasa a `expect(html.split("Pregúntale a los datos").length - 1).toBe(1)`: solo el botón, el diálogo sigue vacío.

### 6.4 Ranking (T5)

`ChipVariacion.test.ts`:

| Entrada | Esperado |
| --- | --- |
| `{ variacion: { porcentaje: 48.1, texto: "+48,1 %", tendencia: "sube" }, variante: "chip" }` | `textContent` es `"▲ sube +48,1 %"`; `className` contiene `"bg-[#FDECEA]"`; el `span` con `▲` tiene `aria-hidden="true"` |
| `{ tendencia: "baja", texto: "-28,9 %" }`, chip | contiene `"▼"`; clase `"bg-[#E6F4EE]"` |
| `{ tendencia: "estable", texto: "+4,8 %" }`, chip | contiene `"●"`; clase `"bg-[#EEF1F5]"` |
| `variacion: null`, chip | `textContent` es `"Sin dato"` |
| `variacion: null`, hero | `textContent` es `"Sin dato para comparar"` |
| `sube`, hero | clase `"text-[#FFB4A8]"` |

`GraficoRanking.test.ts`:
- Todas las llamadas pasan `comparando: false` en lugar de `semestreBase`.
- "enlaza a la ficha": `a[href="/eps/savia"]` tiene `aria-label` `"3. Savia Salud, ver ficha"` y `textContent` `"Savia Salud"`.
- "no enlaza fuera del catálogo": sin `a`; `textContent` contiene `"Otra"`.
- "orden": `items[i].startsWith(n)` con `["1Coosalud", "2Nueva EPS", "3Savia Salud", "4Sanitas", "5Salud Total", "6Sura"]`.
- Nuevo, "atenúa las no elegidas en comparación (RF-27)": con `panoramaCompleto.data.ranking.map((r) => ({ ...r, elegida: r.epsId === "savia" }))` y `comparando: true`, `container.querySelectorAll(".opacity-30").length` es `4` (Sura no tiene barra). Con `comparando: false`, es `0`.
- Nuevo, "chip de variación por fila (RF-25)": con `panoramaCompleto.data.ranking`, el `li` de Nueva EPS contiene `"▼"` y `"-28,9 %"`, y el de Salud Total contiene `"Sin dato"`.
- Las pruebas de RNF-1 (centinelas) y de barras (`[style]` con largo 2, anchos `["100%", "42.91%"]`) siguen igual.

`valores-nulos.test.ts`:
- "un puesto sin posición": `enlace?.textContent` es `"EPS Sura"`; su `aria-label` sigue siendo `"EPS Sura, ver ficha"`.
- Las llamadas a `GraficoRanking` pasan `comparando: false`.

### 6.5 Componentes nuevos (T6)

`PildorasEps.test.ts` (sin `PanelPanorama`):
1. Con `seleccion: []` y `habilitado: false`:
   - `getByRole("group", { name: "Comparar EPS" })` existe.
   - Sus botones (`within(grupo).getAllByRole("button")`), por `textContent`, son `["Coosalud", "Nueva EPS", "Savia Salud", "Sanitas", "Salud Total", "EPS Sura"]`, todos `disabled` y con `aria-pressed="false"`.
   - Con `ayuda: "X"`, el `p` "X" existe y el grupo tiene `aria-describedby` igual a su `id`.
2. Con `seleccion: ["savia"]` y `habilitado: true`:
   - El botón "Savia Salud" tiene `aria-pressed="true"`, `style.borderColor` `"rgb(127, 119, 221)"` y `className` que contiene `"border-2"`.
   - "Sura" (EPS Sura) tiene `aria-pressed="false"` y no tiene `style`.
3. Al hacer clic en "Sanitas" con `habilitado: true`, `onAlternar` se llama una vez con `"sanitas"`.
4. Los puntos de color (`span[style*='background-color']` dentro de botones no elegidos) tienen `aria-hidden="true"`.
5. Con `ayuda: null`, el grupo no tiene `aria-describedby`.

`HeroPanorama.test.ts`:
1. Medellín, con `{ titulo: "Todo Medellín", etiquetaSemestre: "Primer semestre de 2026", panorama: panoramaCompleto, cargando: false }`:
   - El `h1` tiene `textContent` `"Todo Medellín"`.
   - El texto contiene `"Primer semestre de 2026"`, `"319,4"`, `"reclamos por cada 10.000 afiliados"`, `"Prueba: resumen del panorama de 2026-S1."`, `"Variación anual"`, `"▲"`, `"+8,4 %"`, `"92.396"` y `"2.892.394"`.
   - No hay `ul[aria-label="EPS en la comparación"]`.
2. Cifra nula: con el indicador `{ ...panoramaCompleto.data.indicadores[0], valor: null, reclamos: null, variacion: null }`, el texto contiene `"menos de 5 reclamos"` dos veces y `"Sin dato para comparar"`, y no contiene `"319,4"`. Reemplaza los casos de `TarjetaIndicador` de `valores-nulos`.
3. Comparación: con `indicadores` igual a `[medellín, { serieId: "savia", etiqueta: "Savia Salud", valor: 440.9, texto: "440,9", reclamos: 1, reclamosTexto: "1", afiliados: 1, afiliadosTexto: "1", variacion: { porcentaje: 48.1, texto: "+48,1 %", tendencia: "sube" } }]`:
   - Existe `ul[aria-label="EPS en la comparación"]` con un solo `li`, que contiene `"Savia Salud"`, `"440,9"` y `"+48,1 %"`.
   - Sobre la cifra aparece `"Medellín"`.
4. Sin indicadores: con `indicadores: []`, el texto contiene `"No hay datos para este semestre."` y no hay `dl`.
5. Cargando: con `{ titulo: null, etiquetaSemestre: null, panorama: null, cargando: true }`, no hay `h1`, existe `[aria-busy="true"]` y el texto no contiene dígitos (`/\d/` no coincide).

### 6.6 Integración (T7)

`PanelPanorama.comparacion.test.ts`:
- Se quitan las funciones `zona`, `estaMarcada` y `dialogo`, la variable `media`/`oyenteMedia`, el `stubGlobal("matchMedia", …)` y las líneas de `HTMLDialogElement.prototype`.
- Se agregan:
  ```ts
  function grupoEps(): HTMLElement { return screen.getByRole("group", { name: "Comparar EPS" }); }
  function pildora(nombre: string): HTMLButtonElement {
    const b = within(grupoEps()).getByRole("button", { name: nombre });
    if (!(b instanceof HTMLButtonElement)) throw new Error("no es botón");
    return b;
  }
  ```
- Pruebas que quedan, todas con píldoras:

| Prueba | Pasos | Esperado |
| --- | --- | --- |
| a. Sin back (RF-17, RF-20) | Sin URL base | Seis píldoras en el orden del catálogo, todas `disabled` y con `aria-pressed="false"`; `getAllByText(TEXTO_AYUDA_SIN_SELECCION)` tiene largo 1; `queryByText(TEXTO_AYUDA_CON_SELECCION)` es `null` |
| b. `/?eps=savia` sin back | — | `pildora("Savia Salud")` con `aria-pressed="true"` y `disabled`; el texto CON aparece una vez y el SIN no aparece; el `h1` es "Todo Medellín" |
| c. Pulsar "Savia Salud" | Copia real | `location.search` es `"?eps=savia"`; existe `[aria-busy="true"]`; el `h1` es "Comparación de EPS"; la región de estado dice "Cargando comparación". Tras resolver: `h1` "Comparación de 1 EPS", "Comparación lista", el resumen de prueba visible y la píldora con `aria-pressed="true"` |
| d. Error y reintento | — | Mismo esperado que hoy, con `pildora("Savia Salud").disabled === false` |
| e. Quitar la última (RF-18) | `/?eps=sura`; resolver; clic en `pildora("EPS Sura")` | `location.search` es `""`; el `h1` es "Todo Medellín"; `comparaciones` tiene largo 1 |
| f. Seis EPS | `/?eps=coosalud,nueva-eps,savia,sanitas,salud-total,sura` | Seis píldoras con `aria-pressed="true"`; `comparaciones[0].url` contiene `"eps=coosalud,nueva-eps,savia,sanitas,salud-total,sura"` |
| g. Sin barra ni panel (RF-21) | `/?eps=savia`, sin back | `container.querySelector("dialog")` es `null`; no hay `[data-zona="barra-lateral"]` ni `[aria-label^="Quitar "]` |
| h. Grupo (RF-17) | — | `grupoEps().getAttribute("role")` es `"group"`; los `span[style*='background-color']` dentro del grupo (sin selección) tienen `aria-hidden="true"` |

Se borran las pruebas de etiquetas con X y de panel inferior (foco de RF-36, RF-22 a RF-26 de la 004): sus comportamientos ya no existen (RF-21), y g las reemplaza.

`PanelPanorama.navegacion.test.ts`:
- `hayQuitar()` pasa a `hayElegida(): boolean { return document.querySelector('[aria-pressed="true"]') !== null; }`, y se reemplazan sus llamadas.
- `casillaSavia(contenedor)` pasa a `pildoraSavia(contenedor): HTMLButtonElement`, con `within(contenedor).getByRole("button", { name: "Savia Salud" })` y el mismo `instanceof`.
- `expect(casillaSavia(container).checked).toBe(false)` pasa a `expect(pildoraSavia(container).getAttribute("aria-pressed")).toBe("false")`.
- `stubGlobal("matchMedia", …)` se puede dejar.

`PanelPanorama.servidor.test.ts`, segundo caso, que pasa a llamarse "pinta las píldoras sin presionar y deshabilitadas (RF-17, RF-22)":
- `html.split('aria-pressed="false"').length - 1` es `6`.
- No contiene `aria-pressed="true"` ni `type="checkbox"`.
- Hay al menos 6 `disabled=""`.
- Contiene el texto SIN.
- No contiene `"Quitar "`.

El primer caso no cambia.

`PanelPanorama.test.ts`:
- Línea 94: `toHaveLength(5)` pasa a `toHaveLength(4)`.
- Línea 102: `screen.getByText("6. EPS Sura")` pasa a `screen.getByRole("link", { name: "6. EPS Sura, ver ficha" })`.
- Línea 126: `screen.getByText("6. Sura").closest("li")` pasa a `screen.getByRole("link", { name: "6. Sura, ver ficha" }).closest("li")`.
- Se agrega al caso de la línea 107: los `h2` (`getAllByRole("heading", { level: 2 }).map((h) => h.textContent)`) son `["¿Qué EPS recibe más reclamos?", "Mes a mes", "¿Por qué reclama la gente?", "¿Qué tan urgentes son?"]`.

`valores-nulos.test.ts`: se borran los dos casos de `TarjetaIndicador` (los cubre 6.5 #2) y su importación.

### 6.7 Chrome DevTools (T10)

Ver la tarea T10: capturas, consola, `scrollWidth`, Red, foco con teclado, back apagado y modo oscuro.

## 7. Riesgos

- **`next/font/google` necesita red al construir:** sin red, `pnpm build` falla con un error de descarga de la fuente. Se nota en T1. Si pasa, `BLOQUEADO:` con la salida, sin cambiar a otra fuente.
- **`usePathname` en el prerender:** si `pnpm build` falla con "encountered URL data in a Client Component outside of Suspense", el `Suspense` de 3.7 no envuelve bien a `EnlaceNav`; se revisa contra 3.7 y, si sigue, `BLOQUEADO:`.
- **Clases arbitrarias (`bg-[#FDECEA]`, `@2xl:`, `min-h-13`, `px-4.5`) que no se generan:** se nota en T10 (chips sin fondo, eje encimado o botones más bajos). Todas están escritas literales en archivos de `src/`, que Tailwind 4 analiza.
- **Pruebas frágiles por el texto de filas (`"1Coosalud"`):** dependen de que la posición sea el primer hijo del `li`. Si se reordena el marcado, fallan a propósito.
- **`next dev` reescribe `AGENTS.md`:** T10 corre el servidor desde una copia en el scratchpad, como dice MEMORY.
- **`resize_page` no baja de 500 px:** los 375 px de la constitución se cubren con 500 px. Se anota en el informe de T10.
