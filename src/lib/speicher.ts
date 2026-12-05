"use client";

/**
 * Speicherschicht: Alle Seiten lesen und ändern Daten nur über diese Datei.
 * Wo die Daten dauerhaft liegen, entscheidet `persistenz.ts`
 * (Web-App: Browser; Claude-Seite: Claude-Konto bzw. Browser).
 */
import { useSyncExternalStore } from "react";
import { persistenz, type SpeicherOrt } from "./persistenz";
import type { Artikel, Daten, Einstellungen, Vokabel } from "./typen";

const LEER: Daten = {
  version: 1,
  artikel: [],
  vokabeln: [],
  einstellungen: { niveau: "B2" },
};

let cache: Daten | null = null;
let bereit = !persistenz.spaeter;
let gestartet = false;
const zuhoerer = new Set<() => void>();
const melden = () => zuhoerer.forEach((f) => f());

function starten() {
  if (gestartet || typeof window === "undefined") return;
  gestartet = true;
  persistenz.beobachten?.(
    () => {
      cache = normalisieren(persistenz.sofort());
      melden();
    },
    melden,
  );
  persistenz.spaeter?.((roh) => {
    if (roh) cache = normalisieren(roh);
    bereit = true;
    melden();
  });
}

function laden(): Daten {
  if (typeof window === "undefined") return LEER;
  starten();
  cache ??= normalisieren(persistenz.sofort());
  return cache;
}

function normalisieren(roh: unknown): Daten {
  const d = (roh ?? {}) as Partial<Daten>;
  return {
    version: 1,
    artikel: Array.isArray(d.artikel) ? d.artikel : [],
    vokabeln: Array.isArray(d.vokabeln) ? d.vokabeln : [],
    einstellungen: { ...LEER.einstellungen, ...(d.einstellungen ?? {}) },
  };
}

function speichern(neu: Daten) {
  const alt = laden();
  cache = neu;
  persistenz.speichern(alt, neu);
  melden();
}

function aendern(f: (d: Daten) => Daten) {
  speichern(f(laden()));
}

function abonnieren(f: () => void) {
  zuhoerer.add(f);
  return () => {
    zuhoerer.delete(f);
  };
}

/** React-Hook: liefert immer die aktuellen Daten. */
export function useDaten(): Daten {
  return useSyncExternalStore(abonnieren, laden, () => LEER);
}

/** Sind die gespeicherten Daten fertig geladen? */
export function useBereit(): boolean {
  return useSyncExternalStore(
    abonnieren,
    () => {
      laden();
      return bereit;
    },
    () => false,
  );
}

/** Wo werden die Daten gerade gespeichert? */
export function useSpeicherOrt(): SpeicherOrt {
  return useSyncExternalStore(abonnieren, () => persistenz.ort(), () => "browser" as const);
}

export function neueId(): string {
  return crypto.randomUUID();
}

const jetzt = () => new Date().toISOString();

/* ---------------- Artikel ---------------- */

export function artikelAnlegen(
  a: Omit<
    Artikel,
    | "id"
    | "erstelltAm"
    | "aktualisiertAm"
    | "fragen"
    | "antworten"
    | "wortschatz"
    | "entwurf"
    | "fassungen"
    | "musterfassung"
  >,
): string {
  const id = neueId();
  const neu: Artikel = {
    ...a,
    id,
    erstelltAm: jetzt(),
    aktualisiertAm: jetzt(),
    fragen: null,
    antworten: {},
    wortschatz: null,
    entwurf: "",
    fassungen: [],
    musterfassung: null,
  };
  aendern((d) => ({ ...d, artikel: [neu, ...d.artikel] }));
  return id;
}

export function artikelAktualisieren(id: string, teil: Partial<Artikel>) {
  aendern((d) => ({
    ...d,
    artikel: d.artikel.map((a) =>
      a.id === id ? { ...a, ...teil, aktualisiertAm: jetzt() } : a,
    ),
  }));
}

export function artikelLoeschen(id: string) {
  aendern((d) => ({ ...d, artikel: d.artikel.filter((a) => a.id !== id) }));
}

/* ---------------- Vokabeln ---------------- */

export function vokabelSpeichern(v: Omit<Vokabel, "id" | "gespeichertAm" | "gelernt">) {
  aendern((d) => {
    const schonDa = d.vokabeln.some(
      (x) => x.artikelId === v.artikelId && x.ausdruck === v.ausdruck,
    );
    if (schonDa) return d;
    const neu: Vokabel = { ...v, id: neueId(), gespeichertAm: jetzt(), gelernt: false };
    return { ...d, vokabeln: [neu, ...d.vokabeln] };
  });
}

export function vokabelAktualisieren(id: string, teil: Partial<Vokabel>) {
  aendern((d) => ({
    ...d,
    vokabeln: d.vokabeln.map((v) => (v.id === id ? { ...v, ...teil } : v)),
  }));
}

export function vokabelLoeschen(id: string) {
  aendern((d) => ({ ...d, vokabeln: d.vokabeln.filter((v) => v.id !== id) }));
}

/* ---------------- Einstellungen ---------------- */

export function einstellungenAendern(teil: Partial<Einstellungen>) {
  aendern((d) => ({ ...d, einstellungen: { ...d.einstellungen, ...teil } }));
}

/* ---------------- Export / Import ---------------- */

export function exportieren(): string {
  return JSON.stringify(
    { ...laden(), exportiertAm: jetzt(), app: "zeitungsdeutsch" },
    null,
    2,
  );
}

/**
 * Importiert eine Sicherung. "ersetzen" überschreibt alles,
 * "zusammenfuehren" ergänzt nur Einträge, die es noch nicht gibt.
 */
export function importieren(json: string, modus: "ersetzen" | "zusammenfuehren") {
  const roh = JSON.parse(json);
  if (!roh || !Array.isArray(roh.artikel)) throw new Error("Keine gültige Sicherung");
  const neu = normalisieren(roh);
  if (modus === "ersetzen") {
    speichern(neu);
    return;
  }
  aendern((d) => {
    const artikelIds = new Set(d.artikel.map((a) => a.id));
    const vokabelIds = new Set(d.vokabeln.map((v) => v.id));
    return {
      ...d,
      artikel: [...d.artikel, ...neu.artikel.filter((a) => !artikelIds.has(a.id))],
      vokabeln: [...d.vokabeln, ...neu.vokabeln.filter((v) => !vokabelIds.has(v.id))],
    };
  });
}

export function allesLoeschen() {
  speichern(LEER);
}
