"use client";

import { useRef, useState } from "react";
import { NIVEAUS } from "@/lib/schemas";
import {
  allesLoeschen,
  einstellungenAendern,
  exportieren,
  importieren,
  useDaten,
} from "@/lib/speicher";
import { UEBUNGSTYPEN } from "@/lib/typen";
import { cx, Hinweis, Karte, Knopf } from "./ui";

export function Einstellungen() {
  const { einstellungen, artikel, vokabeln } = useDaten();
  const datei = useRef<HTMLInputElement>(null);
  const [meldung, setMeldung] = useState<{ art: "gut" | "fehler"; text: string } | null>(null);
  const [modus, setModus] = useState<"zusammenfuehren" | "ersetzen">("zusammenfuehren");

  function herunterladen() {
    const blob = new Blob([exportieren()], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `zeitungsdeutsch-sicherung-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
  }

  async function hochladen(f: File) {
    try {
      const text = await f.text();
      if (
        modus === "ersetzen" &&
        !confirm("Alle aktuellen Daten in diesem Browser werden durch die Sicherung ersetzt. Fortfahren?")
      )
        return;
      importieren(text, modus);
      setMeldung({ art: "gut", text: "Sicherung erfolgreich importiert." });
    } catch {
      setMeldung({ art: "fehler", text: "Diese Datei ist keine gültige Zeitungsdeutsch-Sicherung." });
    } finally {
      if (datei.current) datei.current.value = "";
    }
  }

  return (
    <div className="space-y-4">
      <Karte className="space-y-3">
        <h2 className="text-lg font-semibold">Mein Niveau</h2>
        <p className="text-sm text-grau">
          Danach richten sich Erklärungen, Fragen und Wortschatz. Die Korrektur schätzt dein Niveau
          zusätzlich bei jeder Fassung neu ein.
        </p>
        <div className="flex flex-wrap gap-2">
          {NIVEAUS.map((n) => (
            <button
              key={n}
              onClick={() => einstellungenAendern({ niveau: n })}
              aria-pressed={einstellungen.niveau === n}
              className={cx(
                "min-w-14 rounded-lg border px-4 py-2 text-sm font-medium",
                einstellungen.niveau === n ? "border-akzent bg-akzent text-white" : "border-linie bg-karte",
              )}
            >
              {n}
            </button>
          ))}
        </div>
      </Karte>

      <Karte className="space-y-3">
        <h2 className="text-lg font-semibold">Daten sichern</h2>
        <p className="text-sm text-grau">
          Alle Texte, Fassungen, Korrekturen und Vokabeln ({artikel.length} Texte, {vokabeln.length}{" "}
          Vokabeln) sind nur in diesem Browser gespeichert. Lade regelmäßig eine Sicherung herunter
          – damit kannst du auch auf ein anderes Gerät umziehen.
        </p>
        <Knopf onClick={herunterladen}>Sicherung herunterladen (JSON)</Knopf>
      </Karte>

      <Karte className="space-y-3">
        <h2 className="text-lg font-semibold">Sicherung importieren</h2>
        <div className="space-y-2 text-sm">
          <label className="flex items-start gap-2">
            <input
              type="radio"
              name="modus"
              checked={modus === "zusammenfuehren"}
              onChange={() => setModus("zusammenfuehren")}
              className="mt-1 accent-akzent"
            />
            <span>
              <strong>Ergänzen</strong> – fehlende Texte und Vokabeln hinzufügen, nichts löschen
            </span>
          </label>
          <label className="flex items-start gap-2">
            <input
              type="radio"
              name="modus"
              checked={modus === "ersetzen"}
              onChange={() => setModus("ersetzen")}
              className="mt-1 accent-akzent"
            />
            <span>
              <strong>Ersetzen</strong> – aktuelle Daten durch die Sicherung ersetzen
            </span>
          </label>
        </div>
        <input
          ref={datei}
          type="file"
          accept="application/json,.json"
          className="block text-sm file:mr-3 file:rounded-lg file:border file:border-linie file:bg-karte file:px-3 file:py-2 file:text-sm"
          onChange={(e) => e.target.files?.[0] && hochladen(e.target.files[0])}
        />
        {meldung && <Hinweis art={meldung.art}>{meldung.text}</Hinweis>}
      </Karte>

      <Karte className="space-y-3">
        <h2 className="text-lg font-semibold">Bald verfügbar</h2>
        <ul className="flex flex-wrap gap-2 text-sm">
          {Object.values(UEBUNGSTYPEN)
            .filter((u) => !u.verfuegbar)
            .map((u) => (
              <li key={u.name} className="rounded-full border border-dashed border-linie px-3 py-1 text-grau">
                {u.name}
              </li>
            ))}
        </ul>
      </Karte>

      <Karte className="space-y-3">
        <h2 className="text-lg font-semibold">Alle Daten löschen</h2>
        <p className="text-sm text-grau">Löscht alles in diesem Browser. Lade vorher eine Sicherung herunter.</p>
        <Knopf
          variante="gefahr"
          onClick={() => {
            if (confirm("Wirklich ALLE Texte, Korrekturen und Vokabeln löschen?")) allesLoeschen();
          }}
        >
          Alles löschen
        </Knopf>
      </Karte>
    </div>
  );
}
