import Link from "next/link";
import type { ReactElement } from "react";

export function Encabezado(): ReactElement {
  return (
    <header className="border-b border-gray-200 bg-white">
      <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-2">
        <Link href="/" className="inline-flex min-h-11 items-center text-lg font-semibold">
          Mi EPS en cifras
        </Link>
        <nav aria-label="Principal">
          <Link href="/sobre" className="inline-flex min-h-11 items-center px-2 hover:underline">
            Sobre el proyecto
          </Link>
        </nav>
      </div>
    </header>
  );
}
