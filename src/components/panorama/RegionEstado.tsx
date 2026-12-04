import type { ReactElement } from "react";

export function RegionEstado({ mensaje }: { mensaje: string }): ReactElement {
  return (
    <p role="status" className="sr-only">
      {mensaje}
    </p>
  );
}
