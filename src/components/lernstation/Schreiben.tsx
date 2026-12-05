"use client";

import { useMemo, useState } from "react";
import { checkliste } from "@/lib/checkliste";
import { kiAnfrage } from "@/lib/ki";
import type { Korrektur } from "@/lib/schemas";
import { artikelAktualisieren, useDaten } from "@/lib/speicher";
import { woerterZaehlen, ziellaenge } from "@/lib/text";
import type { Artikel, Fassung } from "@/lib/typen";
import { cx, EINGABE, Hinweis, Karte, Knopf } from "../ui";
import { ArtikelText } from "./ArtikelText";
import { artikelDaten } from "./gemeinsam";

export function Schreiben({ a, eingereicht }: { a: Artikel; eingereicht: () => void }) {
  const { einstellungen } = useDaten();
  const letzte = a.fassungen.at(-1) ?? null;
  const istUeberarbeitung = letzte !== null;

  // Bei der Überarbeitung startet man mit der letzten Fassung
  const [text, setText] = useState(() => a.entwurf || letzte?.text || "");
  const [laedt, setLaedt] = useState(false);
  const [fehler, setFehler] = useState<string | null>(null);
  const [artikelOffen, setArtikelOffen] = useState(false);

  const original = woerterZaehlen(a.inhalt);
  const ziel = ziellaenge(original);
  const woerter = woerterZaehlen(text);
  const punkte = useMemo(() => checkliste(text, a), [text, a]);

  function aendern(neu: string) {
    setText(neu);
    artikelAktualisieren(a.id, { entwurf: neu });
  }

  async function einreichen() {
    if (woerter < 30) return setFehler("Bitte schreib mindestens 30 Wörter.");
    if (letzte && text.trim() === letzte.text.trim())
      return setFehler("Der Text ist unverändert. Bitte überarbeite ihn zuerst.");
    setFehler(null);
    setLaedt(true);
    try {
      const korrektur = await kiAnfrage<Korrektur>("korrektur", {
        artikel: artikelDaten(a),
        niveau: einstellungen.niveau,
        zusammenfassung: text.trim(),
        vorfassung: letzte?.text ?? null,
        vorigeLernziele: letzte?.korrektur?.lernziele ?? null,
      });
      const fassung: Fassung = {
        nr: a.fassungen.length + 1,
        text: text.trim(),
        eingereichtAm: new Date().toISOString(),
        woerter,
        korrektur,
      };
      artikelAktualisieren(a.id, { fassungen: [...a.fassungen, fassung], entwurf: "" });
      eingereicht();
    } catch (e) {
      setFehler((e as Error).message);
    } finally {
      setLaedt(false);
    }
  }

  const anteil = Math.min(100, (woerter / (ziel.max * 1.3)) * 100);
  const imZiel = woerter >= ziel.min && woerter <= ziel.max;

  return (
    <div className="space-y-4">
      {istUeberarbeitung && letzte?.korrektur && (
        <Hinweis art="info" titel={`Überarbeitung von Fassung ${letzte.nr} – deine Lernziele:`}>
          <ul className="mt-1 list-disc space-y-0.5 pl-5">
            {letzte.korrektur.lernziele.map((z) => (
              <li key={z}>{z}</li>
            ))}
          </ul>
        </Hinweis>
      )}

      <div className="grid gap-4 lg:grid-cols-[1fr_280px]">
        <div className="space-y-3">
          <Karte className="!p-3 sm:!p-4">
            <label htmlFor="zusammenfassung" className="sr-only">
              Deine Zusammenfassung
            </label>
            <textarea
              id="zusammenfassung"
              className={cx(EINGABE, "min-h-80 border-0 !p-1 leading-relaxed focus:ring-0")}
              value={text}
              onChange={(e) => aendern(e.target.value)}
              placeholder={`Im Artikel „${a.titel}“${a.quelle ? `, erschienen in ${a.quelle}` : ""}${a.datum ? ` am ${a.datum}` : ""}, geht es um …`}
              disabled={laedt}
              spellCheck={false}
            />
            {/* Wortzähler mit Zielbereich */}
            <div className="mt-2 border-t border-linie pt-3">
              <div className="flex items-baseline justify-between text-sm">
                <span className={cx("font-medium", imZiel ? "text-gut" : "text-tinte")}>
                  {woerter} Wörter
                </span>
                <span className="text-grau">
                  Ziel: {ziel.min}–{ziel.max} Wörter (¼–⅓ von {original})
                </span>
              </div>
              <div className="relative mt-2 h-2 rounded-full bg-papier">
                <div
                  className="absolute inset-y-0 rounded-full bg-gut-hell"
                  style={{
                    left: `${(ziel.min / (ziel.max * 1.3)) * 100}%`,
                    width: `${((ziel.max - ziel.min) / (ziel.max * 1.3)) * 100}%`,
                  }}
                />
                <div
                  className={cx(
                    "absolute inset-y-0 left-0 rounded-full transition-all",
                    imZiel ? "bg-gut" : woerter > ziel.max ? "bg-warn" : "bg-akzent",
                  )}
                  style={{ width: `${anteil}%`, opacity: 0.85 }}
                />
              </div>
            </div>
          </Karte>

          <button
            className="text-sm text-akzent hover:underline"
            onClick={() => setArtikelOffen(!artikelOffen)}
          >
            {artikelOffen ? "Artikel ausblenden ▲" : "Artikel zum Nachlesen einblenden ▼"}
          </button>
          {artikelOffen && (
            <Karte className="max-h-96 overflow-y-auto">
              <ArtikelText text={a.inhalt} klein />
            </Karte>
          )}
        </div>

        {/* Checkliste */}
        <aside className="lg:sticky lg:top-20 lg:self-start">
          <Karte className="!p-4">
            <h2 className="font-semibold">Checkliste</h2>
            <ul className="mt-3 space-y-3">
              {punkte.map((p) => (
                <li key={p.titel} className="text-sm">
                  <div className="flex items-start gap-2">
                    <span
                      aria-hidden
                      className={cx(
                        "mt-0.5 grid size-5 shrink-0 place-items-center rounded-full text-[11px] font-bold",
                        p.pruefung.status === "ok" && "bg-gut-hell text-gut",
                        p.pruefung.status === "hinweis" && "bg-warn-hell text-warn",
                        p.pruefung.status === "offen" && "bg-papier text-grau",
                      )}
                    >
                      {p.pruefung.status === "ok" ? "✓" : p.pruefung.status === "hinweis" ? "!" : "·"}
                    </span>
                    <div>
                      <p className="font-medium">{p.titel}</p>
                      <p className="text-xs text-grau">{p.tipp}</p>
                      {p.pruefung.text && (
                        <p
                          className={cx(
                            "mt-1 text-xs",
                            p.pruefung.status === "ok" ? "text-gut" : "text-warn",
                          )}
                        >
                          {p.pruefung.text}
                        </p>
                      )}
                    </div>
                  </div>
                </li>
              ))}
            </ul>
            <p className="mt-4 text-[11px] leading-snug text-grau">
              Automatische Hinweise ohne Gewähr – die genaue Prüfung macht die Korrektur.
            </p>
          </Karte>
        </aside>
      </div>

      {fehler && <Hinweis art="fehler">{fehler}</Hinweis>}

      {laedt ? (
        <Karte className="flex items-center gap-3 text-sm text-grau">
          <span className="size-5 animate-spin rounded-full border-2 border-linie border-t-akzent" />
          Deine Zusammenfassung wird Satz für Satz mit dem Artikel verglichen. Das dauert etwa
          30–90 Sekunden …
        </Karte>
      ) : (
        <div className="flex justify-end">
          <Knopf onClick={einreichen} disabled={woerter === 0}>
            {istUeberarbeitung ? "Überarbeitung einreichen" : "Zur Korrektur einreichen"}
          </Knopf>
        </div>
      )}
    </div>
  );
}
