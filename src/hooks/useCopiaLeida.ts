import { useSyncExternalStore } from "react";
import { obtenerInstantanea, obtenerInstantaneaServidor, suscribir } from "@/lib/estado-back";

// Vale false en el servidor y en la hidratación; pasa a true en el mismo render en que
// el almacén ya tiene la copia guardada (decisión D-P2, RNF-4).
function copiaLeidaCliente(): boolean {
  return obtenerInstantanea() !== obtenerInstantaneaServidor();
}

function copiaLeidaServidor(): boolean {
  return false;
}

export function useCopiaLeida(): boolean {
  return useSyncExternalStore(suscribir, copiaLeidaCliente, copiaLeidaServidor);
}
