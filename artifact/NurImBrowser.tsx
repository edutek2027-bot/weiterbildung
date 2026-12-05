import type { ReactNode } from "react";
import { Laden } from "@/components/ui";
import { useBereit } from "@/lib/speicher";

/** Zeigt den Inhalt, sobald die gespeicherten Daten geladen sind. */
export function NurImBrowser({ children }: { children: ReactNode }) {
  return useBereit() ? <>{children}</> : <Laden text="Deine Daten werden geladen …" />;
}
