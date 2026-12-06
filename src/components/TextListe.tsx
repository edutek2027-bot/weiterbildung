"use client";

import Link from "next/link";
import { artikelLoeschen, useDaten } from "@/lib/speicher";
import { artikelStatus, letztesNiveau } from "@/lib/status";
import { datumKurz } from "@/lib/text";
import { Abzeichen, BestaetigenKnopf, Karte, KnopfLink } from "./ui";

export function TextListe() {
  const { artikel } = useDaten();

  if (artikel.length === 0) {
    return (
      <Karte className="text-center">
        <p className="font-serif text-xl">Willkommen bei KlarText</p>
        <ol className="mx-auto mt-3 max-w-sm space-y-1 text-left text-sm text-grau">
          {[
            "Artikel einfügen – oder einen Übungstext erstellen lassen",
            "Verstehen prüfen und neue Wörter lernen",
            "Zusammenfassung schreiben, Korrektur bekommen, überarbeiten",
          ].map((schritt, i) => (
            <li
              key={schritt}
              className="anim-karte"
              style={{ "--verz": `${250 + i * 150}ms` } as React.CSSProperties}
            >
              {i + 1}. {schritt}
            </li>
          ))}
        </ol>
        <KnopfLink href="/neu" className="mt-5">
          Ersten Text beginnen
        </KnopfLink>
      </Karte>
    );
  }

  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between gap-4">
        <h2 className="text-lg font-semibold">Meine Texte</h2>
        <KnopfLink href="/neu">Neuer Text</KnopfLink>
      </div>
      <ul className="space-y-3">
        {artikel.map((a, i) => {
          const status = artikelStatus(a);
          const niveau = letztesNiveau(a);
          return (
            <li
              key={a.id}
              className="anim-karte"
              style={
                { "--verz": `${Math.min(i, 8) * 60}ms` } as React.CSSProperties
              }
            >
              <Karte className="flex flex-col gap-3 !p-4 sm:flex-row sm:items-center">
                <Link
                  href={`/text?id=${a.id}`}
                  className="group min-w-0 flex-1"
                >
                  <p className="truncate font-serif text-lg font-medium group-hover:text-akzent">
                    {a.titel || "Ohne Titel"}
                  </p>
                  <p className="mt-0.5 text-sm text-grau">
                    {a.istUebungstext
                      ? "Übungstext"
                      : a.quelle || "Ohne Quelle"}
                    {" · "}
                    bearbeitet {datumKurz(a.aktualisiertAm)}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    <Abzeichen art={status.art}>{status.text}</Abzeichen>
                    {niveau && (
                      <Abzeichen art="akzent">Niveau {niveau}</Abzeichen>
                    )}
                  </div>
                </Link>
                <BestaetigenKnopf
                  variante="leise"
                  className="self-end !text-grau sm:self-center"
                  frage="Mit allen Fassungen löschen?"
                  onJa={() => artikelLoeschen(a.id)}
                >
                  Löschen
                </BestaetigenKnopf>
              </Karte>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
