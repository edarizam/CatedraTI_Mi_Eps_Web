# Plan 006 — Chat "Pregúntale a los datos"

Spec: `specs/006-chat/spec.md` (borrador). Raíz del repositorio: `/Users/softwaresolenium/CoursesExercises/CatedraTI_Mi_Eps_Web` (abajo, `<raiz>`). Los comandos se corren desde `<raiz>`.

**Forma de ejecución acordada:** no hay `tasks.md`. El implementador ejecuta todo el plan en una sola llamada, en el orden de la sección 8: primero las pruebas (en rojo) y después el código (en verde). No hace commits. Si algo no se puede cumplir tal como está escrito, responde `BLOQUEADO:` con la salida exacta y no inventa otra solución (sección 7).

**Decisiones D-1 a D-5 de la spec** (resueltas por Camila el 4 de diciembre de 2026). El plan las aplica en:

| Decisión | Dónde |
| --- | --- |
| D-1 | 4.1 `mensajesParaEnviar` y 6.2 A-7 |
| D-2 | 4.2 `abrirChatConPregunta`, 3.3 `PREGUNTA_AVISO`, 6.2 A-16 y 6.6 T-2 a T-4 |
| D-3 | 4.1 `epsDelContexto`, 6.1 V-11 y 6.2 A-6 |
| D-4 | 3.3 `ETIQUETAS_HERRAMIENTA`, 4.1 `textoFuentes` y 6.1 V-9 |
| D-5 | 3.3 `TEXTOS_ERROR_CHAT` y 4.1 `clasificarError`, sin bloqueo ni temporizador |

## 1. Resumen

La conversación vive en un almacén de módulo (`src/lib/chat-almacen.ts`), fuera de React, leído con `useSyncExternalStore`, igual que `estado-back.ts`. Así sobrevive a cerrar la ventana y a navegar, y "Mi reclamo" (encabezado) y "Te orientamos" (aviso) pueden abrir el chat sin un Provider. Toda la lógica pura (límites, contexto de EPS, ruta de la acción, fuentes, errores, textos fijos) está en `src/lib/chat-vista.ts`. El envío usa `enviarChat` de la 002 sin cambiarla.
El marco común agrega `<Chat />` (único `"use client"` nuevo del layout): un botón flotante fijo y un `<dialog>` modal nativo, a pantalla completa por debajo de `sm` (640 px) y como panel de 384 px desde ahí. El contenido del diálogo solo se dibuja abierto, así que el HTML del servidor es un botón y un `<dialog>` vacío.
Solo se amplían `url-navegador.ts` (lectura de la ruta actual), `tipos-api.ts` (tres alias), `Encabezado`, `AvisoDiscreto`, `layout.tsx` y `globals.css`. Sin dependencias nuevas.

## 2. Archivos

| Archivo | Acción | Única responsabilidad | RF / RNF |
| --- | --- | --- | --- |
| `src/lib/tipos-api.ts` | modifica | Agregar alias `MensajeChat`, `FuenteChat` y `AccionChat` (3.1) | RNF-6 |
| `src/lib/url-navegador.ts` | modifica | Agregar `obtenerUbicacionActual()` (3.2) | RF-19, RNF-2 |
| `src/lib/url-navegador.test.ts` | modifica | Un caso nuevo (6.3) | RF-19 |
| `src/lib/chat-vista.ts` | crea | Tipos de vista, textos fijos, etiquetas y funciones puras (3.3, 4.1) | RF-3, RF-11 a RF-14, RF-17 a RF-19, RF-23 a RF-27, RF-30 a RF-36, RF-39 |
| `src/lib/chat-vista.test.ts` | crea | Pruebas puras (6.1) | ídem |
| `src/lib/chat-almacen.ts` | crea | Conversación en memoria, apertura, borrador, envío único, reintento (3.4, 4.2) | RF-4, RF-5, RF-10, RF-13, RF-15, RF-17, RF-19 a RF-23, RF-31 a RF-38, RF-43, RF-44 |
| `src/lib/chat-almacen.test.ts` | crea | Pruebas del almacén (6.2) | ídem |
| `src/hooks/useChat.ts` | crea | Une almacén, estado del back y página montada; deriva `habilitado`, `puedeEnviar` y `sugerencias` (3.5) | RF-16, RF-30, RF-39 a RF-42 |
| `src/components/chat/Chat.tsx` | crea (`"use client"`) | Monta `BotonChat` y `VentanaChat` | RF-1, RF-4 |
| `src/components/chat/BotonChat.tsx` | crea | Botón flotante | RF-1, RF-4, RF-41, RF-46, RF-47 |
| `src/components/chat/VentanaChat.tsx` | crea | `<dialog>`: apertura, foco, cierre, bloqueo de desplazamiento, cuerpo (4.3) | RF-4, RF-6 a RF-12, RF-39, RF-40, RF-42, RF-48, RF-49 |
| `src/components/chat/ListaMensajes.tsx` | crea | Registro "Conversación" con mensajes, "Buscando la respuesta…" y error | RF-21, RF-23, RF-45 |
| `src/components/chat/MensajeAsistente.tsx` | crea | Texto, fuentes, respaldo y acción de un mensaje | RF-23 a RF-29 |
| `src/components/chat/PreguntasSugeridas.tsx` | crea | Botones de preguntas sugeridas | RF-12, RF-13, RF-16, RF-30 |
| `src/components/chat/FormularioChat.tsx` | crea | Aviso de Gemini, caja, ayuda y "Enviar" | RF-11, RF-14 a RF-16 |
| `src/components/chat/AvisoErrorChat.tsx` | crea | Mensaje de error con "Reintentar" | RF-31 a RF-37 |
| `src/components/chat/BotonMiReclamo.tsx` | crea (`"use client"`) | Botón "Mi reclamo" | RF-2, RF-5 |
| `src/components/chat/Chat.test.ts` | crea | Pruebas de la vista (6.4) | RF-1, RF-4 a RF-16, RF-21, RF-23 a RF-42, RF-45 |
| `src/components/chat/Chat.servidor.test.ts` | crea | HTML del servidor (6.5) | RF-1, RF-2, RF-3, RNF-5 |
| `src/components/chat/disparadores.test.ts` | crea | "Mi reclamo" y "Te orientamos" (6.6) | RF-2, RF-3, RF-5, RF-8 |
| `src/components/Encabezado.tsx` | modifica | Agregar `<BotonMiReclamo />` en el `nav` (3.7) | RF-2 |
| `src/components/AvisoDiscreto.tsx` | modifica | Texto partido con botón "Te orientamos" (3.7) | RF-3, RF-5 |
| `src/app/layout.tsx` | modifica | Agregar `<Chat />` después de `<EspacioBotonChat />` (3.7) | RF-1 |
| `src/app/globals.css` | modifica | Foco visible en `textarea` y color de foco del botón flotante (3.7) | RF-46 |

No se tocan (RNF-2): `api-client.ts`, `cache-medellin.ts`, `estado-back.ts`, `useEstadoBack.ts`, `useCopiaLeida.ts`, `catalogo-eps.ts`, `seleccion-url.ts`, `panorama-vista.ts`, `respaldo/`, `api-types.ts`, `EspacioBotonChat.tsx`, `contrato/`, `package.json` ni `pnpm-lock.yaml`, ni ningún archivo de las páginas `/`, `/eps/[epsId]` o `/sobre`.

### 2.1 Cobertura de los RF

| RF | Dónde se implementa | Dónde se prueba |
| --- | --- | --- |
| RF-1 | `BotonChat`, `layout.tsx` | 6.4 C-1; 6.5; 8.5.b |
| RF-2, RF-3 | `BotonMiReclamo`, `Encabezado`, `AvisoDiscreto` | 6.5; 6.6 T-1, T-4 |
| RF-4, RF-6 a RF-8 | 4.3 | 6.4 C-2 a C-4; 6.6 T-3; 8.5.e |
| RF-5 | 4.2 `abrirChatConPregunta` | 6.2 A-16; 6.4 C-5; 6.6 T-2 a T-4 |
| RF-9 | clases de 3.6 | 8.5.b, 8.5.g |
| RF-10, RF-22 | 4.2 (almacén de módulo, sin cancelar al cerrar) | 6.2 A-2, A-17; 6.4 C-9 |
| RF-11, RF-12, RF-14 | `FormularioChat`, `VentanaChat`, 3.3 | 6.4 C-2 |
| RF-13, RF-30 | 4.1 `sugerenciasVigentes`, `PreguntasSugeridas` | 6.1 V-13; 6.4 C-7, C-8 |
| RF-15, RF-16 | 4.2 `enviarBorrador`, 3.5 `puedeEnviar`, `FormularioChat` | 6.2 A-9, A-10; 6.4 C-6, C-10 |
| RF-17, RF-18 | 4.1 `mensajesParaEnviar` | 6.1 V-1 a V-3; 6.2 A-7 |
| RF-19 | 4.1 `epsDelContexto`, 3.2 | 6.1 V-11; 6.2 A-6; 6.3 |
| RF-20, RF-21 | 4.2, `ListaMensajes` | 6.2 A-8; 6.4 C-6 |
| RF-23 a RF-29 | 4.1 `aMensajeAsistente`, `rutaAccion`, `textoFuentes`; `MensajeAsistente` | 6.1 V-4 a V-9, V-12; 6.2 A-5; 6.4 C-7, C-9, C-12, C-13 |
| RF-31 a RF-38 | 4.1 `clasificarError`, 4.2 `pedir`/`reintentarEnvio`, `AvisoErrorChat` | 6.1 V-10; 6.2 A-11 a A-15; 6.4 C-11 |
| RF-39 a RF-42 | 3.5, 4.3 (aviso de conexión) | 6.2 A-3; 6.4 C-2, C-5 |
| RF-43, RF-44 | 4.2 (nada de almacenamiento ni consola) | 6.2 A-18; 8.5.a, 8.5.h |
| RF-45 | `ListaMensajes` | 6.4 C-6, C-7; 8.5.e |
| RF-46 a RF-49 | clases de 3.6 y 3.7 | 8.5.e a 8.5.g |

## 3. Interfaces

