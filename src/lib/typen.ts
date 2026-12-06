/**
 * Datenstruktur der App (so wird alles im Browser gespeichert).
 *
 * Phase 2: Neue Übungstypen (Leserbrief, Erörterung …) bekommen einen eigenen
 * Eintrag in UEBUNGSTYPEN. Die übrige Struktur (Text → Fassungen → Korrektur)
 * bleibt gleich.
 */
import type {
  Frage,
  Korrektur,
  Musterfassung,
  Niveau,
  WortschatzEintrag,
} from "./schemas";

export const UEBUNGSTYPEN = {
  zusammenfassung: { name: "Zusammenfassung", verfuegbar: true },
  stellungnahme: { name: "Stellungnahme / Erörterung", verfuegbar: false },
  leserbrief: { name: "Leserbrief", verfuegbar: false },
  email_formell: { name: "Formelle E-Mail", verfuegbar: false },
  grafikbeschreibung: { name: "Grafikbeschreibung", verfuegbar: false },
  paraphrase: { name: "Paraphrasieren", verfuegbar: false },
  grammatik: { name: "Grammatik aus dem Text", verfuegbar: false },
  muendlich: { name: "Mündliche Zusammenfassung", verfuegbar: false },
} as const;
export type Uebungstyp = keyof typeof UEBUNGSTYPEN;

export interface Antwort {
  wert: boolean | string; // richtig/falsch oder Freitext
  aufgeloest: boolean;
}

export interface Fassung {
  nr: number;
  text: string;
  eingereichtAm: string; // ISO-Datum
  woerter: number;
  korrektur: Korrektur | null;
}

export interface Artikel {
  id: string;
  uebungstyp: Uebungstyp;
  erstelltAm: string;
  aktualisiertAm: string;

  titel: string;
  quelle: string;
  autorIn: string;
  datum: string; // so wie eingegeben, z. B. "3. Jänner 2026"
  link?: string; // Internetadresse des Originalartikels (falls angegeben)
  inhalt: string;
  istUebungstext: boolean;
  textNiveau: Niveau | null; // nur bei Übungstexten

  fragen: Frage[] | null;
  /** Antworten der Person zu den Fragen (Index → Antwort) */
  antworten: Record<number, Antwort>;
  wortschatz: WortschatzEintrag[] | null;

  entwurf: string; // aktueller, noch nicht eingereichter Text
  fassungen: Fassung[];
  musterfassung: Musterfassung | null;
}

export interface Vokabel extends WortschatzEintrag {
  id: string;
  artikelId: string;
  artikelTitel: string;
  gespeichertAm: string;
  gelernt: boolean;
}

export interface Einstellungen {
  niveau: Niveau; // selbst eingeschätztes Niveau
}

export interface Daten {
  version: 1;
  artikel: Artikel[];
  vokabeln: Vokabel[];
  einstellungen: Einstellungen;
}
