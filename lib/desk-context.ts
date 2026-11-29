"use client";

import { createContext, useContext } from "react";
import type { Desk } from "@/lib/windows";

// WindowStack reads ?open= once and shares it with everything inside it
export const DeskContext = createContext<Desk | null>(null);

export function useDeskContext() {
  return useContext(DeskContext);
}