Tipos de respuesta desde `@/lib/tipos-api`. `ReactElement` y `RefObject` como tipos de `"react"`. Todas las exportaciones con nombre. Sin `any`, sin `as` y sin `@ts-ignore` en producción (RNF-6). En producción no se usan `.filter(`, `.reduce(`, `.slice(`, `.sort(`, `Number(`, `parseInt`, `Math.` ni `console.` (RNF-1, RNF-2). Se recorre con `for…of` o con `for` con índice, y se recorta con `substring`. Ningún archivo de `src/lib/` usa React.

### 3.1 `src/lib/tipos-api.ts` (se agregan tres líneas después de `ChatResponse`)

```ts
export type MensajeChat = Esquemas["MensajeChat"];
export type FuenteChat = Esquemas["FuenteChat"];
export type AccionChat = Esquemas["AccionChat"];
```

### 3.2 `src/lib/url-navegador.ts` (se agrega al final; lo demás no cambia)

```ts
export interface UbicacionActual {
  readonly ruta: string;
  readonly busqueda: string;
}

// Ruta y búsqueda reales en este instante, en cualquier ruta (spec 006, RF-19). Solo se llama desde manejadores.
export function obtenerUbicacionActual(): UbicacionActual {
  return { ruta: window.location.pathname, busqueda: window.location.search };
}
```

### 3.3 `src/lib/chat-vista.ts`

```ts
import type { ErrorApi } from "@/lib/api-client";
import { esObjeto } from "@/lib/cache-medellin";
import { esIdEps, type IdEps } from "@/lib/catalogo-eps";
import { listaSegura } from "@/lib/panorama-vista";
import { escribirBusqueda, leerSeleccion } from "@/lib/seleccion-url";
import type { ChatResponse, MensajeChat } from "@/lib/tipos-api";

export const LIMITE_MENSAJES = 12;
export const LIMITE_CARACTERES = 1000;
export const ID_BOTON_CHAT = "boton-chat";

export const TITULO_CHAT = "Pregúntale a los datos";
export const ETIQUETA_BOTON_CHAT = "Abrir el chat";
export const ETIQUETA_CERRAR_CHAT = "Cerrar el chat";
export const TEXTO_MI_RECLAMO = "Mi reclamo";
export const TEXTO_AVISO_INICIO = "¿Tienes un problema con tu EPS?";
export const TEXTO_BOTON_AVISO = "Te orientamos";
export const PREGUNTA_MI_RECLAMO = "¿Cómo reclamo a mi EPS?";
export const PREGUNTA_AVISO = "¿Cómo reclamo a mi EPS?";
export const TEXTO_AVISO_GEMINI = "Tu texto se envía a Google Gemini; no escribas datos personales.";
export const TEXTO_BIENVENIDA = "Respondo preguntas sobre los reclamos a las EPS en Medellín y te oriento para reclamar. Prueba con una de estas:";
export const PREGUNTAS_SUGERIDAS: readonly string[] = [
  "¿Qué EPS tiene más reclamos en Medellín?",
  "¿Qué EPS tiene más reclamos por medicamentos?",
  "¿Qué hago si me niegan un medicamento?",
];
export const ETIQUETA_CAJA = "Escribe tu pregunta";
export const TEXTO_AYUDA_LIMITE = "Máximo 1.000 caracteres.";
export const TEXTO_ENVIAR = "Enviar";
export const TEXTO_ESPERA_CHAT = "Podrás preguntar cuando conectemos con los datos.";
export const TEXTO_PENSANDO = "Buscando la respuesta…";
export const TEXTO_RESPALDO = "Respuesta automática de respaldo, sin IA.";
export const TEXTO_REINTENTAR = "Reintentar";
export const NOMBRE_REGISTRO = "Conversación";
export const NOMBRE_SUGERENCIAS = "Preguntas sugeridas";
export const PREFIJO_PERSONA = "Tú:";
export const PREFIJO_ASISTENTE = "Respuesta:";

export type TipoErrorChat = "limite" | "tiempo" | "red" | "general";
export const TEXTOS_ERROR_CHAT: Readonly<Record<TipoErrorChat, string>> = {
  limite: "Has hecho muchas preguntas seguidas. Espera un minuto y vuelve a intentarlo.",
  tiempo: "La respuesta tardó demasiado. Vuelve a intentarlo.",
  red: "No pudimos comunicarnos con el servidor. Revisa tu conexión y vuelve a intentarlo.",
  general: "No pudimos responder tu pregunta. Vuelve a intentarlo.",
};

export const ETIQUETAS_HERRAMIENTA: Readonly<Record<string, string>> = {
  panorama_medellin: "Panorama de Medellín",
  comparar_eps: "Comparación de EPS",
  ficha_eps: "Ficha de la EPS",
  ranking: "Ranking de EPS",
  motivos: "Motivos de reclamo",
  guia_reclamo: "Guía de reclamo",
};

export interface AccionVista { readonly ruta: string; readonly texto: string; }
export interface MensajeUsuarioVista { readonly id: number; readonly rol: "usuario"; readonly texto: string; }
export interface MensajeAsistenteVista {
  readonly id: number;
  readonly rol: "asistente";
  readonly texto: string;
  readonly fuentes: string | null;
  readonly sugerencias: readonly string[];
  readonly accion: AccionVista | null;
  readonly respaldo: boolean;
}
export type MensajeVista = MensajeUsuarioVista | MensajeAsistenteVista;

export interface InstantaneaChat {
  readonly abierta: boolean;
  readonly mensajes: readonly MensajeVista[];
  readonly enCurso: boolean;
  readonly error: TipoErrorChat | null;
  readonly borrador: string;
}

export function mensajesParaEnviar(historial: readonly MensajeChat[]): MensajeChat[];
export function epsDelContexto(ruta: string, busqueda: string): readonly IdEps[];
export function rutaAccion(accion: unknown): string | null;
export function textoFuentes(fuentes: readonly unknown[]): string | null;
export function clasificarError(error: ErrorApi): TipoErrorChat | null;
export function esRespuestaChatValida(valor: unknown): valor is ChatResponse;
export function aMensajeAsistente(respuesta: ChatResponse, id: number): MensajeAsistenteVista;
export function sugerenciasVigentes(estado: Pick<InstantaneaChat, "mensajes" | "enCurso" | "error">): readonly string[];
```

Constante interna: `const SIN_SUGERENCIAS: readonly string[] = [];`.

### 3.4 `src/lib/chat-almacen.ts`

```ts
import { enviarChat } from "@/lib/api-client";
import { aMensajeAsistente, clasificarError, epsDelContexto, esRespuestaChatValida, type InstantaneaChat, mensajesParaEnviar } from "@/lib/chat-vista";
import { obtenerInstantanea } from "@/lib/estado-back";
import type { ChatRequest, MensajeChat } from "@/lib/tipos-api";
import { obtenerUbicacionActual } from "@/lib/url-navegador";

export function suscribirChat(oyente: () => void): () => void;
export function obtenerInstantaneaChat(): InstantaneaChat;
export function obtenerInstantaneaChatServidor(): InstantaneaChat;   // siempre la misma referencia INICIAL
export function chatHabilitado(): boolean;                           // obtenerInstantanea().estado === "listo"
export function abrirChat(): void;
export function abrirChatConPregunta(pregunta: string): void;
export function cerrarChat(): void;
export function escribirBorrador(texto: string): void;
export function enviarBorrador(): void;
export function enviarPregunta(texto: string): void;
export function reintentarEnvio(): void;
export function reiniciarChatParaPruebas(): void;
```

Estado de módulo:

```ts
const INICIAL: InstantaneaChat = Object.freeze({ abierta: false, mensajes: [], enCurso: false, error: null, borrador: "" });
let instantanea: InstantaneaChat = INICIAL;
const oyentes = new Set<() => void>();
let siguienteId = 1;
let controladorActual: AbortController | null = null;
```

Los algoritmos están en 4.2.

### 3.5 `src/hooks/useChat.ts`

```ts
import { useSyncExternalStore } from "react";
import { useCopiaLeida } from "@/hooks/useCopiaLeida";
import { useEstadoBack } from "@/hooks/useEstadoBack";
import { tieneUrlBase } from "@/lib/api-client";
import { cerrarChat, enviarBorrador, enviarPregunta, escribirBorrador, obtenerInstantaneaChat, obtenerInstantaneaChatServidor, reintentarEnvio, suscribirChat } from "@/lib/chat-almacen";
import { type MensajeVista, sugerenciasVigentes, type TipoErrorChat } from "@/lib/chat-vista";
import type { EstadoBack } from "@/lib/estado-back";

export interface VistaChat {
  readonly abierta: boolean;
  readonly mensajes: readonly MensajeVista[];
  readonly enCurso: boolean;
  readonly error: TipoErrorChat | null;
  readonly borrador: string;
  readonly montado: boolean;
  readonly estado: EstadoBack;
  readonly contador: number;
  readonly habilitado: boolean;
  readonly puedeEnviar: boolean;
  readonly sugerencias: readonly string[];
  readonly puedeReintentarConexion: boolean;
  readonly reintentarConexion: () => void;
  readonly cerrar: () => void;
  readonly escribir: (texto: string) => void;
  readonly enviar: () => void;
  readonly preguntar: (texto: string) => void;
  readonly reintentar: () => void;
}
export function useChat(): VistaChat;
```

Cuerpo, en este orden:

```
{ estado, contador, reintentar } = useEstadoBack()                      (primero, como en la 003 a la 005)
montado = useCopiaLeida()
chat = useSyncExternalStore(suscribirChat, obtenerInstantaneaChat, obtenerInstantaneaChatServidor)
habilitado = montado && estado === "listo"                              (definición "Chat habilitado")
devolver {
  abierta: chat.abierta, mensajes: chat.mensajes, enCurso: chat.enCurso, error: chat.error, borrador: chat.borrador,
  montado, estado, contador, habilitado,
  puedeEnviar: habilitado && !chat.enCurso && chat.borrador.trim() !== "",              (RF-16)
  sugerencias: sugerenciasVigentes(chat),                                               (RF-12, RF-30)
  puedeReintentarConexion: tieneUrlBase(), reintentarConexion: reintentar,              (RF-40)
  cerrar: cerrarChat, escribir: escribirBorrador, enviar: enviarBorrador, preguntar: enviarPregunta, reintentar: reintentarEnvio,
}
```

### 3.6 Componentes (`src/components/chat/`)

