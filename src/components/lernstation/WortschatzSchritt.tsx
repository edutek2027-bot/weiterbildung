"use client";

import { useState } from "react";
import { kiAnfrage } from "@/lib/ki";
import type { WortschatzEintrag } from "@/lib/schemas";
import { artikelAktualisieren, useDaten, vokabelSpeichern } from "@/lib/speicher";
import type { Artikel } from "@/lib/typen";
import { Hinweis, Karte, Knopf, Laden } from "../ui";
import { artikelDaten } from "./gemeinsam";

export function WortschatzSchritt({ a, weiter }: { a: Artikel; weiter: () => void }) {
  const { einstellungen, vokabeln } = useDaten();
  const [laedt, setLaedt] = useState(false);
  const [fehler, setFehler] = useState<string | null>(null);

  const gespeichert = new Set(
    vokabeln.filter((v) => v.artikelId === a.id).map((v) => v.ausdruck),
  );

  async function erzeugen() {
    setLaedt(true);
    setFehler(null);
    try {
      const { eintraege } = await kiAnfrage<{ eintraege: WortschatzEintrag[] }>("wortschatz", {
        artikel: artikelDaten(a),
        niveau: einstellungen.niveau,
      });
      artikelAktualisieren(a.id, { wortschatz: eintraege });
    } catch (e) {
      setFehler((e as Error).message);
    } finally {
      setLaedt(false);
    }
  }

  const speichern = (e: WortschatzEintrag) =>
    vokabelSpeichern({ ...e, artikelId: a.id, artikelTitel: a.titel });

  if (!a.wortschatz) {
    return (
      <Karte className="space-y-4">
        <h2 className="text-lg font-semibold">Wichtige Wörter und Wendungen</h2>
        <p className="text-sm text-grau">
          8–10 Ausdrücke aus dem Text mit Erklärung, Beispielsatz und Synonym. Was du dir merken
          willst, speicherst du in deiner Lernliste.
        </p>
        {fehler && <Hinweis art="fehler">{fehler}</Hinweis>}
        {laedt ? (
          <Laden text="Wortschatz wird zusammengestellt …" />
        ) : (
          <div className="flex flex-wrap gap-2">
            <Knopf onClick={erzeugen}>Wortschatz anzeigen</Knopf>
            <Knopf variante="leise" onClick={weiter}>
              Überspringen
            </Knopf>
          </div>
        )}
      </Karte>
    );
  }

  const alleGespeichert = a.wortschatz.every((e) => gespeichert.has(e.ausdruck));

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-grau">
          {gespeichert.size} von {a.wortschatz.length} in deiner Lernliste
        </p>
        <Knopf
          variante="sekundaer"
          disabled={alleGespeichert}
          onClick={() => a.wortschatz!.forEach(speichern)}
        >
          {alleGespeichert ? "✓ Alle gespeichert" : "Alle zur Lernliste"}
        </Knopf>
      </div>
      <ul className="grid gap-3 sm:grid-cols-2">
        {a.wortschatz.map((e) => (
          <li key={e.ausdruck}>
            <Karte className="flex h-full flex-col gap-2 !p-4">
              <div className="flex items-baseline justify-between gap-2">
                <p className="font-serif text-lg font-semibold">{e.ausdruck}</p>
                <span className="text-xs text-grau">{e.wortart}</span>
              </div>
              <p className="text-sm">{e.erklaerung}</p>
              <p className="text-sm text-grau">
                <span className="font-medium text-tinte">Beispiel:</span> {e.beispielsatz}
              </p>
              <p className="text-sm text-grau">
                <span className="font-medium text-tinte">Synonym:</span> {e.synonym}
              </p>
              <p className="font-serif text-sm text-grau italic">Im Text: „{e.imText}“</p>
              <div className="mt-auto pt-2">
                {gespeichert.has(e.ausdruck) ? (
                  <span className="text-sm font-medium text-gut">✓ In der Lernliste</span>
                ) : (
                  <Knopf variante="leise" className="!px-2" onClick={() => speichern(e)}>
                    + Zur Lernliste
                  </Knopf>
                )}
              </div>
            </Karte>
          </li>
        ))}
      </ul>
      <div className="flex justify-end">
        <Knopf onClick={weiter}>Weiter: Zusammenfassung schreiben →</Knopf>
      </div>
    </div>
  );
}
