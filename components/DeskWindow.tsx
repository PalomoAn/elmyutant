"use client";

import type { ComponentProps } from "react";
import Window from "@/components/Window";
import { useDeskContext } from "@/lib/desk-context";
import { closeFocusedHref } from "@/lib/windows";

export default function DeskWindow(props: Omit<ComponentProps<typeof Window>, "closeHref">) {
  const desk = useDeskContext();
  return <Window {...props} closeHref={desk ? closeFocusedHref(desk) : "/desktop"} />;
}