/**
 * Schemas für alle KI-Antworten.
 *
 * Claude antwortet immer als JSON in genau dieser Form ("Structured Outputs").
 * Die App prüft jede Antwort gegen das Schema, bevor sie angezeigt wird.
 * Optionale Felder sind bewusst als `nullable` modelliert (nicht `optional`),
 * damit das Modell immer jedes Feld ausfüllt.
 */
import { z } from "zod";

export const NIVEAUS = ["A2", "B1", "B2", "C1", "C2"] as const;
export const NiveauSchema = z.enum(NIVEAUS);
export type Niveau = z.infer<typeof NiveauSchema>;

/* ------------------------------------------------------------------ */
/* Übungstext                                                          */
/* ------------------------------------------------------------------ */

export const UebungstextSchema = z.object({
  titel: z.string().describe("Schlagzeile des fiktiven Artikels"),
  untertitel: z.string().describe("Kurzer Vorspann / Lead (1–2 Sätze)"),
  rubrik: z.string().describe("z. B. Inland, Bildung, Wirtschaft, Kultur"),
  autorIn: z.string().describe("Fiktiver Name, klar erfunden"),
  text: z
    .string()
    .describe("Der Artikeltext, Absätze mit Leerzeile getrennt"),
});
export type Uebungstext = z.infer<typeof UebungstextSchema>;

/* ------------------------------------------------------------------ */
/* Verständnisfragen                                                   */
/* ------------------------------------------------------------------ */

export const FrageSchema = z.object({
  typ: z.enum(["richtig_falsch", "offen"]),
  frage: z
    .string()
    .describe(
      "Bei richtig_falsch: eine Aussage, die richtig oder falsch ist. Bei offen: eine W-Frage.",
    ),
  richtig: z
    .boolean()
    .nullable()
    .describe("Nur bei richtig_falsch: true/false. Bei offen: null."),
  musterantwort: z
    .string()
    .describe("Kurze richtige Antwort in eigenen Worten (1–2 Sätze)"),
  erklaerung: z.string().describe("Warum? Kurz erklärt."),
  textstelle: z
    .string()
    .describe("Wörtliches, kurzes Zitat aus dem Artikel, das die Antwort belegt"),
});
export type Frage = z.infer<typeof FrageSchema>;

export const FragenSchema = z.object({
  fragen: z.array(FrageSchema).describe("Genau 5 Fragen"),
});

/* ------------------------------------------------------------------ */
/* Wortschatz                                                          */
/* ------------------------------------------------------------------ */

export const WortschatzEintragSchema = z.object({
  ausdruck: z
    .string()
    .describe("Grundform, bei Nomen mit Artikel (z. B. 'die Maßnahme')"),
  wortart: z.string().describe("z. B. Nomen, Verb, Adjektiv, Wendung"),
  imText: z.string().describe("Die Stelle im Artikel, wörtlich, kurz"),
  erklaerung: z.string().describe("Einfache Erklärung auf Deutsch"),
  beispielsatz: z.string().describe("Eigener, neuer Beispielsatz"),
  synonym: z.string().describe("Ein Synonym oder eine ähnliche Wendung"),
});
export type WortschatzEintrag = z.infer<typeof WortschatzEintragSchema>;

export const WortschatzSchema = z.object({
  eintraege: z.array(WortschatzEintragSchema).describe("8 bis 10 Einträge"),
});

/* ------------------------------------------------------------------ */
/* Korrektur                                                           */
/* ------------------------------------------------------------------ */

export const FEHLERTYPEN = [
  "kasus_praeposition",
  "kongruenz",
  "wortstellung",
  "wortwahl",
  "rechtschreibung",
  "zeichensetzung",
  "verbformen",
  "sonstiges",
] as const;
export const FehlertypSchema = z.enum(FEHLERTYPEN);
export type Fehlertyp = z.infer<typeof FehlertypSchema>;

export const FEHLERTYP_NAMEN: Record<Fehlertyp, string> = {
  kasus_praeposition: "Kasus nach Präposition",
  kongruenz: "Kongruenz",
  wortstellung: "Wortstellung",
  wortwahl: "Wortwahl",
  rechtschreibung: "Rechtschreibung",
  zeichensetzung: "Zeichensetzung",
  verbformen: "Verbformen / Konjunktiv",
  sonstiges: "Sonstiges",
};

export const SATZ_BEWERTUNGEN = [
  "korrekt",
  "teilweise",
  "fehler",
  "eigener_schluss",
  "bitte_pruefen",
] as const;

