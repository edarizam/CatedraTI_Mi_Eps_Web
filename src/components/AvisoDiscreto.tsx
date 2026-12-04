"use client";

import { useState, type ReactElement } from "react";

export function AvisoDiscreto(): ReactElement | null {
  const [visible, setVisible] = useState<boolean>(true);

  if (!visible) {
    return null;
  }

  return (
    <section aria-label="Aviso" className="border-b border-gray-200 bg-gray-100">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-2 px-4 py-1">
        <p className="text-base">¿Tienes un problema con tu EPS? Te orientamos</p>
        <button
          type="button"
          aria-label="Cerrar aviso"
          onClick={() => setVisible(false)}
          className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded text-2xl leading-none"
        >
          <span aria-hidden="true">×</span>
        </button>
      </div>
    </section>
  );
}
