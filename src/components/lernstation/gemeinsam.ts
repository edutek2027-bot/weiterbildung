import type { Artikel } from "@/lib/typen";

/** Die Artikel-Angaben, die an die KI geschickt werden. */
export function artikelDaten(a: Artikel) {
  return {
    titel: a.titel,
    quelle: a.quelle,
    autorIn: a.autorIn,
    datum: a.datum,
    inhalt: a.inhalt,
    istUebungstext: a.istUebungstext,
  };
}
