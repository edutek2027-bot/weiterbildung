"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { kiAnfrage } from "@/lib/ki";
import { linkLaden } from "@/lib/plattform";
import { linkPruefen, quelleAusLink } from "@/lib/quellen";
import { NIVEAUS, type Niveau, type Uebungstext } from "@/lib/schemas";
import { artikelAnlegen, useDaten } from "@/lib/speicher";
import { woerterZaehlen } from "@/lib/text";
import { cx, EINGABE, Feld, Hinweis, Karte, Knopf, Laden } from "./ui";

const THEMEN = [
  "Wohnen und Mieten in Wien",
  "Klimaschutz im Alltag",
  "Künstliche Intelligenz an Schulen",
  "Pflegekräftemangel",
  "Teuerung und Lebensmittelpreise",
  "Öffentlicher Verkehr am Land",
  "Studieren und Arbeiten",
  "Tourismus in den Alpen",
];

export function NeuerText() {
  const [tab, setTab] = useState<"einfuegen" | "erzeugen">("einfuegen");

  return (
    <div className="space-y-4">
      <div role="tablist" className="inline-flex rounded-lg border border-linie bg-karte p-1">
        {(
          [
            ["einfuegen", "Artikel einfügen"],
            ["erzeugen", "Übungstext erzeugen"],
          ] as const
        ).map(([wert, text]) => (
          <button
            key={wert}
            role="tab"
            aria-selected={tab === wert}
            onClick={() => setTab(wert)}
            className={cx(
              "rounded-md px-4 py-2 text-sm transition-colors",
              tab === wert ? "bg-akzent text-white" : "text-grau hover:text-tinte",
            )}
          >
            {text}
          </button>
        ))}
      </div>
      {tab === "einfuegen" ? <ArtikelEinfuegen /> : <UebungstextErzeugen />}
    </div>
  );
}

function ArtikelEinfuegen() {
  const router = useRouter();
  const [link, setLink] = useState("");
  const [laedt, setLaedt] = useState(false);
  const [geladen, setGeladen] = useState(false);
  const [titel, setTitel] = useState("");
  const [quelle, setQuelle] = useState("");
  const [autorIn, setAutorIn] = useState("");
  const [datum, setDatum] = useState("");
  const [inhalt, setInhalt] = useState("");
  const [fehler, setFehler] = useState<string | null>(null);
  const woerter = woerterZaehlen(inhalt);

  const gueltigerLink = linkPruefen(link);

  function linkAendern(wert: string) {
    // Quelle automatisch ergänzen, solange sie leer ist oder aus dem alten Link stammt
    if (!quelle.trim() || quelle === quelleAusLink(link)) setQuelle(quelleAusLink(wert));
    setLink(wert);
    setGeladen(false);
  }

  async function laden() {
    if (!linkLaden) return;
    if (!gueltigerLink) return setFehler("Das ist kein gültiger Link. Er sollte mit https:// beginnen.");
    setFehler(null);
    setLaedt(true);
    try {
      const g = await linkLaden(gueltigerLink.href);
      setTitel(g.titel);
      setQuelle(g.quelle);
      setAutorIn(g.autorIn);
      setDatum(g.datum);
      setInhalt(g.inhalt);
      setGeladen(true);
    } catch (e) {
      setFehler((e as Error).message);
    } finally {
      setLaedt(false);
    }
  }

  function speichern() {
    if (!titel.trim()) return setFehler("Bitte gib den Titel des Artikels an.");
    if (woerter < 80)
      return setFehler("Der Artikeltext ist sehr kurz. Bitte füge mindestens 80 Wörter ein.");
    if (inhalt.length > 25000)
      return setFehler("Der Artikel ist zu lang (max. ca. 3.500 Wörter). Bitte kürzen.");
    const id = artikelAnlegen({
      uebungstyp: "zusammenfassung",
      titel: titel.trim(),
      quelle: quelle.trim(),
      autorIn: autorIn.trim(),
      datum: datum.trim(),
      inhalt: inhalt.trim(),
      link: gueltigerLink?.href,
      istUebungstext: false,
      textNiveau: null,
    });
    router.push(`/text?id=${id}`);
  }

  return (
    <Karte className="space-y-4">
      <div className="space-y-3 rounded-lg border border-linie bg-papier p-4">
        <Feld
          label="Link zum Artikel (optional)"
          hilfe={
            linkLaden
              ? "Link einfügen und „Artikel laden“ tippen – Titel, Quelle, Autor:in, Datum und Text werden automatisch ausgefüllt."
              : "Öffne den Artikel, markiere den Text und kopiere ihn unten in das Feld „Artikeltext“. Die Quelle wird aus dem Link ergänzt."
          }
        >
          <input
            type="url"
            inputMode="url"
            className={EINGABE}
            value={link}
            onChange={(e) => linkAendern(e.target.value)}
            placeholder="https://www.derstandard.at/story/…"
          />
        </Feld>
        {gueltigerLink && (
          <div className="flex flex-wrap items-center gap-2">
            {linkLaden &&
              (laedt ? (
                <Laden text="Der Artikel wird geladen …" />
              ) : (
                <Knopf onClick={laden}>Artikel laden</Knopf>
              ))}
            <a
              href={gueltigerLink.href}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center rounded-lg px-1 text-sm font-medium text-akzent underline-offset-2 hover:underline"
            >
              Artikel öffnen ↗
            </a>
          </div>
        )}
        {geladen && (
          <Hinweis art="gut">
            Der Artikel wurde geladen. Bitte kurz prüfen: Stimmen die Angaben? Steht im Text
            etwas, das nicht zum Artikel gehört (z. B. Werbung, Bildunterschriften)? Dann einfach
            löschen.
          </Hinweis>
        )}
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <Feld label="Titel *">
            <input className={EINGABE} value={titel} onChange={(e) => setTitel(e.target.value)} />
          </Feld>
        </div>
        <Feld label="Quelle" hilfe="z. B. Der Standard, Die Presse, ORF.at">
          <input className={EINGABE} value={quelle} onChange={(e) => setQuelle(e.target.value)} />
        </Feld>
        <Feld label="Autor:in">
          <input className={EINGABE} value={autorIn} onChange={(e) => setAutorIn(e.target.value)} />
        </Feld>
        <Feld label="Datum" hilfe="z. B. 12. Jänner 2026">
          <input className={EINGABE} value={datum} onChange={(e) => setDatum(e.target.value)} />
        </Feld>
      </div>
      <Feld label="Artikeltext *" hilfe={`${woerter} Wörter · Absätze bitte mit Leerzeile trennen`}>
        <textarea
          className={cx(EINGABE, "min-h-72 font-serif leading-relaxed")}
          value={inhalt}
          onChange={(e) => setInhalt(e.target.value)}
          placeholder="Artikeltext hier einfügen …"
        />
      </Feld>
      <Hinweis art="info">
        Der Text wird nur in deinem Browser gespeichert. Für Korrekturen wird er an die KI
        geschickt, aber nicht veröffentlicht.
      </Hinweis>
      {fehler && <Hinweis art="fehler">{fehler}</Hinweis>}
      <Knopf onClick={speichern}>Speichern und loslegen</Knopf>
    </Karte>
  );
}

