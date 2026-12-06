import { z } from "zod";
import { verarbeite } from "@/server/anfragen";
import { artikelLaden } from "@/server/linkLaden";

export const maxDuration = 30;

const Anfrage = z.object({ link: z.string().min(4).max(2000) });

/** Lädt einen Artikel von einem Link (Titel, Quelle, Autor:in, Datum, Text). */
export async function POST(request: Request) {
  return verarbeite(request, Anfrage, ({ link }) => artikelLaden(link));
}
