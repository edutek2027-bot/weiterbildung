import { z } from "zod";
import { KorrekturSchema } from "@/lib/schemas";
import { frageClaude } from "@/server/claude";
import {
  ArtikelAnfrage,
  MAX_ZUSAMMENFASSUNG_ZEICHEN,
  Niveau,
  verarbeite,
} from "@/server/anfragen";
import { korrekturPrompt } from "@/server/prompts";

// Die Korrektur ist die aufwendigste Anfrage und darf länger dauern.
export const maxDuration = 300;

const Anfrage = z.object({
  artikel: ArtikelAnfrage,
  niveau: Niveau,
  zusammenfassung: z
    .string()
    .trim()
    .min(80, "Die Zusammenfassung ist zu kurz für eine Korrektur.")
    .max(MAX_ZUSAMMENFASSUNG_ZEICHEN, "Die Zusammenfassung ist zu lang."),
  vorfassung: z.string().max(MAX_ZUSAMMENFASSUNG_ZEICHEN).nullable(),
  vorigeLernziele: z.array(z.string().max(500)).max(5).nullable(),
});

export async function POST(request: Request) {
  return verarbeite(request, Anfrage, async (d) => {
    const p = korrekturPrompt(d);
    return frageClaude({ schema: KorrekturSchema, ...p, aufwand: "medium" });
  });
}