Solo `Chat.tsx` y `BotonMiReclamo.tsx` llevan `"use client"` en la primera línea. Los demás se vuelven cliente al importarse desde `Chat`. Las clases van literales y completas. Los textos van en `text-gray-900` o `text-gray-700` sobre `bg-white`, `bg-gray-50` o `bg-gray-100`, y no se usan colores de EPS (RF-47). Los textos salen de las constantes de 3.3. `CLASE_BOTON` y `CLASE_BOTON_DESHABILITABLE` se importan de `@/lib/panorama-vista`.

| Componente | Firma | Marcado y clases exactas |
| --- | --- | --- |
| `Chat` | `(): ReactElement` | `<><BotonChat /><VentanaChat /></>` |
| `BotonChat` | `(): ReactElement` | `<button id={ID_BOTON_CHAT} type="button" aria-label={ETIQUETA_BOTON_CHAT} aria-haspopup="dialog" onClick={() => abrirChat()} className="fixed right-4 bottom-4 z-40 inline-flex size-14 items-center justify-center rounded-full bg-gray-900 text-white shadow-lg hover:bg-gray-700">` con `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="size-7"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" /></svg>`. `abrirChat` viene de `@/lib/chat-almacen`. |
| `VentanaChat` | `(): ReactElement` | Ver 4.3. |
| `ListaMensajes` | `({ mensajes, enCurso, error, onReintentar, onAccion }: { mensajes: readonly MensajeVista[]; enCurso: boolean; error: TipoErrorChat \| null; onReintentar: () => void; onAccion: () => void }): ReactElement` | `<div role="log" aria-label={NOMBRE_REGISTRO} className="flex flex-col gap-3">`. Por cada `m` de `mensajes` (con `.map`), si `m.rol === "usuario"`: `<p key={m.id} className="max-w-[85%] self-end whitespace-pre-line rounded-lg bg-gray-100 px-3 py-2 text-base text-gray-900 [overflow-wrap:anywhere]"><span className="sr-only">{PREFIJO_PERSONA} </span>{m.texto}</p>`. Si no: `<MensajeAsistente key={m.id} mensaje={m} onAccion={onAccion} />`. Después, si `enCurso`: `<p className="self-start text-base text-gray-700">{TEXTO_PENSANDO}</p>`. Si `error !== null`: `<AvisoErrorChat tipo={error} onReintentar={onReintentar} />`. |
| `MensajeAsistente` | `({ mensaje, onAccion }: { mensaje: MensajeAsistenteVista; onAccion: () => void }): ReactElement` | `<div className="flex max-w-[85%] flex-col gap-2 self-start rounded-lg border border-gray-200 bg-white px-3 py-2">` con: `<p className="whitespace-pre-line text-base text-gray-900 [overflow-wrap:anywhere]"><span className="sr-only">{PREFIJO_ASISTENTE} </span>{mensaje.texto}</p>`; si `mensaje.fuentes !== null`, `<p className="text-base text-gray-700 [overflow-wrap:anywhere]">{mensaje.fuentes}</p>`; si `mensaje.respaldo`, `<p className="text-base text-gray-700">{TEXTO_RESPALDO}</p>`; si `mensaje.accion !== null`, `<div><Link href={mensaje.accion.ruta} onClick={onAccion} className={CLASE_BOTON}>{mensaje.accion.texto}</Link></div>`. `Link` viene de `next/link`. |
| `PreguntasSugeridas` | `({ preguntas, habilitadas, onPreguntar }: { preguntas: readonly string[]; habilitadas: boolean; onPreguntar: (texto: string) => void }): ReactElement \| null` | Si `preguntas.length === 0`, devuelve `null`. Si no: `<ul aria-label={NOMBRE_SUGERENCIAS} className="flex flex-col items-start gap-2">`, y por cada `p` en la posición `i`, `<li key={\`${i}-${p}\`}><button type="button" disabled={!habilitadas} onClick={() => onPreguntar(p)} className="inline-flex min-h-11 items-center rounded-full border border-gray-400 bg-white px-4 py-2 text-left text-base text-gray-900 hover:bg-gray-100 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-700">{p}</button></li>`. |
| `FormularioChat` | `({ borrador, habilitado, puedeEnviar, idAviso, refCaja, onCambiar, onEnviar }: { borrador: string; habilitado: boolean; puedeEnviar: boolean; idAviso: string; refCaja: RefObject<HTMLTextAreaElement \| null>; onCambiar: (texto: string) => void; onEnviar: () => void }): ReactElement` | `const idCaja = useId(); const idAyuda = useId();`. `<form onSubmit={(e) => { e.preventDefault(); onEnviar(); }} className="flex flex-col gap-2 border-t border-gray-200 bg-white px-4 py-3">` con: `<p id={idAviso} className="text-base text-gray-700">{TEXTO_AVISO_GEMINI}</p>`; `<label htmlFor={idCaja} className="sr-only">{ETIQUETA_CAJA}</label>`; `<div className="flex items-end gap-2">` con `<textarea id={idCaja} ref={refCaja} value={borrador} onChange={(e) => onCambiar(e.target.value)} onKeyDown={alPulsar} maxLength={LIMITE_CARACTERES} rows={2} disabled={!habilitado} aria-describedby={idAyuda} placeholder={ETIQUETA_CAJA} className="min-h-11 w-full min-w-0 flex-1 resize-none rounded-md border border-gray-400 bg-white px-3 py-2 text-base text-gray-900 placeholder:text-gray-600 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-700" />` y `<button type="submit" disabled={!puedeEnviar} className={CLASE_BOTON_DESHABILITABLE}>{TEXTO_ENVIAR}</button>`; y `<p id={idAyuda} className="text-base text-gray-700">{TEXTO_AYUDA_LIMITE}</p>`. `alPulsar = (e: KeyboardEvent<HTMLTextAreaElement>) => { if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); onEnviar(); } }`, con `KeyboardEvent` importado como tipo de `"react"`. |
| `AvisoErrorChat` | `({ tipo, onReintentar }: { tipo: TipoErrorChat; onReintentar: () => void }): ReactElement` | `<div className="flex flex-col items-start gap-2 self-stretch rounded-md border border-gray-300 bg-gray-50 p-3"><p className="text-base text-gray-900">{TEXTOS_ERROR_CHAT[tipo]}</p><button type="button" onClick={onReintentar} className={CLASE_BOTON}>{TEXTO_REINTENTAR}</button></div>` |
| `BotonMiReclamo` | `(): ReactElement` | `<button type="button" aria-haspopup="dialog" onClick={() => abrirChatConPregunta(PREGUNTA_MI_RECLAMO)} className="inline-flex min-h-11 items-center rounded-md border border-gray-400 bg-white px-3 text-base font-medium text-gray-900 hover:bg-gray-100">{TEXTO_MI_RECLAMO}</button>` |

### 3.7 Archivos del marco que cambian

- **`src/components/Encabezado.tsx`:** el `<nav aria-label="Principal">` pasa a `<nav aria-label="Principal" className="flex items-center gap-2">` y lleva el `Link` de "Sobre el proyecto" (sin cambios) seguido de `<BotonMiReclamo />`. Sigue siendo componente de servidor.
- **`src/components/AvisoDiscreto.tsx`:** solo cambia el `<p className="text-base">`, que pasa a contener `{TEXTO_AVISO_INICIO}{" "}` y `<button type="button" aria-haspopup="dialog" onClick={() => abrirChatConPregunta(PREGUNTA_AVISO)} className="inline-flex min-h-11 items-center font-medium underline underline-offset-2 hover:text-gray-700">{TEXTO_BOTON_AVISO}</button>`. El botón "Cerrar aviso" y su estado no cambian.
- **`src/app/layout.tsx`:** importar `{ Chat }` de `@/components/chat/Chat` y poner `<Chat />` justo después de `<EspacioBotonChat />`, dentro de `<body>`. Nada más cambia.
- **`src/app/globals.css`:**
  1. `:where(a, button, select, input):focus-visible` pasa a `:where(a, button, select, input, textarea):focus-visible`, con el mismo cuerpo.
  2. Se agrega al final, fuera de capas: `#boton-chat:focus-visible { outline-color: var(--color-gray-900); }`.

## 4. Algoritmos

### 4.1 `chat-vista.ts`

```
mensajesParaEnviar(historial):                                               (RF-17, RF-18; D-1)
  inicio = historial.length > LIMITE_MENSAJES ? historial.length - LIMITE_MENSAJES : 0
  resultado: MensajeChat[] = []
  for (let i = inicio; i < historial.length; i += 1):
    m = historial[i]
    texto = m.texto.length > LIMITE_CARACTERES ? m.texto.substring(0, LIMITE_CARACTERES) : m.texto
    resultado.push({ rol: m.rol, texto })
  devolver resultado

epsDelContexto(ruta, busqueda):                                              (RF-19; D-3)
  si ruta === "/": devolver leerSeleccion(busqueda)
  prefijo = "/eps/"
  si ruta.startsWith(prefijo):
    id = ruta.substring(prefijo.length)
    si esIdEps(id): devolver [id]
  devolver []

rutaAccion(accion):                                                          (RF-26, RF-27)
  si !esObjeto(accion) o typeof accion.texto !== "string" o accion.texto.trim() === "" o !Array.isArray(accion.eps): devolver null
  ids: IdEps[] = []
  para x de accion.eps: si typeof x === "string" y esIdEps(x) y !ids.includes(x): ids.push(x)
  si ids.length === 0: devolver null
  si accion.tipo === "ver-ficha": devolver `/eps/${ids[0]}`
  si accion.tipo === "comparar": devolver `/${escribirBusqueda("", ids)}`             (da "/?eps=savia,sura")
  devolver null

textoFuentes(fuentes):                                                       (RF-24; D-4)
  partes: string[] = []
  para f de fuentes:
    si !esObjeto(f) o typeof f.herramienta !== "string" o typeof f.semestre !== "string": continuar
    etiqueta = Object.hasOwn(ETIQUETAS_HERRAMIENTA, f.herramienta) ? ETIQUETAS_HERRAMIENTA[f.herramienta] : f.herramienta
                                                                             (hasOwn: "constructor" o "toString" no toman valores del prototipo)
    partes.push(f.semestre === "" ? etiqueta : `${etiqueta} (${f.semestre})`)
  devolver partes.length === 0 ? null : `Fuentes: ${partes.join(" · ")}`

clasificarError(error):                                                      (RF-31 a RF-35; D-5)
  si error.tipo === "cancelada": devolver null
  si error.tipo === "tiempo-agotado": devolver "tiempo"
  si error.tipo === "sin-red": devolver "red"
  si error.tipo === "problema": devolver error.estadoHttp === 429 ? "limite" : "general"
  devolver "general"

esRespuestaChatValida(valor) = esObjeto(valor) && esObjeto(valor.data) && typeof valor.data.respuesta === "string"

aMensajeAsistente(respuesta, id):                                            (RF-23 a RF-26, RF-29)
  d = respuesta.data
  sugerencias: string[] = []
  para s de listaSegura(d.sugerencias): si typeof s === "string" y s.trim() !== "": sugerencias.push(s)
  ruta = rutaAccion(d.accion)
  devolver {
    id, rol: "asistente", texto: d.respuesta,
    fuentes: textoFuentes(listaSegura(d.fuentes)),
    sugerencias,
    accion: ruta !== null && d.accion !== null ? { ruta, texto: d.accion.texto } : null,
    respaldo: d.generadoPor === "respaldo",
  }

sugerenciasVigentes(estado):                                                 (RF-12, RF-30)
  si estado.mensajes.length === 0: devolver PREGUNTAS_SUGERIDAS
  si estado.enCurso o estado.error !== null: devolver SIN_SUGERENCIAS
  ultimo = estado.mensajes[estado.mensajes.length - 1]
  devolver ultimo.rol === "asistente" ? ultimo.sugerencias : SIN_SUGERENCIAS
```

