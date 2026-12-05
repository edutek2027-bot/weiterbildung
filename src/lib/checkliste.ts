/**
 * Automatische Hinweise für die Checkliste beim Schreiben.
 * Das sind einfache Suchregeln – keine echte Korrektur, nur Erinnerungen.
 */
import type { Artikel } from "./typen";

export type Pruefung = { status: "ok" | "hinweis" | "offen"; text: string };

const KONJUNKTIV_I =
  /\b(sei|seien|seist|habe|werde|könne|müsse|solle|wolle|dürfe|möge|gebe|gehe|komme|liege|stehe|bleibe|brauche|zeige|fordere|plane|erwarte|kritisiere|betone|erkläre|verlange|wisse)\b/gi;
const PRAETERITUM =
  /\b(war|waren|hatte|hatten|wurde|wurden|sagte|sagten|meinte|meinten|erklärte|erklärten|gab|gaben|ging|kam|stand|zeigte|zeigten)\b/gi;
const MEINUNG =
  /\b(ich finde|ich denke|ich glaube|ich meine|meiner meinung|meines erachtens|meiner ansicht|leider|zum glück|zum glück|hoffentlich|ich bin der meinung|ich persönlich)\b/gi;

function ersterSatz(text: string) {
  // Satzende nur nach Wörtern (nicht nach "3." oder "z. B.") und vor einem Großbuchstaben
  return text.trim().split(/(?<=\p{L}{2}[.!?]|[!?])\s+(?=[\p{Lu}„"])/u)[0] ?? "";
}

function enthaelt(satz: string, wert: string) {
  const w = wert.trim().toLowerCase();
  if (!w) return false;
  const s = satz.toLowerCase();
  // Titel: es reicht, wenn ein großer Teil der Titelwörter vorkommt
  const woerter = w.split(/\s+/).filter((x) => x.length > 3);
  if (woerter.length > 2) {
    const treffer = woerter.filter((x) => s.includes(x.replace(/[„“"':,.?!]/g, ""))).length;
    return treffer / woerter.length >= 0.6;
  }
  return s.includes(w);
}

function gefunden(text: string, muster: RegExp) {
  const treffer = text.match(muster) ?? [];
  return [...new Set(treffer.map((t) => t.toLowerCase()))];
}

export function checkliste(text: string, a: Artikel) {
  const leer = text.trim().length < 20;
  const satz = ersterSatz(text);

  const einleitungTeile = [
    ["Titel", a.titel],
    ["Quelle", a.quelle],
    ["Autor:in", a.autorIn.replace(/\s*\(fiktiv\)/, "")],
    ["Datum", a.datum],
  ].filter(([, v]) => v.trim());
  const fehlendImEinleitungssatz = einleitungTeile
    .filter(([, v]) => !enthaelt(satz, v))
    .map(([k]) => k);

  const konj = gefunden(text, KONJUNKTIV_I);
  const praet = gefunden(text, PRAETERITUM);
  const meinung = gefunden(text, MEINUNG);

  const punkte: { titel: string; tipp: string; pruefung: Pruefung }[] = [
    {
      titel: "Einleitungssatz",
      tipp: "Titel, Quelle, Autor:in, Datum und Kernaussage in einem Satz.",
      pruefung: leer
        ? { status: "offen", text: "" }
        : fehlendImEinleitungssatz.length === 0
          ? { status: "ok", text: "Alle Angaben im ersten Satz gefunden." }
          : {
              status: "hinweis",
              text: `Im ersten Satz nicht gefunden: ${fehlendImEinleitungssatz.join(", ")}.`,
            },
    },
    {
      titel: "Präsens",
      tipp: "Die Zusammenfassung steht im Präsens (nicht im Präteritum).",
      pruefung: leer
        ? { status: "offen", text: "" }
        : praet.length === 0
          ? { status: "ok", text: "Keine typischen Präteritum-Formen gefunden." }
          : {
              status: "hinweis",
              text: `Präteritum? ${praet.slice(0, 5).map((w) => `„${w}“`).join(", ")} – bitte prüfen.`,
            },
    },
    {
      titel: "Konjunktiv I",
      tipp: "Aussagen von Personen in indirekter Rede: „Sie sagt, das Projekt sei teuer.“",
      pruefung: leer
        ? { status: "offen", text: "" }
        : konj.length > 0
          ? {
              status: "ok",
              text: `Gefunden: ${konj.slice(0, 5).map((w) => `„${w}“`).join(", ")}`,
            }
          : { status: "hinweis", text: "Noch keine Konjunktiv-I-Formen gefunden." },
    },
    {
      titel: "Keine eigene Meinung",
      tipp: "Nur wiedergeben, was im Text steht – sachlich und ohne Bewertung.",
      pruefung: leer
        ? { status: "offen", text: "" }
        : meinung.length === 0
          ? { status: "ok", text: "Keine typischen Meinungswörter gefunden." }
          : {
              status: "hinweis",
              text: `Meinung? ${meinung.map((w) => `„${w}“`).join(", ")}`,
            },
    },
  ];
  return punkte;
}
