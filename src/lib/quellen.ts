/**
 * Hilfen rund um Links zu Artikeln: Link prüfen und den Namen der Quelle
 * (Zeitung, Magazin, Website) aus der Adresse ableiten.
 */

/** Was beim Laden eines Links herauskommt. */
export interface GeladenerArtikel {
  link: string;
  titel: string;
  quelle: string;
  autorIn: string;
  datum: string;
  inhalt: string;
}

const BEKANNTE_QUELLEN: Record<string, string> = {
  "derstandard.at": "Der Standard",
  "diepresse.com": "Die Presse",
  "orf.at": "ORF.at",
  "kurier.at": "Kurier",
  "krone.at": "Kronen Zeitung",
  "falter.at": "Falter",
  "profil.at": "profil",
  "kleinezeitung.at": "Kleine Zeitung",
  "sn.at": "Salzburger Nachrichten",
  "wienerzeitung.at": "Wiener Zeitung",
  "nachrichten.at": "Oberösterreichische Nachrichten",
  "tt.com": "Tiroler Tageszeitung",
  "vol.at": "Vorarlberg Online",
  "heute.at": "Heute",
  "puls24.at": "PULS 24",
  "spiegel.de": "Der Spiegel",
  "zeit.de": "Die Zeit",
  "sueddeutsche.de": "Süddeutsche Zeitung",
  "faz.net": "Frankfurter Allgemeine Zeitung",
  "tagesschau.de": "tagesschau.de",
  "welt.de": "Die Welt",
  "taz.de": "taz",
  "dw.com": "Deutsche Welle",
  "nzz.ch": "Neue Zürcher Zeitung",
  "srf.ch": "SRF",
  "tagesanzeiger.ch": "Tages-Anzeiger",
};

/** Liefert eine gültige http(s)-Adresse oder null. Ergänzt fehlendes „https://“. */
export function linkPruefen(eingabe: string): URL | null {
  let text = eingabe.trim();
  if (!text) return null;
  if (!/^[a-z]+:\/\//i.test(text)) text = `https://${text}`;
  try {
    const url = new URL(text);
    if (url.protocol !== "https:" && url.protocol !== "http:") return null;
    if (!url.hostname.includes(".")) return null;
    return url;
  } catch {
    return null;
  }
}

/** z. B. https://www.derstandard.at/story/… → „Der Standard“ */
export function quelleAusLink(eingabe: string): string {
  const url = linkPruefen(eingabe);
  if (!url) return "";
  const host = url.hostname.toLowerCase().replace(/^www\./, "");
  for (const [domain, name] of Object.entries(BEKANNTE_QUELLEN)) {
    if (host === domain || host.endsWith(`.${domain}`)) return name;
  }
  return host;
}

const MONATE = [
  "Jänner", "Februar", "März", "April", "Mai", "Juni",
  "Juli", "August", "September", "Oktober", "November", "Dezember",
];

/** ISO-Datum („2026-01-12T…“) → „12. Jänner 2026“; sonst unverändert. */
export function datumLesbar(wert: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(wert.trim());
  if (!m) return wert.trim();
  const monat = MONATE[Number(m[2]) - 1];
  return monat ? `${Number(m[3])}. ${monat} ${m[1]}` : wert.trim();
}
