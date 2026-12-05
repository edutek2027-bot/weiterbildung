/**
 * Prüfung der Anfragen, die vom Browser kommen (Längenbegrenzungen schützen
 * vor sehr teuren Anfragen), und einheitliche Fehlerantworten.
 */
import { z } from "zod";
import { NiveauSchema } from "@/lib/schemas";
import { KiFehler } from "./claude";

export const MAX_ARTIKEL_ZEICHEN = 25_000; // ca. 3.500 Wörter
export const MAX_ZUSAMMENFASSUNG_ZEICHEN = 8_000;

export const ArtikelAnfrage = z.object({
  titel: z.string().max(300),
  quelle: z.string().max(200),
  autorIn: z.string().max(200),
  datum: z.string().max(100),
  inhalt: z
    .string()
    .min(200, "Der Artikeltext ist zu kurz (mindestens ca. 40 Wörter).")
    .max(MAX_ARTIKEL_ZEICHEN, "Der Artikeltext ist zu lang (max. ca. 3.500 Wörter)."),
  istUebungstext: z.boolean(),
});

export const Niveau = NiveauSchema;

export async function verarbeite<S extends z.ZodType, T>(
  request: Request,
  schema: S,
  handler: (daten: z.infer<S>) => Promise<T>,
): Promise<Response> {
  let roh: unknown;
  try {
    roh = await request.json();
  } catch {
    return Response.json({ fehler: "Ungültige Anfrage." }, { status: 400 });
  }
  const geprueft = schema.safeParse(roh);
  if (!geprueft.success) {
    const meldung = geprueft.error.issues[0]?.message ?? "Ungültige Eingabe.";
    return Response.json({ fehler: meldung }, { status: 400 });
  }
  try {
    return Response.json(await handler(geprueft.data));
  } catch (fehler) {
    if (fehler instanceof KiFehler) {
      return Response.json({ fehler: fehler.message }, { status: fehler.status });
    }
    console.error(fehler);
    return Response.json({ fehler: "Unerwarteter Fehler." }, { status: 500 });
  }
}
