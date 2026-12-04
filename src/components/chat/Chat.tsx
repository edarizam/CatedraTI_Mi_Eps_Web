"use client";

import type { ReactElement } from "react";
import { BotonChat } from "@/components/chat/BotonChat";
import { VentanaChat } from "@/components/chat/VentanaChat";

export function Chat(): ReactElement {
  return (
    <>
      <BotonChat />
      <VentanaChat />
    </>
  );
}
