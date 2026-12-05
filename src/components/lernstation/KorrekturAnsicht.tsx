"use client";

import type { ReactNode } from "react";
import {
  FEHLERTYP_NAMEN,
  FEHLERTYPEN,
  type Korrektur,
  type SatzAnalyse,
} from "@/lib/schemas";
import { Abzeichen, cx, Karte } from "../ui";

const BEWERTUNG: Record<
  SatzAnalyse["bewertung"],
  { name: string; art: "gut" | "info" | "warn" | "fehler"; rand: string }
> = {
  korrekt: { name: "korrekt", art: "gut", rand: "border-gut" },
  teilweise: { name: "teilweise / ungenau", art: "warn", rand: "border-warn" },
  fehler: { name: "inhaltlicher Fehler", art: "fehler", rand: "border-fehler" },
  eigener_schluss: { name: "eigene Schlussfolgerung", art: "warn", rand: "border-warn" },
  bitte_pruefen: { name: "bitte prüfen", art: "info", rand: "border-info" },
};

const WICHTIGKEIT = {
  hauptaussage: { name: "Hauptaussage", art: "fehler" as const },
  wichtig: { name: "wichtig", art: "warn" as const },
  nebensache: { name: "Nebensache", art: "neutral" as const },
};

const STIL_NAMEN = {
  sachlichkeit: "Sachlichkeit",
  wiederholungen: "Wiederholungen",
  abkuerzungen: "Abkürzungen",
  indirekte_rede: "Indirekte Rede",
  sonstiges: "Sonstiges",
};

function Abschnitt({
  nr,
  titel,
  children,
  rechts,
}: {
  nr: number;
  titel: string;
  children: ReactNode;
  rechts?: ReactNode;
}) {
  return (
    <Karte>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h3 className="flex items-center gap-2 text-lg font-semibold">
          <span className="grid size-7 place-items-center rounded-full bg-akzent-hell text-sm text-akzent">
            {nr}
          </span>
          {titel}
        </h3>
        {rechts}
      </div>
      {children}
    </Karte>
  );
}

function Zitat({ children }: { children: ReactNode }) {
  return (
    <span className="font-serif text-grau italic">
      „{children}“
    </span>
  );
}

