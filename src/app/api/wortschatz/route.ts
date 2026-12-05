import { z } from "zod";
import { WortschatzSchema } from "@/lib/schemas";
import { frageClaude } from "@/server/claude";
import { ArtikelAnfrage, Niveau, verarbeite } from "@/server/anfragen";
import { wortschatzPrompt } from "@/server/prompts";

export const maxDuration = 120;

const Anfrage = z.object({ artikel: ArtikelAnfrage, niveau: Niveau });

export async function POST(request: Request) {
  return verarbeite(request, Anfrage, async ({ artikel, niveau }) => {
    const p = wortschatzPrompt(artikel, niveau);
    return frageClaude({ schema: WortschatzSchema, ...p, aufwand: "low" });
  });
}
