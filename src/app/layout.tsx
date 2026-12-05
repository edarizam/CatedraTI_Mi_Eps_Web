import type { Metadata } from "next";
import { Public_Sans } from "next/font/google";
import type { CSSProperties, ReactNode } from "react";
import { AvisoDiscreto } from "@/components/AvisoDiscreto";
import { Encabezado } from "@/components/Encabezado";
import { EspacioBotonChat } from "@/components/EspacioBotonChat";
import { Chat } from "@/components/chat/Chat";
import { variablesCssColores } from "@/lib/eps-colores";
import "./globals.css";

const publicSans = Public_Sans({ subsets: ["latin"], variable: "--font-public-sans", display: "swap" });

export const metadata: Metadata = {
  title: "Mi EPS en cifras",
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="es" className={publicSans.variable} style={variablesCssColores() as CSSProperties}>
      <body className="flex min-h-dvh flex-col bg-fondo font-sans text-base text-tinta antialiased">
        <Encabezado />
        <AvisoDiscreto />
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6">{children}</main>
        <EspacioBotonChat />
        <Chat />
      </body>
    </html>
  );
}
