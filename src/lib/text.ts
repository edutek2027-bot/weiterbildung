/** Kleine Hilfsfunktionen rund um Texte. */

export function woerterZaehlen(text: string): number {
  return text.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
}

export function absaetze(text: string): string[] {
  return text
    .split(/\n\s*\n|\r\n\s*\r\n/)
    .map((a) => a.trim())
    .filter(Boolean);
}

/** Zielbereich für die Zusammenfassung: ¼ bis ⅓ des Originals. */
export function ziellaenge(originalWoerter: number) {
  return {
    min: Math.max(40, Math.round(originalWoerter / 4)),
    max: Math.max(60, Math.round(originalWoerter / 3)),
  };
}

export function datumKurz(iso: string) {
  return new Date(iso).toLocaleDateString("de-AT", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function datumLang(iso: string) {
  return new Date(iso).toLocaleString("de-AT", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}
