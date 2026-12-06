import { z } from "zod";
import { GeordneterTextSchema } from "@/lib/schemas";
import { frageClaude } from "@/server/claude";
import { verarbeite } from "@/server/anfragen";
import { ordnenPrompt } from "@/server/prompts";

export const maxDuration = 120;

const Anfrage = z.object({
  roh: z
    .string()
    .min(200, "Bitte zuerst den Artikeltext einfügen.")
    .max(60_000, "Der eingefügte Text ist zu lang. Bitte nur den Artikel kopieren."),
  link: z.string().max(2000).default(""),
});

/** Erkennt in einem eingefügten Text Titel, Angaben und den reinen Artikeltext. */
export async function POST(request: Request) {
  return verarbeite(request, Anfrage, async ({ roh, link }) => {
    const p = ordnenPrompt(roh, link);
    return frageClaude({ schema: GeordneterTextSchema, ...p, aufwand: "low" });
  });
}
