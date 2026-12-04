// Preparación de Vitest (spec 002, enmienda de T4).
// Node 22+ trae un almacenamiento web global propio que, en Vitest, tapa al de jsdom.
// En el entorno jsdom se reponen en globalThis los objetos de la ventana de jsdom.
// En el entorno node no existe el global `jsdom` y este archivo no hace nada.
const NOMBRES = ["localStorage", "sessionStorage", "Storage"] as const;

const instancia: unknown = Reflect.get(globalThis, "jsdom");

if (typeof instancia === "object" && instancia !== null && "window" in instancia) {
  const ventana: unknown = instancia.window;
  if (typeof ventana === "object" && ventana !== null) {
    for (const nombre of NOMBRES) {
      const valor: unknown = Reflect.get(ventana, nombre);
      if (valor !== undefined) {
        Object.defineProperty(globalThis, nombre, { value: valor, configurable: true, writable: true, enumerable: true });
      }
    }
  }
}

export {};
