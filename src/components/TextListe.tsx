"use client";

import Link from "next/link";
import { artikelLoeschen, useDaten } from "@/lib/speicher";
import { artikelStatus, letztesNiveau } from "@/lib/status";
import { datumKurz } from "@/lib/text";
import { Abzeichen, Karte, KnopfLink } from "./ui";

export function TextListe() {
  const { artikel } = useDaten();

  if (artikel.length === 0) {
    return (
      <Karte className="text-center">
        <p className="font-serif text-xl">Noch keine Texte</p>
        <p className="mx-auto mt-2 max-w-md text-sm text-grau">
          Füge einen Artikel aus einer Zeitung ein (z. B. Der Standard, Die Presse, ORF) oder lass
          dir einen Übungstext zu einem Thema deiner Wahl erstellen.
        </p>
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
        {artikel.map((a) => {
          const status = artikelStatus(a);
          const niveau = letztesNiveau(a);
          return (
            <li key={a.id}>
              <Karte className="flex flex-col gap-3 !p-4 sm:flex-row sm:items-center">
                <Link href={`/text?id=${a.id}`} className="group min-w-0 flex-1">
                  <p className="truncate font-serif text-lg font-medium group-hover:text-akzent">
                    {a.titel || "Ohne Titel"}
                  </p>
                  <p className="mt-0.5 text-sm text-grau">
                    {a.istUebungstext ? "Übungstext" : a.quelle || "Ohne Quelle"}
                    {" · "}
                    bearbeitet {datumKurz(a.aktualisiertAm)}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    <Abzeichen art={status.art}>{status.text}</Abzeichen>
                    {niveau && <Abzeichen art="akzent">Niveau {niveau}</Abzeichen>}
                  </div>
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    if (confirm(`„${a.titel || "Ohne Titel"}“ mit allen Fassungen löschen?`))
                      artikelLoeschen(a.id);
                  }}
                  className="self-end text-xs text-grau hover:text-fehler sm:self-center"
                >
                  Löschen
                </button>
              </Karte>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
