"use client";

/**
 * Wo die Daten dauerhaft liegen. Diese Fassung: localStorage im Browser.
 *
 * Die Claude-Seiten-Fassung (Ordner `artifact/`) ersetzt diese Datei durch
 * eine, die im Claude-Konto der Person speichert. Später kann hier auch eine
 * Datenbank für die Lehrkraft-Ansicht angebunden werden.
 */
import type { Daten } from "./typen";

// Alter Name bleibt, damit bereits gespeicherte Daten erhalten bleiben.
const SCHLUESSEL = "zeitungsdeutsch:v1";

/** "konto" = im Claude-Konto, "browser" = nur dieses Gerät, "fluechtig" = geht beim Schließen verloren */
export type SpeicherOrt = "konto" | "browser" | "fluechtig";

export interface Persistenz {
  /** Sofort verfügbare Daten (oder null). */
  sofort(): unknown;
  /** Optional: Daten, die erst später geladen werden (z. B. aus dem Konto). */
  spaeter?(fertig: (roh: unknown) => void): void;
  /** Neuen Stand dauerhaft sichern. */
  speichern(alt: Daten, neu: Daten): void;
  /** Wo wird gerade gespeichert? */
  ort(): SpeicherOrt;
  /** Bei Änderungen von außen (anderer Tab) neu laden. */
  beobachten?(neuLaden: () => void, statusGeaendert: () => void): void;
}

let ort: SpeicherOrt = "browser";

export const persistenz: Persistenz = {
  sofort() {
    try {
      const roh = window.localStorage.getItem(SCHLUESSEL);
      return roh ? JSON.parse(roh) : null;
    } catch {
      return null;
    }
  },
  speichern(_alt, neu) {
    try {
      window.localStorage.setItem(SCHLUESSEL, JSON.stringify(neu));
      ort = "browser";
    } catch {
      ort = "fluechtig";
    }
  },
  ort: () => ort,
  beobachten(neuLaden) {
    window.addEventListener("storage", (e) => {
      if (e.key === SCHLUESSEL) neuLaden();
    });
  },
};
