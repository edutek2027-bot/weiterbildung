"use client";

/**
 * Funktionen, die je nach Umgebung anders funktionieren.
 * Diese Fassung: normale Web-App. (Die Claude-Seite ersetzt diese Datei.)
 */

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
