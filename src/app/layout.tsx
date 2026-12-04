import type { Metadata } from "next";
import type { CSSProperties, ReactNode } from "react";
import { AvisoDiscreto } from "@/components/AvisoDiscreto";
import { Encabezado } from "@/components/Encabezado";
import { EspacioBotonChat } from "@/components/EspacioBotonChat";
import { Chat } from "@/components/chat/Chat";
import { variablesCssColores } from "@/lib/eps-colores";
import "./globals.css";

export const metadata: Metadata = {
  title: "Mi EPS en cifras",
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="es" style={variablesCssColores() as CSSProperties}>
      <body className="flex min-h-dvh flex-col bg-white text-base text-gray-900 antialiased">
        <Encabezado />
        <AvisoDiscreto />
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6">{children}</main>
        <EspacioBotonChat />
        <Chat />
      </body>
    </html>
  );
}
