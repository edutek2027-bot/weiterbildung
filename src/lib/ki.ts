"use client";

/** Ruft eine KI-Funktion der App auf (über den eigenen Server, nie direkt). */
export async function kiAnfrage<T>(pfad: string, daten: unknown): Promise<T> {
  let antwort: Response;
  try {
    antwort = await fetch(`/api/${pfad}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(daten),
    });
  } catch {
    throw new Error("Keine Internetverbindung. Bitte später erneut versuchen.");
  }
  const json = await antwort.json().catch(() => null);
  if (!antwort.ok) {
    throw new Error(
      json?.fehler ??
        (antwort.status === 504
          ? "Die KI hat zu lange gebraucht. Bitte noch einmal versuchen."
          : "Etwas ist schiefgelaufen. Bitte noch einmal versuchen."),
    );
  }
  return json as T;
}