export const SatzAnalyseSchema = z.object({
  satz: z.string().describe("Der Satz aus der Zusammenfassung, wörtlich"),
  bewertung: z.enum(SATZ_BEWERTUNGEN),
  stelleImArtikel: z
    .string()
    .describe(
      "Kurzes wörtliches Zitat der passenden Stelle im Artikel, oder leer, wenn es keine gibt",
    ),
  kommentar: z
    .string()
    .describe(
      "Was stimmt / was nicht stimmt. Bei Fehlern: was steht wirklich im Artikel?",
    ),
});
export type SatzAnalyse = z.infer<typeof SatzAnalyseSchema>;

export const KorrekturSchema = z.object({
  gesamteindruck: z.string().describe("2–4 Sätze, ermutigend und ehrlich"),
  niveau: NiveauSchema.describe("Geschätztes GER-Niveau dieser Zusammenfassung"),
  niveauBegruendung: z.string().describe("Kurze Begründung (1–3 Sätze)"),
  inhalt: z.object({
    saetze: z
      .array(SatzAnalyseSchema)
      .describe("JEDER Satz der Zusammenfassung, in Reihenfolge"),
    fehlend: z.array(
      z.object({
        punkt: z.string().describe("Was fehlt"),
        wichtigkeit: z.enum(["hauptaussage", "wichtig", "nebensache"]),
        stelleImArtikel: z.string().describe("Kurzes Zitat aus dem Artikel"),
      }),
    ),
  }),
  aufbau: z.object({
    einleitung: z.object({
      titel: z.boolean(),
      quelle: z.boolean(),
      autorIn: z.boolean(),
      datum: z.boolean(),
      kernaussage: z.boolean(),
      kommentar: z.string(),
    }),
    reihenfolge: z.string().describe("Ist die Reihenfolge logisch? Kurz."),
    schluss: z.string().describe("Gibt es einen passenden Schluss? Kurz."),
  }),
  sprache: z
    .array(
      z.object({
        typ: FehlertypSchema,
        original: z.string().describe("Fehlerhafte Stelle, wörtlich"),
        korrektur: z.string().describe("Korrigierte Fassung dieser Stelle"),
        regel: z.string().describe("Kurze, verständliche Regel"),
      }),
    )
    .describe("Alle Sprachfehler"),
  stil: z.array(
    z.object({
      aspekt: z.enum([
        "sachlichkeit",
        "wiederholungen",
        "abkuerzungen",
        "indirekte_rede",
        "sonstiges",
      ]),
      hinweis: z.string(),
      beispiel: z
        .string()
        .describe("Stelle aus der Zusammenfassung oder leer"),
      verbesserung: z.string().describe("Vorschlag oder leer"),
    }),
  ),
  lob: z.array(z.string()).describe("2–4 konkrete Stärken"),
  lernziele: z
    .array(z.string())
    .describe("Genau drei konkrete Lernziele für die nächste Zusammenfassung"),
  vergleichMitVorfassung: z
    .string()
    .nullable()
    .describe(
      "Nur bei Überarbeitungen: Was ist besser geworden, was noch nicht? Sonst null.",
    ),
});
export type Korrektur = z.infer<typeof KorrekturSchema>;

/* ------------------------------------------------------------------ */
/* Musterfassung (erst nach der Überarbeitung)                         */
/* ------------------------------------------------------------------ */

export const MusterfassungSchema = z.object({
  musterfassung: z.string().describe("Vollständige Musterzusammenfassung"),
  hinweise: z
    .array(z.string())
    .describe("2–4 Hinweise: Was macht diese Fassung gut?"),
});
export type Musterfassung = z.infer<typeof MusterfassungSchema>;

/* ------------------------------------------------------------------ */
/* Eingefügten Text ordnen (Titel, Angaben und Artikeltext erkennen)   */
/* ------------------------------------------------------------------ */

export const GeordneterTextSchema = z.object({
  titel: z.string().describe("Überschrift des Artikels, wörtlich; leer, wenn nicht erkennbar"),
  quelle: z
    .string()
    .describe("Name der Zeitung, des Magazins oder der Website; leer, wenn nicht erkennbar"),
  autorIn: z.string().describe("Autor:in(nen), nur Namen; leer, wenn nicht angegeben"),
  datum: z
    .string()
    .describe("Erscheinungsdatum im Format „12. Jänner 2026“; leer, wenn nicht angegeben"),
  inhalt: z
    .string()
    .describe(
      "Der Artikeltext WÖRTLICH (Vorspann + Haupttext), ohne Titel und ohne alles, was nicht zum Artikel gehört; Absätze durch eine Leerzeile getrennt",
    ),
  hinweis: z
    .string()
    .describe(
      "Kurzer Hinweis für die Person, falls etwas auffällt (z. B. Text bricht ab – Bezahlschranke?, mehrere Artikel eingefügt); sonst leer",
    ),
});
export type GeordneterText = z.infer<typeof GeordneterTextSchema>;