function UebungstextErzeugen() {
  const router = useRouter();
  const { einstellungen } = useDaten();
  const [thema, setThema] = useState("");
  const [niveau, setNiveau] = useState<Niveau>(
    ["B1", "B2", "C1"].includes(einstellungen.niveau) ? einstellungen.niveau : "B2",
  );
  const [laedt, setLaedt] = useState(false);
  const [fehler, setFehler] = useState<string | null>(null);

  async function erzeugen() {
    if (thema.trim().length < 2) return setFehler("Bitte wähle oder schreib ein Thema.");
    setFehler(null);
    setLaedt(true);
    try {
      const t = await kiAnfrage<Uebungstext>("uebungstext", { thema: thema.trim(), niveau });
      const id = artikelAnlegen({
        uebungstyp: "zusammenfassung",
        titel: t.titel,
        quelle: "Übungstext (KI-generiert)",
        autorIn: t.autorIn ? `${t.autorIn} (fiktiv)` : "",
        datum: new Date().toLocaleDateString("de-AT", {
          day: "numeric",
          month: "long",
          year: "numeric",
        }),
        inhalt: `${t.untertitel}\n\n${t.text}`.trim(),
        istUebungstext: true,
        textNiveau: niveau,
      });
      router.push(`/text?id=${id}`);
    } catch (e) {
      setFehler((e as Error).message);
      setLaedt(false);
    }
  }

  return (
    <Karte className="space-y-5">
      <p className="text-sm text-grau">
        Die KI schreibt einen <strong>fiktiven</strong> Artikel zum gewählten Thema. Er wird
        klar als Übungstext gekennzeichnet.
      </p>
      <Feld label="Thema">
        <input
          className={EINGABE}
          value={thema}
          onChange={(e) => setThema(e.target.value)}
          placeholder="z. B. Mehrsprachigkeit an Wiener Schulen"
        />
      </Feld>
      <div className="flex flex-wrap gap-2">
        {THEMEN.map((t) => (
          <button
            key={t}
            onClick={() => setThema(t)}
            className={cx(
              "rounded-full border px-3 py-1.5 text-sm transition-colors",
              thema === t
                ? "border-akzent bg-akzent-hell text-akzent"
                : "border-linie text-grau hover:border-akzent",
            )}
          >
            {t}
          </button>
        ))}
      </div>
      <fieldset>
        <legend className="mb-2 text-sm font-medium">Niveau des Textes</legend>
        <div className="flex gap-2">
          {NIVEAUS.filter((n) => ["B1", "B2", "C1"].includes(n)).map((n) => (
            <button
              key={n}
              onClick={() => setNiveau(n)}
              aria-pressed={niveau === n}
              className={cx(
                "min-w-16 rounded-lg border px-4 py-2 text-sm font-medium",
                niveau === n ? "border-akzent bg-akzent text-white" : "border-linie bg-karte",
              )}
            >
              {n}
            </button>
          ))}
        </div>
      </fieldset>
      {fehler && <Hinweis art="fehler">{fehler}</Hinweis>}
      {laedt ? (
        <Laden text="Der Übungstext wird geschrieben … (ca. 20–40 Sekunden)" />
      ) : (
        <Knopf onClick={erzeugen}>Übungstext erzeugen</Knopf>
      )}
    </Karte>
  );
}