### 4.2 `chat-almacen.ts`

```
publicar(cambios: Partial<InstantaneaChat>):                                 (interna)
  instantanea = Object.freeze({ ...instantanea, ...cambios })
  para oyente de oyentes: oyente()

nuevoId(): number { id = siguienteId; siguienteId += 1; devolver id }         (interna)

suscribirChat(oyente): oyentes.add(oyente); devolver () => { oyentes.delete(oyente) }
obtenerInstantaneaChat() = instantanea
obtenerInstantaneaChatServidor() = INICIAL
chatHabilitado() = obtenerInstantanea().estado === "listo"                    (estado-back)

abrirChat():          si !instantanea.abierta: publicar({ abierta: true })     (RF-4)
cerrarChat():         si instantanea.abierta: publicar({ abierta: false })     (RF-8; no cancela: RF-22)
escribirBorrador(t):  publicar({ borrador: t })

abrirChatConPregunta(pregunta):                                              (RF-5; D-2)
  si chatHabilitado() y !instantanea.enCurso:
    abrirChat(); enviarPregunta(pregunta)
  si no:
    publicar({ abierta: true, borrador: pregunta })

enviarBorrador():                                                            (RF-15)
  t = instantanea.borrador.trim()
  si t === "" o instantanea.enCurso o !chatHabilitado(): return
  publicar({ borrador: "" })
  enviarPregunta(t)

enviarPregunta(texto):                                                       (RF-13, RF-15, RF-20, RF-38)
  t = texto.trim()
  si t === "" o instantanea.enCurso o !chatHabilitado(): return
  publicar({ mensajes: [...instantanea.mensajes, { id: nuevoId(), rol: "usuario", texto: t }], error: null })
  void pedir()

reintentarEnvio():                                                           (RF-37)
  si instantanea.error === null o instantanea.enCurso o !chatHabilitado(): return
  void pedir()

async pedir():                                                               (interna; RF-17 a RF-23, RF-31 a RF-36, RF-44)
  historial: MensajeChat[] = []
  para m de instantanea.mensajes: historial.push({ rol: m.rol, texto: m.texto })
  cuerpo: ChatRequest = { mensajes: mensajesParaEnviar(historial) }
  { ruta, busqueda } = obtenerUbicacionActual()
  eps = epsDelContexto(ruta, busqueda)
  si eps.length > 0: cuerpo.epsSeleccionadas = [...eps]
  controlador = new AbortController(); controladorActual = controlador
  publicar({ enCurso: true, error: null })
  r = await enviarChat(cuerpo, controlador.signal)
  si controladorActual !== controlador: return                                 (reiniciado en pruebas)
  controladorActual = null
  si r.ok:
    si esRespuestaChatValida(r.datos): publicar({ enCurso: false, mensajes: [...instantanea.mensajes, aMensajeAsistente(r.datos, nuevoId())] })
    si no: publicar({ enCurso: false, error: "general" })
    return
  publicar({ enCurso: false, error: clasificarError(r.error) })                (null si "cancelada": RF-35)

reiniciarChatParaPruebas():
  controladorActual?.abort(); controladorActual = null
  instantanea = INICIAL; siguienteId = 1; oyentes.clear()
```

No hay `console.`, `localStorage`, `sessionStorage` ni `document.cookie` (RF-43). La única salida de la conversación es `enviarChat` (RF-44).

### 4.3 `VentanaChat`

```
vista = useChat()
refDialogo = useRef<HTMLDialogElement>(null); refCaja = useRef<HTMLTextAreaElement>(null)
refCerrar = useRef<HTMLButtonElement>(null); refOrigen = useRef<HTMLElement | null>(null); refFin = useRef<HTMLDivElement>(null)
idTitulo = useId(); idAviso = useId()

devolverFoco = (): void => {                                                 (RF-8)
  o = refOrigen.current; refOrigen.current = null
  si o !== null y o.isConnected: o.focus(); return
  document.getElementById(ID_BOTON_CHAT)?.focus()
}
alCerrar = (): void => { vista.cerrar(); devolverFoco() }                      (onClose: Escape, "Cerrar", fondo, acción)

useEffect(() => {                                                            (RF-4, RF-6)
  d = refDialogo.current; si d === null: return
  si vista.abierta y !d.open:
    activo = document.activeElement
    refOrigen.current = activo instanceof HTMLElement && activo !== document.body ? activo : null
    d.showModal()
    si vista.habilitado: refCaja.current?.focus() si no: refCerrar.current?.focus()
  si !vista.abierta y d.open: d.close()
}, [vista.abierta, vista.habilitado])

useEffect(() => {                                                            (RF-7, igual que PanelInferiorEps)
  si !vista.abierta: return
  html = document.documentElement; previo = html.style.overflow; html.style.overflow = "hidden"
  return () => { html.style.overflow = previo }
}, [vista.abierta])

useEffect(() => {                                                            (llevar a la vista lo último)
  fin = refFin.current
  si fin !== null y typeof fin.scrollIntoView === "function": fin.scrollIntoView({ block: "end" })
}, [vista.abierta, vista.mensajes.length, vista.enCurso, vista.error])
```

Marcado:

```
<dialog ref={refDialogo} aria-labelledby={idTitulo} aria-describedby={idAviso} onClose={alCerrar}
        onClick={(e) => { if (e.target === e.currentTarget) vista.cerrar(); }}
        className="m-0 h-dvh max-h-none w-full max-w-none overflow-hidden border-0 bg-white p-0 text-gray-900 backdrop:bg-gray-900/30 sm:mt-auto sm:mr-4 sm:mb-4 sm:ml-auto sm:h-[min(40rem,calc(100dvh_-_2rem))] sm:w-96 sm:rounded-xl sm:border sm:border-gray-300 sm:shadow-xl">
  si vista.abierta:
  <div className="flex h-full flex-col">
    <div className="flex items-center justify-between gap-2 border-b border-gray-200 px-4 py-2">
      <h2 id={idTitulo} className="text-lg font-semibold text-gray-900">{TITULO_CHAT}</h2>
      <button ref={refCerrar} type="button" aria-label={ETIQUETA_CERRAR_CHAT} onClick={vista.cerrar}
              className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded text-2xl leading-none text-gray-900 hover:bg-gray-100">
        <span aria-hidden="true">×</span>
      </button>
    </div>
    <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-4 py-4">
      {vista.montado && <AvisoConexion estado={vista.estado} contador={vista.contador} copiaEsEjemplo={true} datosHasta=""
                                       puedeReintentar={vista.puedeReintentarConexion} onReintentar={vista.reintentarConexion} />}   (RF-40)
      {!vista.habilitado && <p className="text-base text-gray-700">{TEXTO_ESPERA_CHAT}</p>}                                          (RF-39)
      {vista.mensajes.length === 0 && <p className="text-base text-gray-900">{TEXTO_BIENVENIDA}</p>}                                 (RF-12)
      <ListaMensajes mensajes={vista.mensajes} enCurso={vista.enCurso} error={vista.error} onReintentar={vista.reintentar} onAccion={vista.cerrar} />
      <PreguntasSugeridas preguntas={vista.sugerencias} habilitadas={vista.habilitado && !vista.enCurso} onPreguntar={vista.preguntar} />
      <div ref={refFin} />
    </div>
    <FormularioChat borrador={vista.borrador} habilitado={vista.habilitado} puedeEnviar={vista.puedeEnviar} idAviso={idAviso}
                    refCaja={refCaja} onCambiar={vista.escribir} onEnviar={vista.enviar} />
  </div>
</dialog>
```

`AvisoConexion` se importa de `@/components/panorama/AvisoConexion` sin cambios. Con `copiaEsEjemplo={true}` da exactamente los textos de RF-7 de la 005 (como `PanelFicha`).

El contenido interior llena todo el `<dialog>` (`h-full`), así que en pantalla completa un toque dentro nunca tiene como destino el propio `<dialog>`. Solo un toque en el fondo cierra.

Flujo del botón de acción (RF-28):
1. El `onClick` del `Link` llama a `vista.cerrar()`.
2. `abierta` pasa a `false` y el efecto llama a `d.close()`.
3. El evento `close` ejecuta `alCerrar`, que devuelve el foco.
4. Next navega con `pushState`. En `/`, `url-navegador.ts` lo detecta (D-P11 de la 004).

## 5. Decisiones

