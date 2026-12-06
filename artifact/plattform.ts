import type { GeladenerArtikel } from "@/lib/quellen";

/**
 * Claude-Seiten dürfen keine fremden Webseiten abrufen – hier muss der Text
 * selbst kopiert werden.
 */
export const linkLaden: ((link: string) => Promise<GeladenerArtikel>) | null = null;

/** Claude-Seite: Datei über die „downloads“-Fähigkeit anbieten, sonst kopieren. */
type Claude = { use(name: string): Promise<unknown> };
type Downloads = { save(f: { filename: string; data: string | Blob }): Promise<unknown> };

export async function dateiAnbieten(
  dateiname: string,
  inhalt: string,
): Promise<"gespeichert" | "kopiert" | "fehler"> {
  const claude = (window as unknown as { claude?: Claude }).claude;
  const downloads = (await claude?.use("downloads").catch(() => null)) as Downloads | null;
  if (downloads) {
    try {
      await downloads.save({ filename: dateiname, data: new Blob([inhalt], { type: "application/json" }) });
      return "gespeichert";
    } catch {
      /* abgelehnt → kopieren */
    }
  }
  try {
    await navigator.clipboard.writeText(inhalt);
    return "kopiert";
  } catch {
    return "fehler";
  }
}
