"use client";

/**
 * Funktionen, die je nach Umgebung anders funktionieren.
 * Diese Fassung: normale Web-App. (Die Claude-Seite ersetzt diese Datei.)
 */

import { kiAnfrage } from "./ki";
import type { GeladenerArtikel } from "./quellen";

/**
 * Lädt einen Artikel über einen Link (über den eigenen Server).
 * In der Claude-Seite nicht möglich (dort `null`).
 */
export const linkLaden: ((link: string) => Promise<GeladenerArtikel>) | null = (link) =>
  kiAnfrage<GeladenerArtikel>("link", { link });

/** Bietet eine Textdatei zum Herunterladen an. */
export async function dateiAnbieten(
  dateiname: string,
  inhalt: string,
): Promise<"gespeichert" | "kopiert" | "fehler"> {
  try {
    const url = URL.createObjectURL(new Blob([inhalt], { type: "application/json" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = dateiname;
    link.click();
    URL.revokeObjectURL(url);
    return "gespeichert";
  } catch {
    return "fehler";
  }
}
