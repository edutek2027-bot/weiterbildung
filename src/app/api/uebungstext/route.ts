import { z } from "zod";
import { UebungstextSchema } from "@/lib/schemas";
import { frageClaude } from "@/server/claude";
import { Niveau, verarbeite } from "@/server/anfragen";
import { uebungstextPrompt } from "@/server/prompts";

export const maxDuration = 120;

const Anfrage = z.object({
  thema: z.string().trim().min(2, "Bitte ein Thema angeben.").max(200),
  niveau: Niveau,
});

export async function POST(request: Request) {
  return verarbeite(request, Anfrage, async ({ thema, niveau }) => {
    const p = uebungstextPrompt(thema, niveau);
    return frageClaude({ schema: UebungstextSchema, ...p, aufwand: "low" });
  });
}