| Id | Decisión | Alternativa descartada y por qué |
| --- | --- | --- |
| D-P1 | Almacén de módulo con `useSyncExternalStore` y una instantánea de servidor fija (`INICIAL`), como `estado-back.ts` (P-3 de la spec). | Un Context Provider en el layout obligaría a envolver `children` en un componente cliente. Un `useState` en `Chat` impediría que "Mi reclamo" y el aviso abran el chat. |
| D-P2 | La ruta y la búsqueda se leen al enviar con `obtenerUbicacionActual()` en `url-navegador.ts`, que sigue siendo el único archivo con `location.`. | `usePathname()` en el layout: con `cacheComponents` puede exigir `Suspense` y obliga a volver a renderizar en cada navegación. `useSeleccionEps()`: fuera de `/` conserva el último `?eps=` (D-P11 de la 004), y la spec quiere vacío en `/sobre`. |
| D-P3 | El botón de acción es un `Link` de Next con `onClick` que cierra (P-6 de la spec). | `useRouter().push`: exige simular el router en las pruebas, y navegar es semánticamente un enlace. |
| D-P4 | El contenido del `<dialog>` solo se dibuja con `abierta`. El HTML del servidor es el botón y un `<dialog>` vacío y cerrado (RNF-5). | Dibujarlo siempre oculto: más HTML y más riesgo de desajustes de hidratación por el estado del back. |
| D-P5 | El foco se devuelve de forma explícita al elemento activo al abrir. Si no hay (Safari no enfoca botones al hacer clic), va al botón flotante por su `id` (RF-8). | Confiar solo en la restauración nativa del `<dialog>`: no cubre el caso de Safari ni el de un origen que desaparece. |
| D-P6 | Regla sin capas `#boton-chat:focus-visible { outline-color: … }` en `globals.css`. La regla de foco global está fuera de capas y usa `currentColor` (blanco en este botón), y le gana a cualquier utilidad `focus-visible:` de Tailwind, que sí va en capas. | `focus-visible:outline-gray-900` en la clase: no gana a la regla sin capas y el contorno quedaría blanco sobre blanco. |
| D-P7 | Recorte con `substring` y ventana de 12 con un `for` con índice, sin `.slice(` ni `Math.`, para que las búsquedas de RNF-1 de la 003 sigan limpias (RNF-1). | `.slice(-12)`: rompe la búsqueda acordada. |
| D-P8 | La conversación es una región `role="log"` y no una nueva `role="status"` (RF-45). La 003 exige una sola región de estado por página, y `log` anuncia los mensajes nuevos sin repetir los anteriores. | Una segunda `role="status"`: choca con la 003. Anunciar solo textos fijos ("Respuesta recibida"): obliga a buscar la respuesta con el lector. |
| D-P9 | El mismo `AvisoConexion` de la 003, con `copiaEsEjemplo={true}` (RF-40). | Un aviso propio: duplica textos y estilos. |
| D-P10 | `abrirChatConPregunta` decide en el almacén si envía o deja la pregunta escrita, con `chatHabilitado()` del estado del back (RF-5). | Decidirlo en cada botón: se repetiría en "Mi reclamo" y en el aviso. |

**Dependencias nuevas: ninguna.**

## 6. Pruebas (primero en rojo, luego en verde)

Todas con Vitest (`pnpm test`), en archivos `.test.ts` con `createElement` (sin JSX), como en la 003 a la 005.

**Preparación común de 6.2, 6.4 y 6.6.** Se copia la de `src/hooks/useFicha.test.ts` (`BASE = "https://x/api/v1"`, `respuestaJson`, `salud`, `nuncaResponde`, temporizadores falsos con `toFake: ["setTimeout", "clearTimeout", "setInterval", "clearInterval", "Date", "performance"]`, `vi.stubEnv("NEXT_PUBLIC_API_URL", BASE)` y `vi.stubGlobal("fetch", fetchFalso)`) y se agrega:

```ts
interface PeticionChat { readonly cuerpo: ChatRequest; readonly signal: AbortSignal | undefined; readonly resolver: (r: Response) => void; }
let chats: PeticionChat[] = [];
let saludDiferida = false;
let resolverSalud: ((r: Response) => void) | null = null;
let chatSinRed = false;

function problema(estado: number): Response {
  return new Response(JSON.stringify({ type: "about:blank", title: "x", status: estado }), { status: estado, headers: { "Content-Type": "application/problem+json" } });
}
function respuestaChat(data: Record<string, unknown> = {}): Response {
  return respuestaJson({ data: { respuesta: "R", fuentes: [], sugerencias: [], accion: null, generadoPor: "ia", ...data }, meta: { datosHasta: "2026-06" } });
}
function enrutador(url: RequestInfo | URL, init?: RequestInit): Promise<Response> {
  const texto = String(url);
  if (texto.endsWith("/salud")) {
    if (!saludDiferida) return Promise.resolve(salud("2026-06"));
    return new Promise((resolver) => { resolverSalud = resolver; });
  }
  if (texto.endsWith("/chat")) {
    if (chatSinRed) return Promise.reject(new TypeError("Failed to fetch"));
    return new Promise((resolver, rechazar) => {
      chats.push({ cuerpo: JSON.parse(String(init?.body)) as ChatRequest, signal: init?.signal ?? undefined, resolver });
      init?.signal?.addEventListener("abort", () => rechazar(new DOMException("Abortada", "AbortError")));
    });
  }
  return nuncaResponde(url, init);
}
async function resolverChat(i: number, r: Response): Promise<void> { chats[i].resolver(r); await avanzar(0); }
```

- En 6.2, `avanzar(ms)` es `await vi.advanceTimersByTimeAsync(ms)` seguido de 5 veces `await vi.advanceTimersByTimeAsync(0)`, sin `act`. "**Listo**" es `iniciarSecuencia()` (de `@/lib/estado-back`) y `await avanzar(0)`, y luego `expect(obtenerInstantanea().estado).toBe("listo")`.
- En 6.4 y 6.6, `avanzar` va dentro de `act`, como en `useFicha.test.ts`, y "**listo**" es montar y `await avanzar(0)`.
- `beforeEach` reinicia `chats = []`, `saludDiferida = false`, `resolverSalud = null` y `chatSinRed = false`, y hace `localStorage.clear()`, `sessionStorage.clear()` y `window.history.replaceState(null, "", "/")`.
- `afterEach`, en este orden: `cleanup()` (solo en 6.4 y 6.6), `reiniciarChatParaPruebas()`, `reiniciarParaPruebas()`, `vi.restoreAllMocks()`, `vi.unstubAllGlobals()`, `vi.unstubAllEnvs()`, `vi.useRealTimers()`, `localStorage.clear()`, `window.history.replaceState(null, "", "/")` y `document.documentElement.style.overflow = ""`.
- En 6.4 y 6.6, `beforeEach` también reemplaza `HTMLDialogElement.prototype.showModal` y `close` como en `PanelPanorama.comparacion.test.ts` (líneas 95 a 101).

### 6.1 `src/lib/chat-vista.test.ts` (puras)

`u(t)` es `{ rol: "usuario", texto: t }` y `a(t)` es `{ rol: "asistente", texto: t }`.

| # | Entrada | Esperado |
| --- | --- | --- |
| V-1 | `mensajesParaEnviar([u("1"), a("2"), u("3")])` | `[u("1"), a("2"), u("3")]` |
| V-2 | 14 mensajes `u("m0")` … `u("m13")` | 12 mensajes, de `u("m2")` a `u("m13")`, en orden |
| V-3 | `[a("x".repeat(1005)), u("hola")]` | `[0].texto.length === 1000` y `[1].texto === "hola"` |
| V-4 | `rutaAccion({ tipo: "ver-ficha", eps: ["savia"], texto: "Ver ficha de Savia Salud" })` | `"/eps/savia"` |
| V-5 | `rutaAccion({ tipo: "comparar", eps: ["savia", "sura"], texto: "C" })` | `"/?eps=savia,sura"` |
| V-6 | `rutaAccion({ tipo: "comparar", eps: ["savia", "foo", "savia", "sura"], texto: "C" })` y `{ tipo: "ver-ficha", eps: ["foo", "sura"], texto: "V" }` | `"/?eps=savia,sura"` y `"/eps/sura"` |
| V-7 | `rutaAccion` con: `null`; `{ tipo: "ver-ficha", eps: ["foo"], texto: "V" }`; `{ tipo: "comparar", eps: [], texto: "C" }`; `{ tipo: "otro", eps: ["savia"], texto: "O" }`; `{ tipo: "ver-ficha", eps: ["savia"], texto: "  " }`; `{ tipo: "ver-ficha", eps: "savia", texto: "V" }`; `{ tipo: "ver-ficha", eps: ["Savia"], texto: "V" }` | `null` en los siete |
| V-8 | `textoFuentes([])` | `null` |
| V-9 | `textoFuentes([{ herramienta: "ranking", semestre: "2026-S1" }, { herramienta: "guia_reclamo", semestre: "" }, { herramienta: "x_y", semestre: "2025-S2" }, { herramienta: 5, semestre: "a" }, { herramienta: "constructor", semestre: "" }])` | `"Fuentes: Ranking de EPS (2026-S1) · Guía de reclamo · x_y (2025-S2) · constructor"` |
| V-10 | `clasificarError` con `{ tipo: "problema", estadoHttp: 429, problema: null }`, `{ tipo: "problema", estadoHttp: 500, problema: null }`, `{ tipo: "problema", estadoHttp: 400, problema: null }`, `{ tipo: "tiempo-agotado" }`, `{ tipo: "sin-red" }`, `{ tipo: "respuesta-invalida" }`, `{ tipo: "peticion-invalida" }`, `{ tipo: "sin-configuracion" }`, `{ tipo: "cancelada" }` | `"limite"`, `"general"`, `"general"`, `"tiempo"`, `"red"`, `"general"`, `"general"`, `"general"`, `null` |
| V-11 | `epsDelContexto` con `("/", "?eps=savia,sura")`, `("/", "")`, `("/eps/savia", "")`, `("/eps/foo", "")`, `("/eps/savia/extra", "")`, `("/sobre", "?eps=savia")` | `["savia","sura"]`, `[]`, `["savia"]`, `[]`, `[]`, `[]` |
| V-12 | `esRespuestaChatValida` con `{ data: { respuesta: "R" }, meta: {} }`, `{ data: { respuesta: 5 } }`, `{ data: {} }`, `null`, `"x"`. Y `aMensajeAsistente` de `{ data: { respuesta: "R1", fuentes: [{ herramienta: "ranking", semestre: "2026-S1" }], sugerencias: ["S", "", 3], accion: { tipo: "ver-ficha", eps: ["savia"], texto: "Ver ficha de Savia Salud" }, generadoPor: "respaldo" }, meta: { datosHasta: "2026-06" } }` con `id` 7 (en la prueba, el literal se declara con el tipo `ChatResponse` mediante `as unknown as ChatResponse` por el `3`) | `true`, `false`, `false`, `false`, `false`; y `{ id: 7, rol: "asistente", texto: "R1", fuentes: "Fuentes: Ranking de EPS (2026-S1)", sugerencias: ["S"], accion: { ruta: "/eps/savia", texto: "Ver ficha de Savia Salud" }, respaldo: true }` |
| V-13 | `sugerenciasVigentes` con: `{ mensajes: [], enCurso: false, error: null }`; último asistente con `sugerencias: ["S"]`; lo mismo con `enCurso: true`; lo mismo con `error: "limite"`; último de la persona | `PREGUNTAS_SUGERIDAS` (`toBe`), `["S"]`, `[]`, `[]`, `[]` |
| V-14 | Textos fijos | `TEXTO_AVISO_GEMINI === "Tu texto se envía a Google Gemini; no escribas datos personales."`, `PREGUNTA_MI_RECLAMO === "¿Cómo reclamo a mi EPS?"`, `PREGUNTAS_SUGERIDAS.length === 3`, `LIMITE_MENSAJES === 12`, `LIMITE_CARACTERES === 1000` |

