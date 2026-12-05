import type { Artikel } from "./typen";

export type Schritt = "lesen" | "verstehen" | "wortschatz" | "schreiben" | "korrektur";

export function artikelStatus(a: Artikel): {
  text: string;
  art: "neutral" | "info" | "warn" | "gut";
} {
  const n = a.fassungen.length;
  if (n === 0) {
    return a.entwurf.trim()
      ? { text: "Entwurf begonnen", art: "info" }
      : { text: "Noch nicht geschrieben", art: "neutral" };
  }
  if (n === 1) return { text: "Korrigiert – Überarbeitung offen", art: "warn" };
  return { text: `Überarbeitet (${n} Fassungen)`, art: "gut" };
}

export function letztesNiveau(a: Artikel) {
  for (let i = a.fassungen.length - 1; i >= 0; i--) {
    const k = a.fassungen[i].korrektur;
    if (k) return k.niveau;
  }
  return null;
}

/** Bei welchem Schritt soll die Lernstation starten? */
export function startSchritt(a: Artikel): Schritt {
  if (a.fassungen.length > 0) return "korrektur";
  if (a.entwurf.trim()) return "schreiben";
  return "lesen";
}
