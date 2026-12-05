import { z } from "zod";
import { MusterfassungSchema } from "@/lib/schemas";
import { frageClaude } from "@/server/claude";
import {
  ArtikelAnfrage,
  MAX_ZUSAMMENFASSUNG_ZEICHEN,
  Niveau,
  verarbeite,
} from "@/server/anfragen";
import { musterfassungPrompt } from "@/server/prompts";

export const maxDuration = 120;

const Anfrage = z.object({
  artikel: ArtikelAnfrage,
  niveau: Niveau,
  letzteFassung: z.string().min(1).max(MAX_ZUSAMMENFASSUNG_ZEICHEN),
});

export async function POST(request: Request) {
  return verarbeite(request, Anfrage, async (d) => {
    const p = musterfassungPrompt(d);
    return frageClaude({ schema: MusterfassungSchema, ...p, aufwand: "low" });
  });
}
