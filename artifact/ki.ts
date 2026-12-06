/**
 * Claude-Seite: Die KI wird über die „sample“-Fähigkeit gefragt – mit dem
 * Claude-Konto der Person, die die Seite öffnet. Kein API-Schlüssel nötig.
 * Prompts und Schemas sind dieselben wie in der Web-App.
 */
import { z } from "zod";
import {
  FragenSchema,
  GeordneterTextSchema,
  KorrekturSchema,
  MusterfassungSchema,
  UebungstextSchema,
  WortschatzSchema,
} from "@/lib/schemas";
import {
  fragenPrompt,
  korrekturPrompt,
  musterfassungPrompt,
  ordnenPrompt,
  uebungstextPrompt,
  wortschatzPrompt,
} from "@/server/prompts";

type Stufe = "quick" | "default" | "complex";
type SampleFehler = { code?: string; reason?: string };
type Sample = {
  json(input: string, opts?: { modelTier?: Stufe }): Promise<unknown>;
};
type Claude = { use(name: string): Promise<unknown> };

/* eslint-disable @typescript-eslint/no-explicit-any */
const AUFGABEN: Record<
  string,
  { schema: z.ZodType; prompt: (d: any) => { system: string; nachricht: string }; stufe: Stufe }
> = {
  uebungstext: {
    schema: UebungstextSchema,
    prompt: (d) => uebungstextPrompt(d.thema, d.niveau),
    stufe: "default",
  },
  // Text sortieren und wörtlich übernehmen: schnelles Modell genügt
  ordnen: { schema: GeordneterTextSchema, prompt: (d) => ordnenPrompt(d.roh, d.link), stufe: "quick" },
  fragen: { schema: FragenSchema, prompt: (d) => fragenPrompt(d.artikel, d.niveau), stufe: "default" },
  wortschatz: {
    schema: WortschatzSchema,
    prompt: (d) => wortschatzPrompt(d.artikel, d.niveau),
    stufe: "default",
  },
  // Die Korrektur ist die anspruchsvollste Aufgabe: gründlichstes Modell
  korrektur: { schema: KorrekturSchema, prompt: (d) => korrekturPrompt(d), stufe: "complex" },
  musterfassung: {
    schema: MusterfassungSchema,
    prompt: (d) => musterfassungPrompt(d),
    stufe: "default",
  },
};
/* eslint-enable @typescript-eslint/no-explicit-any */

const MELDUNGEN: Record<string, string> = {
  not_granted:
    "Du hast der Seite nicht erlaubt, Claude zu verwenden. Lade die Seite neu und erlaube den Zugriff, um die KI-Funktionen zu nutzen.",
  sampling_disabled: "Claude ist für dein Konto hier nicht verfügbar.",
  session_expired: "Du bist nicht mehr angemeldet. Bitte melde dich bei claude.ai neu an.",
  refused: "Die KI konnte diese Anfrage leider nicht bearbeiten. Bitte versuche es mit einem anderen Text.",
  prompt_too_large: "Der Text ist zu lang. Bitte kürze den Artikel.",
  invalid_json: "Die Antwort der KI war unvollständig. Bitte noch einmal versuchen.",
  empty_completion: "Die KI hat keine Antwort geschrieben. Bitte noch einmal versuchen.",
  cancelled: "Abgebrochen.",
};

async function holeSample(): Promise<Sample | null> {
  const claude = (window as unknown as { claude?: Claude }).claude;
  if (!claude?.use) return null;
  return ((await claude.use("sample").catch(() => null)) as Sample | null) ?? null;
}

export async function kiAnfrage<T>(pfad: string, daten: unknown): Promise<T> {
  const aufgabe = AUFGABEN[pfad];
  const sample = await holeSample();
  if (!sample) {
    throw new Error(
      "Die KI-Funktionen gibt es nur, wenn du diese Seite auf claude.ai geöffnet hast und angemeldet bist.",
    );
  }
  const p = aufgabe.prompt(daten);
  const schema = JSON.stringify(z.toJSONSchema(aufgabe.schema));
  const eingabe = `${p.system}

=====

${p.nachricht}

=====

AUSGABEFORMAT: Antworte ausschließlich mit EINEM JSON-Objekt (kein Text davor oder danach), das genau diesem JSON-Schema entspricht. Fülle alle Felder aus; wo das Schema null erlaubt und nichts passt, schreibe null.
${schema}`;

  let roh: unknown;
  try {
    roh = await sample.json(eingabe, { modelTier: aufgabe.stufe });
  } catch (e) {
    const f = e as SampleFehler;
    if (f.code === "rate_limited") {
      throw new Error(
        f.reason === "usage_limit"
          ? "Dein Claude-Nutzungslimit ist gerade erreicht. Bitte später noch einmal versuchen."
          : "Gerade sind zu viele Anfragen unterwegs. Bitte in einer Minute noch einmal versuchen.",
      );
    }
    throw new Error(
      MELDUNGEN[f.code ?? ""] ?? "Die KI ist gerade nicht erreichbar. Bitte noch einmal versuchen.",
    );
  }
  const geprueft = aufgabe.schema.safeParse(roh);
  if (!geprueft.success) {
    console.warn("KI-Antwort passt nicht zum Schema:", geprueft.error.issues.slice(0, 5));
    throw new Error("Die Antwort der KI war unvollständig. Bitte noch einmal versuchen.");
  }
  return geprueft.data as T;
}