### 6.2 `src/lib/chat-almacen.test.ts`

| # | Caso | Esperado |
| --- | --- | --- |
| A-1 | Sin hacer nada | `obtenerInstantaneaChat()` es igual a `{ abierta: false, mensajes: [], enCurso: false, error: null, borrador: "" }`. `obtenerInstantaneaChatServidor()` devuelve la misma referencia en dos llamadas, igual a la anterior. |
| A-2 | Oyente con `suscribirChat(vi.fn())`. `abrirChat()` dos veces y luego `cerrarChat()` | Tras el primer `abrirChat`, `abierta` es `true` y hay 1 llamada; tras el segundo, sigue en 1; tras `cerrarChat`, `abierta` es `false` (2 llamadas) |
| A-3 | `vi.stubEnv("NEXT_PUBLIC_API_URL", "")`, `iniciarSecuencia()`, `avanzar(0)`. `enviarPregunta("Hola")` | `chatHabilitado() === false`, `mensajes` es `[]` y ninguna llamada a `fetchFalso` termina en `/chat` (RF-39) |
| A-4 | Listo, URL `"/"`. `enviarPregunta("  Hola  ")` | `mensajes` es `[{ id: 1, rol: "usuario", texto: "Hola" }]`, `enCurso` es `true` y `chats.length === 1`. `chats[0].cuerpo` es igual a `{ mensajes: [{ rol: "usuario", texto: "Hola" }] }`, sin la clave `epsSeleccionadas`. La llamada a `fetchFalso` que termina en `/chat` tiene `init.method === "POST"`. |
| A-5 | Como A-4 y luego `resolverChat(0, respuestaChat({ respuesta: "R1", fuentes: [{ herramienta: "ranking", semestre: "2026-S1" }], sugerencias: ["S"], accion: { tipo: "ver-ficha", eps: ["savia"], texto: "Ver ficha de Savia Salud" }, generadoPor: "respaldo" }))` | `enCurso` es `false` y `mensajes[1]` es igual a `{ id: 2, rol: "asistente", texto: "R1", fuentes: "Fuentes: Ranking de EPS (2026-S1)", sugerencias: ["S"], accion: { ruta: "/eps/savia", texto: "Ver ficha de Savia Salud" }, respaldo: true }` (RF-23 a RF-26) |
| A-6 | Listo; `window.history.replaceState(null, "", url)` y `enviarPregunta("Hola")`, en tres `it` con `url` = `"/?eps=savia,sura"`, `"/eps/savia"` y `"/sobre?eps=savia"` | `chats[0].cuerpo.epsSeleccionadas` es `["savia","sura"]`, `["savia"]`, y en el tercero `"epsSeleccionadas" in chats[0].cuerpo === false` (RF-19) |
| A-7 | Listo. Para `n` de 1 a 6: `enviarPregunta(\`P${n}\`)` y `resolverChat(n - 1, respuestaChat({ respuesta: \`R${n}\` }))`. Luego `enviarPregunta("P7")` | `chats[6].cuerpo.mensajes.length === 12`, `[0]` igual a `{ rol: "asistente", texto: "R1" }`, `[11]` igual a `{ rol: "usuario", texto: "P7" }`, y la instantánea tiene 13 mensajes (RF-17, D-1) |
| A-8 | Listo. `enviarPregunta("A")` y `enviarPregunta("B")` | `chats.length === 1` y `mensajes.length === 1` (RF-20) |
| A-9 | Listo. `enviarPregunta("   ")`; `escribirBorrador("   ")` y `enviarBorrador()` | Ninguna petición, `mensajes` es `[]` y `borrador === "   "` |
| A-10 | Listo. `escribirBorrador("  Hola ")` y `enviarBorrador()` | `borrador === ""`, `mensajes[0].texto === "Hola"` y `chats.length === 1` (RF-15) |
| A-11 | Como A-4 y `resolverChat(0, problema(429))`. Luego `reintentarEnvio()` | Primero `error === "limite"`, `enCurso === false` y `mensajes.length === 1`. Tras reintentar: `chats.length === 2`, `chats[1].cuerpo` igual a `chats[0].cuerpo`, `error === null` y `enCurso === true` (RF-31, RF-36, RF-37) |
| A-12 | Como A-4, `resolverChat(0, problema(500))` y `enviarPregunta("Otra")` | `error === null` y `chats[1].cuerpo.mensajes` igual a `[{ rol: "usuario", texto: "Hola" }, { rol: "usuario", texto: "Otra" }]` (RF-34, RF-38) |
| A-13 | Como A-4 y `avanzar(25_000)` | `error === "tiempo"` y `enCurso === false` (RF-32) |
| A-14 | Listo, `chatSinRed = true` y `enviarPregunta("Hola")` | `error === "red"` (RF-33) |
| A-15 | Como A-4 y `resolverChat(0, respuestaJson({ data: {} }))` | `error === "general"` y `mensajes.length === 1` (RF-34) |
| A-16 | (a) Listo: `abrirChatConPregunta(PREGUNTA_MI_RECLAMO)`. (b) Sin URL: lo mismo. (c) Listo: `enviarPregunta("A")`, `escribirBorrador("x")` y `abrirChatConPregunta(PREGUNTA_MI_RECLAMO)` | (a) `abierta` es `true`, `mensajes[0].texto === PREGUNTA_MI_RECLAMO`, `chats.length === 1` y `borrador === ""`. (b) `abierta` es `true`, `borrador === PREGUNTA_MI_RECLAMO`, `mensajes` es `[]` y no hay peticiones a `/chat`. (c) `borrador === PREGUNTA_MI_RECLAMO` y `chats.length === 1` (RF-5, D-2) |
| A-17 | Listo. `abrirChat()`, `enviarPregunta("Hola")`, `cerrarChat()` y `resolverChat(0, respuestaChat())` | `chats[0].signal?.aborted === false` antes de resolver, y después `mensajes.length === 2` con `abierta === false` (RF-10, RF-22) |
| A-18 | Espías `vi.spyOn(console, m)` para `log`, `info`, `warn`, `error` y `debug`. Flujo de A-4 y A-5 | Ningún espía fue llamado. Toda clave de `Object.keys(localStorage)` es `"mieps:medellin"`. `sessionStorage.length === 0`, `document.cookie === ""` y `window.location.href` no contiene `"Hola"` (RF-43) |
| A-19 | Listo. `enviarPregunta("Hola")`, `reiniciarChatParaPruebas()` y `avanzar(0)` | `chats[0].signal?.aborted === true` y la instantánea es igual a la inicial de A-1, sin error (RF-35) |

### 6.3 `src/lib/url-navegador.test.ts` (se agrega un caso)

| # | Caso | Esperado |
| --- | --- | --- |
| U-7 | `window.history.replaceState(null, "", "/eps/savia?x=1#h")` y `obtenerUbicacionActual()` | `{ ruta: "/eps/savia", busqueda: "?x=1" }` |

### 6.4 `src/components/chat/Chat.test.ts` (jsdom)

Se monta `render(createElement(Chat))`. Helpers: `boton()` = `screen.getByRole("button", { name: "Abrir el chat" })`, `dialogo()` = `document.querySelector("dialog")` (si es `null`, lanza), `caja()` = `screen.getByRole("textbox", { name: "Escribe tu pregunta" })` y `abrir()` = `boton().focus(); fireEvent.click(boton())`.

