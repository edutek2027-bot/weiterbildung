"use client";

import { useState } from "react";
import { kiAnfrage } from "@/lib/ki";
import type { Musterfassung } from "@/lib/schemas";
import { artikelAktualisieren, useDaten } from "@/lib/speicher";
import { datumLang } from "@/lib/text";
import type { Artikel } from "@/lib/typen";
import { cx, Hinweis, Karte, Knopf, Laden } from "../ui";
import { ArtikelText } from "./ArtikelText";
import { artikelDaten } from "./gemeinsam";
import { KorrekturAnsicht } from "./KorrekturAnsicht";

export function KorrekturSchritt({
  a,
  ueberarbeiten,
}: {
  a: Artikel;
  ueberarbeiten: () => void;
}) {
  const [ansicht, setAnsicht] = useState<number | "vergleich">(a.fassungen.length - 1);
  const fassung = typeof ansicht === "number" ? a.fassungen[ansicht] : null;

  return (
    <div className="space-y-4">
      {/* Fassungen wählen */}
      <div className="flex flex-wrap gap-2">
        {a.fassungen.map((f, i) => (
          <button
            key={f.nr}
            onClick={() => setAnsicht(i)}
            className={cx(
              "rounded-full border px-3 py-1.5 text-sm",
              ansicht === i ? "border-akzent bg-akzent text-white" : "border-linie bg-karte",
            )}
          >
            Fassung {f.nr}
            {f.korrektur && ` · ${f.korrektur.niveau}`}
          </button>
        ))}
        {a.fassungen.length > 1 && (
          <button
            onClick={() => setAnsicht("vergleich")}
            className={cx(
              "rounded-full border px-3 py-1.5 text-sm",
              ansicht === "vergleich"
                ? "border-akzent bg-akzent text-white"
                : "border-linie bg-karte",
            )}
          >
            Fassungen vergleichen
          </button>
        )}
      </div>

      {ansicht === "vergleich" ? (
        <FassungsVergleich a={a} />
      ) : (
        fassung && (
          <>
            <Karte>
              <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="font-semibold">Deine Fassung {fassung.nr}</h2>
                <span className="text-xs text-grau">
                  {datumLang(fassung.eingereichtAm)} · {fassung.woerter} Wörter
                </span>
              </div>
              <p className="leading-relaxed whitespace-pre-line">{fassung.text}</p>
            </Karte>
            {fassung.korrektur ? (
              <KorrekturAnsicht k={fassung.korrektur} />
            ) : (
              <Hinweis art="warn">Zu dieser Fassung gibt es keine Korrektur.</Hinweis>
            )}
          </>
        )
      )}

      <Karte className="flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="font-semibold">Jetzt bist du dran</p>
          <p className="text-sm text-grau">
            Überarbeite deinen Text mit Hilfe der Korrektur und reiche ihn erneut ein.
          </p>
        </div>
        <Knopf onClick={ueberarbeiten}>Text überarbeiten</Knopf>
      </Karte>

      <MusterfassungBereich a={a} />
    </div>
  );
}

function FassungsVergleich({ a }: { a: Artikel }) {
  const [links, setLinks] = useState(Math.max(0, a.fassungen.length - 2));
  const rechts = a.fassungen.length - 1;
  const auswahl = (wert: number, setzen: (n: number) => void) => (
    <select
      value={wert}
      onChange={(e) => setzen(Number(e.target.value))}
      className="rounded-md border border-linie bg-karte px-2 py-1 text-sm"
    >
      {a.fassungen.map((f, i) => (
        <option key={f.nr} value={i}>
          Fassung {f.nr}
        </option>
      ))}
    </select>
  );
  return (
    <div className="grid gap-4 md:grid-cols-2">
      {[links, rechts].map((i, spalte) => {
        const f = a.fassungen[i];
        return (
          <Karte key={spalte}>
            <div className="mb-3 flex items-center justify-between gap-2">
              {spalte === 0 ? auswahl(links, setLinks) : <span className="font-semibold">Fassung {f.nr} (neueste)</span>}
              <span className="text-xs text-grau">
                {f.woerter} Wörter{f.korrektur && ` · ${f.korrektur.niveau} · ${f.korrektur.sprache.length} Sprachfehler`}
              </span>
            </div>
            <p className="text-sm leading-relaxed whitespace-pre-line">{f.text}</p>
          </Karte>
        );
      })}
    </div>
  );
}

function MusterfassungBereich({ a }: { a: Artikel }) {
  const { einstellungen } = useDaten();
  const [laedt, setLaedt] = useState(false);
  const [fehler, setFehler] = useState<string | null>(null);
  const [offen, setOffen] = useState(false);
  const freigeschaltet = a.fassungen.length >= 2;

  async function erzeugen() {
    setLaedt(true);
    setFehler(null);
    try {
      const m = await kiAnfrage<Musterfassung>("musterfassung", {
        artikel: artikelDaten(a),
        niveau: einstellungen.niveau,
        letzteFassung: a.fassungen.at(-1)!.text,
      });
      artikelAktualisieren(a.id, { musterfassung: m });
      setOffen(true);
    } catch (e) {
      setFehler((e as Error).message);
    } finally {
      setLaedt(false);
    }
  }

  if (!freigeschaltet) {
    return (
      <Karte className="border-dashed text-sm text-grau">
        <p className="font-semibold text-tinte">🔒 Musterfassung</p>
        <p className="mt-1">
          Die Musterfassung wird nach deiner ersten Überarbeitung freigeschaltet. So lernst du
          mehr, weil du zuerst selbst verbesserst.
        </p>
      </Karte>
    );
  }

  return (
    <Karte className="space-y-3">
      <h2 className="font-semibold">Musterfassung</h2>
      {!a.musterfassung ? (
        <>
          <p className="text-sm text-grau">
            Vergleiche deine Überarbeitung mit einer Musterzusammenfassung.
          </p>
          {fehler && <Hinweis art="fehler">{fehler}</Hinweis>}
          {laedt ? (
            <Laden text="Musterfassung wird geschrieben …" />
          ) : (
            <Knopf variante="sekundaer" onClick={erzeugen}>
              Musterfassung anzeigen
            </Knopf>
          )}
        </>
      ) : offen ? (
        <>
          <div className="rounded-lg bg-papier p-4">
            <ArtikelText text={a.musterfassung.musterfassung} klein />
          </div>
          <ul className="list-disc space-y-1 pl-5 text-sm">
            {a.musterfassung.hinweise.map((h, i) => (
              <li key={i}>{h}</li>
            ))}
          </ul>
          <Knopf variante="leise" onClick={() => setOffen(false)}>
            Ausblenden
          </Knopf>
        </>
      ) : (
        <Knopf variante="sekundaer" onClick={() => setOffen(true)}>
          Musterfassung anzeigen
        </Knopf>
      )}
    </Karte>
  );
}
