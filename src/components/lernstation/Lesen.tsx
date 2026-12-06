"use client";

import { useState } from "react";
import { artikelAktualisieren } from "@/lib/speicher";
import { woerterZaehlen } from "@/lib/text";
import type { Artikel } from "@/lib/typen";
import { EINGABE, Feld, Hinweis, Karte, Knopf } from "../ui";
import { ArtikelText } from "./ArtikelText";

export function Lesen({ a, weiter }: { a: Artikel; weiter: () => void }) {
  const [bearbeiten, setBearbeiten] = useState(false);
  const woerter = woerterZaehlen(a.inhalt);

  return (
    <div className="space-y-4">
      <Karte>
        <dl className="mb-5 grid grid-cols-2 gap-x-4 gap-y-2 border-b border-linie pb-4 text-sm sm:grid-cols-4">
          {(
            [
              ["Quelle", a.quelle],
              ["Autor:in", a.autorIn],
              ["Datum", a.datum],
              ["Länge", `${woerter} Wörter`],
            ] as const
          ).map(([k, v]) => (
            <div key={k}>
              <dt className="text-xs text-grau">{k}</dt>
              <dd className="font-medium">{v || "–"}</dd>
            </div>
          ))}
        </dl>
        {a.link && (
          <p className="-mt-2 mb-5 text-sm">
            <a
              href={a.link}
              target="_blank"
              rel="noopener noreferrer"
              className="text-akzent underline-offset-2 hover:underline"
            >
              Originalartikel öffnen ↗
            </a>
          </p>
        )}
        {a.istUebungstext && (
          <Hinweis art="warn" className="mb-5">
            Dies ist ein <strong>fiktiver Übungstext</strong>, von einer KI geschrieben
            {a.textNiveau ? ` (Niveau ${a.textNiveau})` : ""}. Personen und Zahlen sind erfunden.
          </Hinweis>
        )}
        <ArtikelText text={a.inhalt} />
      </Karte>

      {bearbeiten ? (
        <AngabenBearbeiten a={a} fertig={() => setBearbeiten(false)} />
      ) : (
        <button
          className="text-sm text-grau underline-offset-2 hover:text-akzent hover:underline"
          onClick={() => setBearbeiten(true)}
        >
          Titel, Quelle, Autor:in oder Datum korrigieren
        </button>
      )}

      <div className="flex justify-end">
        <Knopf onClick={weiter}>Weiter: Verständnisfragen →</Knopf>
      </div>
    </div>
  );
}

function AngabenBearbeiten({ a, fertig }: { a: Artikel; fertig: () => void }) {
  const [w, setW] = useState({
    titel: a.titel,
    quelle: a.quelle,
    autorIn: a.autorIn,
    datum: a.datum,
  });
  const feld = (k: keyof typeof w, label: string) => (
    <Feld label={label}>
      <input className={EINGABE} value={w[k]} onChange={(e) => setW({ ...w, [k]: e.target.value })} />
    </Feld>
  );
  return (
    <Karte className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        {feld("titel", "Titel")}
        {feld("quelle", "Quelle")}
        {feld("autorIn", "Autor:in")}
        {feld("datum", "Datum")}
      </div>
      <div className="flex gap-2">
        <Knopf
          onClick={() => {
            artikelAktualisieren(a.id, w);
            fertig();
          }}
        >
          Speichern
        </Knopf>
        <Knopf variante="leise" onClick={fertig}>
          Abbrechen
        </Knopf>
      </div>
    </Karte>
  );
}
