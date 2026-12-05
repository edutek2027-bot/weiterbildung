"use client";

import { Suspense, use, type ReactNode } from "react";
import { browser } from "react-dom";
import { Laden } from "./ui";

function Inhalt({ children }: { children: ReactNode }) {
  use(browser("Die Lerndaten liegen im Browser-Speicher (localStorage)."));
  return children;
}

/**
 * Zeigt den Inhalt erst im Browser an – dort, wo die gespeicherten Daten
 * liegen. Vorher erscheint eine kurze Ladeanzeige.
 */
export function NurImBrowser({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<Laden text="Wird geladen …" />}>
      <Inhalt>{children}</Inhalt>
    </Suspense>
  );
}