export function KorrekturAnsicht({ k }: { k: Korrektur }) {
  const zaehler = k.inhalt.saetze.reduce(
    (acc, s) => ({ ...acc, [s.bewertung]: (acc[s.bewertung] ?? 0) + 1 }),
    {} as Record<string, number>,
  );
  const gruppen = FEHLERTYPEN.map((typ) => ({
    typ,
    fehler: k.sprache.filter((f) => f.typ === typ),
  })).filter((g) => g.fehler.length > 0);

  const einleitung = k.aufbau.einleitung;

  return (
    <div className="space-y-4">
      {/* 1. Gesamteindruck */}
      <Abschnitt
        nr={1}
        titel="Gesamteindruck"
        rechts={
          <span className="rounded-lg bg-akzent px-3 py-1 text-sm font-semibold text-white">
            Niveau {k.niveau}
          </span>
        }
      >
        <p className="leading-relaxed">{k.gesamteindruck}</p>
        <p className="mt-3 text-sm text-grau">
          <span className="font-medium text-tinte">Warum {k.niveau}?</span> {k.niveauBegruendung}
        </p>
        {k.vergleichMitVorfassung && (
          <div className="mt-4 rounded-lg bg-gut-hell p-3 text-sm">
            <p className="font-medium text-gut">Im Vergleich zur vorigen Fassung</p>
            <p className="mt-1">{k.vergleichMitVorfassung}</p>
          </div>
        )}
      </Abschnitt>

      {/* 2. Inhalt */}
      <Abschnitt nr={2} titel="Inhalt – Satz für Satz">
        <div className="mb-4 flex flex-wrap gap-2">
          {Object.entries(BEWERTUNG).map(([key, b]) =>
            zaehler[key] ? (
              <Abzeichen key={key} art={b.art}>
                {zaehler[key]}× {b.name}
              </Abzeichen>
            ) : null,
          )}
        </div>
        <ol className="space-y-3">
          {k.inhalt.saetze.map((s, i) => {
            const b = BEWERTUNG[s.bewertung];
            return (
              <li key={i} className={cx("border-l-4 py-1 pl-3", b.rand)}>
                <p className="text-[0.95rem]">{s.satz}</p>
                <div className="mt-1.5 flex flex-wrap items-start gap-2 text-sm">
                  <Abzeichen art={b.art}>{b.name}</Abzeichen>
                  <span className="text-tinte/85">{s.kommentar}</span>
                </div>
                {s.stelleImArtikel && (
                  <p className="mt-1 text-sm">
                    <span className="text-xs text-grau">Im Artikel: </span>
                    <Zitat>{s.stelleImArtikel}</Zitat>
                  </p>
                )}
              </li>
            );
          })}
        </ol>

        {k.inhalt.fehlend.length > 0 && (
          <div className="mt-6">
            <h4 className="mb-2 font-semibold">Was fehlt?</h4>
            <ul className="space-y-2">
              {k.inhalt.fehlend.map((f, i) => (
                <li key={i} className="rounded-lg bg-papier p-3 text-sm">
                  <div className="flex flex-wrap items-center gap-2">
                    <Abzeichen art={WICHTIGKEIT[f.wichtigkeit].art}>
                      {WICHTIGKEIT[f.wichtigkeit].name}
                    </Abzeichen>
                    <span className="font-medium">{f.punkt}</span>
                  </div>
                  {f.stelleImArtikel && (
                    <p className="mt-1">
                      <Zitat>{f.stelleImArtikel}</Zitat>
                    </p>
                  )}
                </li>
              ))}
            </ul>
          </div>
        )}
      </Abschnitt>

      {/* 3. Aufbau */}
      <Abschnitt nr={3} titel="Aufbau">
        <h4 className="mb-2 text-sm font-semibold">Einleitungssatz</h4>
        <div className="flex flex-wrap gap-2">
          {(
            [
              ["Titel", einleitung.titel],
              ["Quelle", einleitung.quelle],
              ["Autor:in", einleitung.autorIn],
              ["Datum", einleitung.datum],
              ["Kernaussage", einleitung.kernaussage],
            ] as const
          ).map(([name, ok]) => (
            <Abzeichen key={name} art={ok ? "gut" : "fehler"}>
              {ok ? "✓" : "✗"} {name}
            </Abzeichen>
          ))}
        </div>
        <p className="mt-2 text-sm">{einleitung.kommentar}</p>
        <dl className="mt-4 space-y-3 text-sm">
          <div>
            <dt className="font-semibold">Reihenfolge</dt>
            <dd className="mt-0.5">{k.aufbau.reihenfolge}</dd>
          </div>
          <div>
            <dt className="font-semibold">Schluss</dt>
            <dd className="mt-0.5">{k.aufbau.schluss}</dd>
          </div>
        </dl>
      </Abschnitt>

      {/* 4. Sprache */}
      <Abschnitt
        nr={4}
        titel="Sprache"
        rechts={<Abzeichen>{k.sprache.length} Stellen</Abzeichen>}
      >
        {gruppen.length === 0 ? (
          <p className="text-sm text-gut">Keine Sprachfehler gefunden – sehr gut!</p>
        ) : (
          <div className="space-y-5">
            {gruppen.map((g) => (
              <div key={g.typ}>
                <h4 className="mb-2 flex items-center gap-2 text-sm font-semibold">
                  {FEHLERTYP_NAMEN[g.typ]}
                  <span className="font-normal text-grau">({g.fehler.length})</span>
                </h4>
                {/* Tabelle ab Tablet, Karten am Handy */}
                <div className="hidden overflow-hidden rounded-lg border border-linie sm:block">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-papier text-xs text-grau">
                      <tr>
                        <th className="w-1/3 px-3 py-2 font-medium">Originalstelle</th>
                        <th className="w-1/3 px-3 py-2 font-medium">Korrektur</th>
                        <th className="px-3 py-2 font-medium">Regel</th>
                      </tr>
                    </thead>
                    <tbody>
                      {g.fehler.map((f, i) => (
                        <tr key={i} className="border-t border-linie align-top">
                          <td className="px-3 py-2 text-fehler line-through decoration-fehler/40">
                            {f.original}
                          </td>
                          <td className="px-3 py-2 font-medium text-gut">{f.korrektur}</td>
                          <td className="px-3 py-2 text-tinte/85">{f.regel}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <ul className="space-y-2 sm:hidden">
                  {g.fehler.map((f, i) => (
                    <li key={i} className="rounded-lg border border-linie p-3 text-sm">
                      <p className="text-fehler line-through decoration-fehler/40">{f.original}</p>
                      <p className="font-medium text-gut">→ {f.korrektur}</p>
                      <p className="mt-1 text-xs text-tinte/80">{f.regel}</p>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}
      </Abschnitt>

      {/* 5. Stil */}
      <Abschnitt nr={5} titel="Stil">
        {k.stil.length === 0 ? (
          <p className="text-sm text-gut">Stilistisch passt alles.</p>
        ) : (
          <ul className="space-y-3">
            {k.stil.map((s, i) => (
              <li key={i} className="text-sm">
                <Abzeichen>{STIL_NAMEN[s.aspekt]}</Abzeichen>
                <p className="mt-1">{s.hinweis}</p>
                {s.beispiel && (
                  <p className="mt-1 text-grau">
                    <Zitat>{s.beispiel}</Zitat>
                    {s.verbesserung && (
                      <>
                        {" "}
                        → <span className="font-medium text-gut">{s.verbesserung}</span>
                      </>
                    )}
                  </p>
                )}
              </li>
            ))}
          </ul>
        )}
      </Abschnitt>

      {/* 6. Lob */}
      <Abschnitt nr={6} titel="Das gelingt dir schon gut">
        <ul className="space-y-2">
          {k.lob.map((l, i) => (
            <li key={i} className="flex gap-2 text-sm">
              <span className="text-gut">★</span>
              {l}
            </li>
          ))}
        </ul>
      </Abschnitt>

      {/* 7. Lernziele */}
      <Abschnitt nr={7} titel="Deine drei Lernziele">
        <ol className="space-y-2">
          {k.lernziele.slice(0, 3).map((z, i) => (
            <li key={i} className="flex gap-3 rounded-lg bg-akzent-hell p-3 text-sm">
              <span className="font-semibold text-akzent">{i + 1}.</span>
              {z}
            </li>
          ))}
        </ol>
      </Abschnitt>
    </div>
  );
}
