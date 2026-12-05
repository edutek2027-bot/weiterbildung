"use client";

import Link from "next/link";
import { useState } from "react";
import { useDaten, vokabelAktualisieren, vokabelLoeschen } from "@/lib/speicher";
import { cx, EINGABE, Karte, KnopfLink } from "./ui";

type Filter = "alle" | "offen" | "gelernt";

export function Lernliste() {
  const { vokabeln } = useDaten();
  const [filter, setFilter] = useState<Filter>("offen");
  const [suche, setSuche] = useState("");
  const [abfragen, setAbfragen] = useState(false);
  const [aufgedeckt, setAufgedeckt] = useState<Set<string>>(new Set());

  if (vokabeln.length === 0) {
    return (
      <Karte className="text-center">
        <p className="font-serif text-xl">Deine Lernliste ist noch leer</p>
        <p className="mx-auto mt-2 max-w-md text-sm text-grau">
          Im Schritt „Wortschatz“ eines Textes kannst du Wörter und Wendungen hier speichern.
        </p>
        <KnopfLink href="/" variante="sekundaer" className="mt-5">
          Zu meinen Texten
        </KnopfLink>
      </Karte>
    );
  }

  const q = suche.trim().toLowerCase();
  const liste = vokabeln
    .filter((v) => (filter === "alle" ? true : filter === "gelernt" ? v.gelernt : !v.gelernt))
    .filter(
      (v) => !q || v.ausdruck.toLowerCase().includes(q) || v.erklaerung.toLowerCase().includes(q),
    );
  const anzahl = {
    alle: vokabeln.length,
    offen: vokabeln.filter((v) => !v.gelernt).length,
    gelernt: vokabeln.filter((v) => v.gelernt).length,
  };

  const umschalten = (id: string) =>
    setAufgedeckt((s) => {
      const n = new Set(s);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="inline-flex rounded-lg border border-linie bg-karte p-1">
          {(["offen", "gelernt", "alle"] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={cx(
                "rounded-md px-3 py-1.5 text-sm",
                filter === f ? "bg-akzent text-white" : "text-grau hover:text-tinte",
              )}
            >
              {f === "offen" ? "Zu lernen" : f === "gelernt" ? "Gelernt" : "Alle"} ({anzahl[f]})
            </button>
          ))}
        </div>
        <input
          className={cx(EINGABE, "sm:max-w-56")}
          placeholder="Suchen …"
          value={suche}
          onChange={(e) => setSuche(e.target.value)}
        />
        <label className="flex items-center gap-2 text-sm sm:ml-auto">
          <input
            type="checkbox"
            checked={abfragen}
            onChange={(e) => {
              setAbfragen(e.target.checked);
              setAufgedeckt(new Set());
            }}
            className="size-4 accent-akzent"
          />
          Abfragemodus
        </label>
      </div>

      {abfragen && (
        <p className="text-sm text-grau">
          Überlege, was der Ausdruck bedeutet – dann tippe auf die Karte, um die Erklärung zu sehen.
        </p>
      )}

      <ul className="grid gap-3 sm:grid-cols-2">
        {liste.map((v) => {
          const verdeckt = abfragen && !aufgedeckt.has(v.id);
          return (
            <li key={v.id}>
              <Karte className={cx("flex h-full flex-col gap-2 !p-4", v.gelernt && "opacity-75")}>
                <button
                  className="text-left"
                  onClick={() => abfragen && umschalten(v.id)}
                  aria-expanded={abfragen ? !verdeckt : undefined}
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <p className="font-serif text-lg font-semibold">{v.ausdruck}</p>
                    <span className="text-xs text-grau">{v.wortart}</span>
                  </div>
                  {verdeckt ? (
                    <p className="mt-2 text-sm text-akzent">Antippen zum Aufdecken</p>
                  ) : (
                    <div className="mt-1 space-y-1 text-sm">
                      <p>{v.erklaerung}</p>
                      <p className="text-grau">
                        <span className="font-medium text-tinte">Beispiel:</span> {v.beispielsatz}
                      </p>
                      <p className="text-grau">
                        <span className="font-medium text-tinte">Synonym:</span> {v.synonym}
                      </p>
                    </div>
                  )}
                </button>
                <div className="mt-auto flex items-center justify-between gap-2 pt-2 text-xs">
                  <Link href={`/text?id=${v.artikelId}`} className="truncate text-grau hover:text-akzent">
                    aus: {v.artikelTitel}
                  </Link>
                  <div className="flex shrink-0 gap-3">
                    <button
                      className={cx("font-medium", v.gelernt ? "text-grau" : "text-gut")}
                      onClick={() => vokabelAktualisieren(v.id, { gelernt: !v.gelernt })}
                    >
                      {v.gelernt ? "Wieder lernen" : "✓ Gelernt"}
                    </button>
                    <button className="text-grau hover:text-fehler" onClick={() => vokabelLoeschen(v.id)}>
                      Entfernen
                    </button>
                  </div>
                </div>
              </Karte>
            </li>
          );
        })}
      </ul>
      {liste.length === 0 && <p className="text-sm text-grau">Keine Einträge in dieser Ansicht.</p>}
    </div>
  );
}