| # | Caso | Esperado |
| --- | --- | --- |
| C-1 | Sin URL (`""`), montar y `avanzar(0)` | `boton().id === "boton-chat"` y su `className` contiene `fixed`, `right-4`, `bottom-4` y `size-14`. `dialogo().hasAttribute("open") === false` y no hay ningún `textarea` (RF-1) |
| C-2 | Sin URL. `abrir()` | `dialog` con `open`. Encabezado de nivel 2 "Pregúntale a los datos", cuyo `id` es el `aria-labelledby` del `dialog`. El elemento del `aria-describedby` tiene el texto `TEXTO_AVISO_GEMINI`. Se ven `TEXTO_BIENVENIDA`, `TEXTO_ESPERA_CHAT` y "No pudimos conectar con los datos.", y no hay ningún botón "Reintentar". Los 3 botones de `PREGUNTAS_SUGERIDAS` están `disabled`; `caja()` está `disabled` y tiene `maxLength === 1000`; "Enviar" está `disabled`; se ve `TEXTO_AYUDA_LIMITE`. `document.activeElement` es el botón "Cerrar el chat" y `document.documentElement.style.overflow === "hidden"` (RF-4, RF-6, RF-7, RF-11, RF-12, RF-14, RF-39, RF-40) |
| C-3 | Como C-2 y clic en "Cerrar el chat" | `dialog` sin `open`, `activeElement` es `boton()` y `overflow === ""` (RF-8) |
| C-4 | Como C-2 y `act(() => dialogo().close())` (Escape) | `obtenerInstantaneaChat().abierta === false` y `activeElement` es `boton()` (RF-8) |
| C-5 | Con URL y `saludDiferida = true`, montar, `avanzar(0)` y `abrir()` | Se ve "Conectando con los datos… 0 s"; tras `avanzar(3000)`, "Conectando con los datos… 3 s". Luego `act(() => abrirChatConPregunta(PREGUNTA_MI_RECLAMO))`: `caja().value === PREGUNTA_MI_RECLAMO`. Luego `act(() => resolverSalud?.(salud("2026-06")))` y `avanzar(0)`: `caja()` deja de estar `disabled`, el valor sigue igual, `chats.length === 0` y el `dialog` sigue con `open` (RF-5, RF-40, RF-42) |
| C-6 | Listo. `abrir()`; `fireEvent.change(caja(), { target: { value: "Hola" } })` y clic en "Enviar" | `activeElement` era `caja()` al abrir. En `getByRole("log", { name: "Conversación" })`, `textContent` contiene `"Tú: Hola"` y `TEXTO_PENSANDO`. `caja().value === ""`, "Enviar" está `disabled` y `TEXTO_BIENVENIDA` ya no está (RF-6, RF-15, RF-16, RF-21, RF-45) |
| C-7 | Como C-6 y `resolverChat(0, respuestaChat({ respuesta: "Línea 1\nLínea 2", fuentes: [{ herramienta: "ranking", semestre: "2026-S1" }], sugerencias: ["S"], accion: { tipo: "ver-ficha", eps: ["savia"], texto: "Ver ficha de Savia Salud" }, generadoPor: "respaldo" }))` | El registro contiene `"Respuesta: Línea 1"`. Hay un `p` con la clase `whitespace-pre-line` cuyo `textContent` termina en `"Línea 1\nLínea 2"`. Se ven `"Fuentes: Ranking de EPS (2026-S1)"` y `TEXTO_RESPALDO`. El enlace "Ver ficha de Savia Salud" tiene `href` `"/eps/savia"`, el botón "S" está habilitado y `TEXTO_PENSANDO` ya no está (RF-23 a RF-26, RF-30) |
| C-8 | Como C-7; `fireEvent.change(caja(), { target: { value: "x" } })` y clic en "S" | `chats.length === 2`, el último mensaje de `chats[1].cuerpo.mensajes` es `{ rol: "usuario", texto: "S" }` y `caja().value === "x"` (RF-13) |
| C-9 | Como C-7. Se instala `const prevenir = (e: Event) => e.preventDefault(); window.addEventListener("click", prevenir, true)`, se hace clic en "Ver ficha de Savia Salud" y se quita el oyente. Luego `abrir()` | Tras el clic, `dialog` sin `open` y `abierta === false`. Tras reabrir, el registro sigue conteniendo `"Línea 1"` y el enlace (RF-10, RF-28, RF-29) |
| C-10 | Listo y `abrir()`. Valor `"Hola"`: `fireEvent.keyDown(caja(), { key: "Enter", shiftKey: true })` y luego `fireEvent.keyDown(caja(), { key: "Enter" })` | Tras Mayúsculas + Enter, `chats.length === 0`; tras Enter, `chats.length === 1` (RF-15) |
| C-11 | Como C-6 y `resolverChat(0, problema(429))` | El registro contiene `TEXTOS_ERROR_CHAT.limite` y no contiene `"429"`. Hay un botón "Reintentar" dentro del registro; al pulsarlo, `chats.length === 2`, el texto de error desaparece y se ve `TEXTO_PENSANDO` (RF-31, RF-36, RF-37) |
| C-12 | Como C-6, con `accion: { tipo: "comparar", eps: ["foo"], texto: "X" }` | Se ve `"R"` y no hay ningún enlace con nombre "X" (RF-27) |
| C-13 | Como C-6, con `accion: { tipo: "comparar", eps: ["savia", "sura"], texto: "Comparar" }` | El enlace "Comparar" tiene `href` `"/?eps=savia,sura"` (RF-26) |

### 6.5 `src/components/chat/Chat.servidor.test.ts` (`// @vitest-environment node`)

Antes y después: `vi.stubEnv("NEXT_PUBLIC_API_URL", "")`, `reiniciarParaPruebas()` y `reiniciarChatParaPruebas()`.

| # | Caso | Esperado |
| --- | --- | --- |
| S-1 | `renderToString(createElement(Chat))` | Contiene `id="boton-chat"`, `aria-label="Abrir el chat"` y `<dialog`. No contiene ` open=""`, `<textarea` ni `"Pregúntale a los datos"` (RF-1, RNF-5) |
| S-2 | `renderToString(createElement(Encabezado))` | Contiene `>Mi reclamo</button>` (RF-2) |
| S-3 | `renderToString(createElement(AvisoDiscreto))` | Contiene `"¿Tienes un problema con tu EPS?"`, `>Te orientamos</button>` y `aria-label="Cerrar aviso"` (RF-3) |

### 6.6 `src/components/chat/disparadores.test.ts` (jsdom)

Se monta `render(createElement(Fragment, null, createElement(Encabezado), createElement(AvisoDiscreto), createElement(Chat)))`.

| # | Caso | Esperado |
| --- | --- | --- |
| T-1 | Sin URL | `Array.from(document.querySelectorAll("header a, header button")).map((e) => e.textContent)` es `["Mi EPS en cifras", "Sobre el proyecto", "Mi reclamo"]`, y "Mi reclamo" tiene `aria-haspopup="dialog"` (RF-2) |
| T-2 | Sin URL y `avanzar(0)`; clic en "Mi reclamo" | `dialog` con `open`, `caja().value === "¿Cómo reclamo a mi EPS?"` y ninguna llamada a `fetchFalso` termina en `/chat` (RF-5) |
| T-3 | Listo. `miReclamo.focus()`, clic en "Mi reclamo" y luego clic en "Cerrar el chat" | Tras el primer clic, `chats.length === 1` con `chats[0].cuerpo.mensajes` igual a `[{ rol: "usuario", texto: "¿Cómo reclamo a mi EPS?" }]`. Tras cerrar, `document.activeElement` es "Mi reclamo" (RF-5, RF-8) |
| T-4 | Sin URL | `section[aria-label="Aviso"]` tiene un `textContent` que contiene `"¿Tienes un problema con tu EPS? Te orientamos"`. Clic en "Te orientamos": `caja().value === PREGUNTA_AVISO`. Clic en "Cerrar aviso": la sección desaparece y el `dialog` sigue igual (RF-3, RF-5; RF-17 de la 001) |

## 7. Riesgos

| Riesgo | Cómo se nota | Qué hacer |
| --- | --- | --- |
| El clic en un `Link` de Next en jsdom intenta navegar y lanza aunque el evento ya venga prevenido | C-9 falla con un error de `navigate` o del router | `BLOQUEADO:` con la salida. No simular `next/link` ni cambiar a `useRouter`. |
| `react-hooks/refs` o `react-hooks/set-state-in-effect` marcan 4.3 | `pnpm lint` | `BLOQUEADO:` con la salida, sin desactivar reglas |
| `cacheComponents` falla en el build por el `<Chat />` del layout | `pnpm build` con "Uncached data" o "outside of Suspense" | `BLOQUEADO:` con la salida. No tocar `next.config.ts` ni agregar `Suspense` por cuenta propia. |
| Advertencia de hidratación | Consola en 8.5 | Revisar que el contenido del `<dialog>` solo se dibuje con `abierta` y que `BotonChat` no lea estado. Si persiste, `BLOQUEADO:` |
| `h-dvh`, `backdrop:`, `sm:h-[min(…)]` o `[overflow-wrap:anywhere]` no se generan en Tailwind 4 | El diálogo no ocupa toda la pantalla o el panel no tiene el alto esperado (8.5.g) | Comprobar que la clase está literal y completa en el archivo. Si sigue, `BLOQUEADO:` |
| La restauración nativa de foco del `<dialog>` y la de 4.3 se pisan | Tras Escape en Chrome, `document.activeElement` es `body` | Anotarlo con captura y `BLOQUEADO:` |
| La caja controlada desde el almacén mueve el cursor al escribir en medio del texto | En Chrome, al escribir en medio de "Hola mundo", el cursor salta al final | `BLOQUEADO:` con la descripción |
| `/sobre` y la 404 ahora piden `/salud` | Pestaña Red | Es lo esperado (Contexto de la spec). Sin URL no hay peticiones. |
| Las pruebas de la 001 a la 005 fallan por el marco | `pnpm test` | No montan el layout, así que no deberían. Si fallan, `BLOQUEADO:` sin cambiarlas. |
| `next dev` reescribe `AGENTS.md` | `git status` | Correr `pnpm dev` desde la copia `dev-copia` del scratchpad (MEMORY). Si aun así cambia, `git checkout -- AGENTS.md` |

## 8. Orden de ejecución y verificación final

1. **Preparación:** 3.1 en `tipos-api.ts` y 3.7 en `globals.css`; `pnpm typecheck` en verde.
2. **Librerías:**
   - Escribir 6.1, 6.2 y 6.3; `pnpm test` en rojo en ellas.
   - Implementar 3.2, 3.3 con 4.1 y 3.4 con 4.2; `pnpm test` en verde, incluidas las 242 pruebas anteriores.
3. **Vista:**
   - Escribir 6.4, 6.5 y 6.6; rojo.
   - Crear `useChat` (3.5) y los componentes (3.6, 4.3), y modificar `Encabezado`, `AvisoDiscreto` y `layout.tsx` (3.7); verde.
