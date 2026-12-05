"use client";

import { useState } from "react";
import { useDaten } from "@/lib/speicher";
import { kiAnfrage } from "@/lib/ki";
import type { Frage } from "@/lib/schemas";
import { artikelAktualisieren } from "@/lib/speicher";
import type { Antwort, Artikel } from "@/lib/typen";
import { Abzeichen, cx, EINGABE, Hinweis, Karte, Knopf, Laden } from "../ui";
import { artikelDaten } from "./gemeinsam";

export function Verstehen({ a, weiter }: { a: Artikel; weiter: () => void }) {
  const { einstellungen } = useDaten();
  const [laedt, setLaedt] = useState(false);
  const [fehler, setFehler] = useState<string | null>(null);

  async function erzeugen() {
    setLaedt(true);
    setFehler(null);
    try {
      const { fragen } = await kiAnfrage<{ fragen: Frage[] }>("fragen", {
        artikel: artikelDaten(a),
        niveau: einstellungen.niveau,
      });
      artikelAktualisieren(a.id, { fragen, antworten: {} });
    } catch (e) {
      setFehler((e as Error).message);
    } finally {
      setLaedt(false);
    }
  }

  function antworten(i: number, antwort: Antwort) {
    artikelAktualisieren(a.id, { antworten: { ...a.antworten, [i]: antwort } });
  }

  if (!a.fragen) {
    return (
      <Karte className="space-y-4">
        <h2 className="text-lg font-semibold">Hast du alles verstanden?</h2>
        <p className="text-sm text-grau">
          Fünf Fragen zum Text – Aussagen „richtig oder falsch?“ und offene Fragen. So merkst du,
          ob du die wichtigsten Informationen richtig erfasst hast, bevor du zusammenfasst.
        </p>
        {fehler && <Hinweis art="fehler">{fehler}</Hinweis>}
        {laedt ? (
          <Laden text="Fragen werden erstellt …" />
        ) : (
          <div className="flex flex-wrap gap-2">
            <Knopf onClick={erzeugen}>Fragen erstellen</Knopf>
            <Knopf variante="leise" onClick={weiter}>
              Überspringen
            </Knopf>
          </div>
        )}
      </Karte>
    );
  }

  const rf = a.fragen
    .map((f, i) => ({ f, i }))
    .filter(({ f }) => f.typ === "richtig_falsch");
  const beantwortet = rf.filter(({ i }) => a.antworten[i] !== undefined);
  const richtig = beantwortet.filter(({ f, i }) => a.antworten[i]?.wert === f.richtig);

  return (
    <div className="space-y-4">
      {beantwortet.length === rf.length && rf.length > 0 && (
        <Hinweis art={richtig.length === rf.length ? "gut" : "info"}>
          {richtig.length} von {rf.length} Richtig-/Falsch-Aussagen richtig eingeschätzt.
        </Hinweis>
      )}
      <ol className="space-y-4">
        {a.fragen.map((f, i) => (
          <li key={i}>
            <FrageKarte nr={i + 1} frage={f} antwort={a.antworten[i]} setAntwort={(x) => antworten(i, x)} />
          </li>
        ))}
      </ol>
      <div className="flex flex-wrap justify-between gap-2">
        <Knopf variante="leise" onClick={erzeugen} disabled={laedt}>
          {laedt ? "Wird erstellt …" : "Neue Fragen erstellen"}
        </Knopf>
        <Knopf onClick={weiter}>Weiter: Wortschatz →</Knopf>
      </div>
      {fehler && <Hinweis art="fehler">{fehler}</Hinweis>}
    </div>
  );
}

function FrageKarte({
  nr,
  frage: f,
  antwort,
  setAntwort,
}: {
  nr: number;
  frage: Frage;
  antwort: Antwort | undefined;
  setAntwort: (a: Antwort) => void;
}) {
  const [text, setText] = useState(typeof antwort?.wert === "string" ? antwort.wert : "");
  const aufgeloest = antwort?.aufgeloest ?? false;

  return (
    <Karte className="space-y-3">
      <div className="flex items-start justify-between gap-3">
        <p className="font-medium">
          <span className="mr-2 text-grau">{nr}.</span>
          {f.frage}
        </p>
        <Abzeichen>{f.typ === "richtig_falsch" ? "richtig / falsch" : "offene Frage"}</Abzeichen>
      </div>

      {f.typ === "richtig_falsch" ? (
        <div className="flex gap-2">
          {[true, false].map((wert) => {
            const gewaehlt = antwort?.wert === wert;
            const korrekt = f.richtig === wert;
            return (
              <button
                key={String(wert)}
                disabled={aufgeloest}
                onClick={() => setAntwort({ wert, aufgeloest: true })}
                className={cx(
                  "min-h-11 flex-1 rounded-lg border px-4 py-2 text-sm font-medium transition-colors sm:flex-none sm:min-w-28",
                  !aufgeloest && "border-linie hover:border-akzent",
                  aufgeloest && korrekt && "border-gut bg-gut-hell text-gut",
                  aufgeloest && gewaehlt && !korrekt && "border-fehler bg-fehler-hell text-fehler",
                  aufgeloest && !gewaehlt && !korrekt && "border-linie opacity-50",
                )}
              >
                {wert ? "Richtig" : "Falsch"}
              </button>
            );
          })}
        </div>
      ) : (
        <div className="space-y-2">
          <textarea
            className={cx(EINGABE, "min-h-20")}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Deine Antwort (optional) …"
            disabled={aufgeloest}
          />
          {!aufgeloest && (
            <Knopf variante="sekundaer" onClick={() => setAntwort({ wert: text, aufgeloest: true })}>
              Auflösung zeigen
            </Knopf>
          )}
        </div>
      )}

      {aufgeloest && (
        <div className="space-y-2 rounded-lg bg-papier p-3 text-sm">
          {f.typ === "richtig_falsch" ? (
            <p className={cx("font-medium", antwort?.wert === f.richtig ? "text-gut" : "text-fehler")}>
              {antwort?.wert === f.richtig ? "✓ Gut erkannt!" : "✗ Nicht ganz."} Die Aussage ist{" "}
              {f.richtig ? "richtig" : "falsch"}.
            </p>
          ) : (
            <p>
              <span className="font-medium">Mögliche Antwort:</span> {f.musterantwort}
            </p>
          )}
          <p className="text-tinte/85">{f.erklaerung}</p>
          {f.textstelle && (
            <blockquote className="border-l-2 border-akzent pl-3 font-serif text-grau italic">
              „{f.textstelle}“
            </blockquote>
          )}
        </div>
      )}
    </Karte>
  );
}