4. **Comandos:** `env -u NEXT_PUBLIC_API_URL pnpm lint && env -u NEXT_PUBLIC_API_URL pnpm typecheck && env -u NEXT_PUBLIC_API_URL pnpm build && pnpm test`. Todo en verde.
5. **Verificación**, sin leer, listar ni crear `.env*`:
   a. **Búsquedas**, todas con `git grep --untracked`:
      - Las de RNF-1 de la 003 con el mismo resultado de siempre: la primera sin salida; la de `Math.` solo en `geometria-dibujo.ts` y `estado-back.ts`; la de operadores solo en `geometria-dibujo.ts`.
      - `-n "fetch(" -- src ':!*.test.*'` → solo `src/lib/api-client.ts`.
      - `-n "localStorage" -- src ':!*.test.*'` → solo `src/lib/cache-medellin.ts`.
      - `-nE "sessionStorage|document\.cookie" -- src ':!*.test.*'` → sin salida.
      - `-n "console\." -- src/lib/chat-vista.ts src/lib/chat-almacen.ts src/hooks/useChat.ts src/components/chat ':!*.test.*'` → sin salida.
      - `-nE "history\.|location\." -- src ':!*.test.*'` → solo `src/lib/url-navegador.ts`.
      - `-n "process.env" -- src ':!*.test.*'` → solo `process.env.NEXT_PUBLIC_API_URL` en `api-client.ts`.
      - `git diff --stat -- src/lib/api-client.ts src/lib/cache-medellin.ts src/lib/estado-back.ts src/hooks/useEstadoBack.ts src/hooks/useCopiaLeida.ts src/lib/catalogo-eps.ts src/lib/seleccion-url.ts src/lib/panorama-vista.ts src/lib/api-types.ts src/components/EspacioBotonChat.tsx contrato package.json pnpm-lock.yaml` → sin salida (RNF-2, RNF-4).
   b. **Back apagado** (`env -u NEXT_PUBLIC_API_URL pnpm dev` en `dev-copia`), a 375 × 812 y 1280 × 800, en `/`, `/sobre`, `/eps/savia` y `/no-existe`:
      - Captura y `list_console_messages` sin errores ni advertencias, tampoco de hidratación.
      - Evaluar `() => { const b = document.getElementById("boton-chat").getBoundingClientRect(); const de = document.documentElement; return [b.width, b.height, de.clientWidth - b.right, de.clientHeight - b.bottom, de.scrollWidth <= innerWidth]; }` → `[56, 56, 16, 16, true]` (RF-1, RF-48).
      - En `/`, pulsar el botón flotante y capturar.
        - A 375, `() => { const r = document.querySelector("dialog").getBoundingClientRect(); return [r.width === document.documentElement.clientWidth, Math.abs(r.height - innerHeight) <= 1]; }` → `[true, true]`.
        - A 1280, `() => { const r = document.querySelector("dialog").getBoundingClientRect(); return [r.width, Math.round(innerWidth - r.right), Math.round(innerHeight - r.bottom), r.height <= 640]; }` → `[384, 16, 16, true]` (el `innerWidth - r.right` puede ser 16 más el ancho de la barra de desplazamiento; anotar el valor).
        - Controles deshabilitados, texto de RF-39 y "No pudimos conectar con los datos." sin "Reintentar" (RF-9, RF-39, RF-40).
      - Cerrar, pulsar "Mi reclamo": la caja contiene "¿Cómo reclamo a mi EPS?" y `list_network_requests` no muestra ninguna petición a `/chat` (RF-5).
   c. **Servidor falso.** Crear `<scratchpad>/servidor-falso/servidor-chat.mjs` con `node:http` en el puerto 59997.
      - Toda respuesta lleva `Access-Control-Allow-Origin: *`.
      - `OPTIONS` en cualquier ruta → 204 con `Access-Control-Allow-Methods: GET, POST, OPTIONS` y `Access-Control-Allow-Headers: Content-Type`.
      - `GET /api/v1/salud` → `{"data":{"estado":"ok","datosHasta":"2026-06"},"meta":{"datosHasta":"2026-06"}}`.
      - `GET /api/v1/ultimo` → el último cuerpo recibido en `/chat` (solo para la verificación).
      - `POST /api/v1/chat`: guarda el cuerpo y mira el texto `t` del último mensaje.
        - Si `t` contiene `"429"`: 429 con `Content-Type: application/problem+json` y `{"type":"about:blank","title":"Too Many Requests","status":429}`.
        - Si contiene `"lento"`: no responde en 30 s.
        - Si contiene `"roto"`: 200 con `{}`.
        - Si contiene `"respaldo"`: `generadoPor: "respaldo"`, `fuentes: []`, `accion: null` y `sugerencias: ["¿Qué EPS tiene más reclamos en Medellín?"]`.
        - Si contiene `"comparar"`: `accion: { tipo: "comparar", eps: ["savia", "sura"], texto: "Comparar Savia Salud y EPS Sura" }`.
        - Si contiene `"largo"`: `respuesta` con 300 letras `a` seguidas, sin espacios, más `" fin"`.
        - En otro caso, tras 1 500 ms: `{"data":{"respuesta":"Respuesta de prueba.\nSegunda línea.","fuentes":[{"herramienta":"ranking","semestre":"2026-S1"},{"herramienta":"guia_reclamo","semestre":""}],"sugerencias":["¿Y en Sura?"],"accion":{"tipo":"ver-ficha","eps":["savia"],"texto":"Ver ficha de Savia Salud"},"generadoPor":"ia"},"meta":{"datosHasta":"2026-06"}}`.
      - Cualquier otra ruta → 500 con `application/problem+json`.
      - Primero el front con `NEXT_PUBLIC_API_URL=http://127.0.0.1:59997/api/v1 pnpm dev`, sin arrancar todavía el servidor.
   d. **Con datos** (RF-10, RF-15 a RF-31, RF-42), a 1280 × 800 y repitiendo a 375 × 812 lo marcado:
      - Abrir el chat: "Conectando con los datos… N s" sube. Arrancar `node servidor-chat.mjs`: en menos de 3 s la caja se habilita sin reabrir (RF-42). Captura.
      - Enviar "Hola": se ve "Buscando la respuesta…" y luego la respuesta en dos líneas, "Fuentes: Ranking de EPS (2026-S1) · Guía de reclamo", la sugerencia y el botón "Ver ficha de Savia Salud". Captura en los dos anchos.
      - En `list_network_requests` / `get_network_request` del `POST /chat`, el cuerpo es `{"mensajes":[{"rol":"usuario","texto":"Hola"}]}`.
      - Pulsar "Ver ficha de Savia Salud": la ventana se cierra y la URL es `/eps/savia`. Reabrir: la conversación sigue (RF-10, RF-28).
      - Desde `/eps/savia`, enviar "otra": `GET /api/v1/ultimo` (en otra pestaña) muestra `"epsSeleccionadas":["savia"]`. En `/sobre`, enviar otra: no hay `epsSeleccionadas` (RF-19).
      - En `/`, enviar "comparar" y pulsar el botón: URL `/?eps=savia,sura` y la página pasa a modo comparación (con este servidor da el error de comparación, y es lo esperado). Luego enviar otra pregunta: `ultimo` tiene `"epsSeleccionadas":["savia","sura"]`.
      - Enviar preguntas hasta pasar de 12 mensajes: `ultimo` tiene exactamente 12 en `mensajes` y la ventana muestra todos (RF-17).
      - Enviar "429": mensaje de RF-31 con "Reintentar" y sin "429" visible. "respaldo": se ve `TEXTO_RESPALDO`. "roto": mensaje de RF-34. "lento": a los 25 s, el mensaje de RF-32. Capturas.
      - Enviar "largo" a 375: `() => { const d = document.querySelector("dialog"); return [document.documentElement.scrollWidth <= innerWidth, [...d.querySelectorAll("div")].every((e) => e.scrollWidth <= e.clientWidth + 1)]; }` → `[true, true]` (RF-48).
      - Cerrar la ventana justo después de enviar y reabrir a los 2 s: la respuesta está (RF-22).
      - Con el chat listo, pulsar "Mi reclamo": se envía sola "¿Cómo reclamo a mi EPS?" (RF-5).
   e. **Teclado y accesibilidad** (RF-6 a RF-8, RF-45, RF-46):
      - Desde el inicio de `/`, recorrer con `Tab` y anotar el orden: "Mi EPS en cifras", "Sobre el proyecto", "Mi reclamo", "Te orientamos", "Cerrar aviso", … y el botón flotante al final.
      - En el botón flotante, `Enter`: el foco queda en la caja. `Tab` repetido no sale del diálogo. `Escape` cierra y `document.activeElement.id === "boton-chat"`.
      - En cada control nuevo (botón flotante, "Mi reclamo", "Te orientamos", "Cerrar el chat", caja, "Enviar", una sugerencia, el botón de acción y "Reintentar"): captura del foco visible y `() => { const r = document.activeElement.getBoundingClientRect(); return [r.width >= 44, r.height >= 44]; }` → `[true, true]`. En el botón flotante, `getComputedStyle(document.activeElement).outlineColor` no es blanco.
      - `take_snapshot` con la ventana abierta: diálogo con nombre "Pregúntale a los datos" y descripción del aviso de Gemini, registro "Conversación" con "Tú:" y "Respuesta:", y lista "Preguntas sugeridas".
   f. **Modo oscuro** (RF-49), emulando `colorScheme: dark` a 375 y 1280 con la ventana abierta: el `dialog`, la caja y los botones tienen fondo `rgb(255, 255, 255)` o el gris claro de su clase y texto oscuro. Capturas.
   g. **Pantalla completa y panel** (RF-9): `resize_page` de 1280 × 800 a 600 × 800 con la ventana abierta. El `dialog` pasa a ocupar todo el ancho y alto sin cerrarse. Captura.
   h. **Privacidad** (RF-43), tras conversar: `() => [Object.keys(localStorage), sessionStorage.length, document.cookie, location.href.includes("Hola")]` → `[["mieps:medellin"] o [], 0, "", false]`. `list_console_messages` no contiene ningún texto enviado ni recibido.
   i. **Cierre:** detener `pnpm dev` y el servidor falso. Si `git status` muestra `AGENTS.md` modificado, `git checkout -- AGENTS.md`. No hacer commits.

**Hecho cuando:**
- El paso 4 y los pasos 5.a a 5.h dan lo esperado.
- Pasan todas las pruebas de la sección 6 y las 242 anteriores.
- El informe incluye las capturas o su descripción, las salidas de las búsquedas, los valores medidos en 5.b y cualquier anotación de riesgo de la sección 7.

## 9. Skills para el implementador

- `sdd`: siempre.
- `ui-mi-eps`: siempre (estados, no calcular, verificación a 375 px).
- `vercel-react-best-practices`: pasos 2 y 3 (`useSyncExternalStore`, efectos sin `setState` síncrono, componentes cliente en el layout con `cacheComponents`).
- `web-design-guidelines`: paso 3 y pasos 5.e a 5.g (diálogo modal, foco, objetivos táctiles, contraste).
- `frontend-design`: no hace falta; el diseño queda fijado en este plan (S-1).
