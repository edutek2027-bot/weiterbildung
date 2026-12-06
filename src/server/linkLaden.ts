/**
 * Lädt einen Artikel von einer Internetadresse und zieht Titel, Autor:in,
 * Datum und Text heraus (nur auf dem Server).
 *
 * Grenzen: Artikel hinter einer Bezahlschranke (Abo) oder Seiten, die
 * automatische Abrufe sperren, lassen sich nicht laden – dann bitte den Text
 * selbst kopieren und einfügen.
 */
import { lookup } from "node:dns/promises";
import { isIP } from "node:net";
import { Readability } from "@mozilla/readability";
import { parseHTML } from "linkedom";
import { datumLesbar, type GeladenerArtikel, linkPruefen, quelleAusLink } from "@/lib/quellen";
import { KiFehler } from "./claude";

const MAX_BYTES = 4_000_000;
const ZEITLIMIT_MS = 12_000;


/** Keine Abrufe ins interne Netz (Schutz des Servers). */
function istPrivat(ip: string): boolean {
  if (isIP(ip) === 6) {
    const v = ip.toLowerCase();
    if (v.startsWith("::ffff:")) return istPrivat(v.slice(7));
    return v === "::1" || v === "::" || /^f[cd]/.test(v) || /^fe[89ab]/.test(v);
  }
  const [a, b] = ip.split(".").map(Number);
  return (
    a === 0 || a === 10 || a === 127 || a >= 224 ||
    (a === 100 && b >= 64 && b <= 127) ||
    (a === 169 && b === 254) ||
    (a === 172 && b >= 16 && b <= 31) ||
    (a === 192 && b === 168) ||
    (a === 198 && (b === 18 || b === 19))
  );
}

async function adressePruefen(url: URL) {
  const host = url.hostname.replace(/^\[|\]$/g, "");
  const ips = isIP(host) ? [host] : (await lookup(host, { all: true }).catch(() => [])).map((e) => e.address);
  if (ips.length === 0) throw new KiFehler("Diese Adresse wurde nicht gefunden. Ist der Link richtig?", 400);
  if (ips.some(istPrivat)) throw new KiFehler("Diese Adresse kann nicht geladen werden.", 400);
}

async function seiteHolen(start: URL): Promise<{ html: string; url: URL }> {
  let url = start;
  for (let i = 0; i < 5; i++) {
    await adressePruefen(url);
    let antwort: Response;
    try {
      antwort = await fetch(url, {
        redirect: "manual",
        signal: AbortSignal.timeout(ZEITLIMIT_MS),
        headers: {
          "user-agent": "Mozilla/5.0 (compatible; KlarText-Lernapp)",
          accept: "text/html,application/xhtml+xml",
          "accept-language": "de-AT,de;q=0.9",
        },
      });
    } catch {
      throw new KiFehler("Die Seite hat nicht geantwortet. Bitte später erneut versuchen oder den Text selbst einfügen.", 502);
    }
    if (antwort.status >= 300 && antwort.status < 400) {
      const ziel = antwort.headers.get("location");
      const neu = ziel ? linkPruefen(new URL(ziel, url).href) : null;
      if (!neu) break;
      url = neu;
      continue;
    }
    if (!antwort.ok) {
      throw new KiFehler(
        antwort.status === 401 || antwort.status === 403
          ? "Diese Seite erlaubt kein automatisches Laden. Bitte öffne den Artikel und kopiere den Text selbst."
          : `Die Seite konnte nicht geladen werden (Fehler ${antwort.status}).`,
        502,
      );
    }
    const typ = antwort.headers.get("content-type") ?? "";
    if (!typ.includes("html")) throw new KiFehler("Unter diesem Link ist keine Webseite mit Artikel.", 400);
    const laenge = Number(antwort.headers.get("content-length") ?? 0);
    if (laenge > MAX_BYTES) throw new KiFehler("Die Seite ist zu groß.", 400);
    const html = await antwort.text();
    if (html.length > MAX_BYTES) throw new KiFehler("Die Seite ist zu groß.", 400);
    return { html, url };
  }
  throw new KiFehler("Zu viele Weiterleitungen.", 400);
}

const leer = (s: unknown) => (typeof s === "string" ? s.replace(/\s+/g, " ").trim() : "");

/** Angaben aus den strukturierten Daten (JSON-LD), die viele Zeitungen mitliefern. */
function strukturierteDaten(document: Document) {
  const ergebnis = { titel: "", autorIn: "", datum: "", quelle: "" };
  for (const s of Array.from(document.querySelectorAll('script[type="application/ld+json"]'))) {
    let daten: unknown;
    try {
      daten = JSON.parse(s.textContent ?? "");
    } catch {
      continue;
    }
    const liste: unknown[] = [];
    const sammeln = (x: unknown) => {
      if (Array.isArray(x)) x.forEach(sammeln);
      else if (x && typeof x === "object") {
        liste.push(x);
        sammeln((x as { "@graph"?: unknown })["@graph"]);
      }
    };
    sammeln(daten);
    for (const o of liste as Record<string, unknown>[]) {
      const typ = ([] as unknown[]).concat(o["@type"]).join(" ");
      if (!/Article|Posting|Report/i.test(typ)) continue;
      ergebnis.titel ||= leer(o.headline);
      ergebnis.datum ||= leer(o.datePublished);
      const autoren = ([] as unknown[]).concat(o.author ?? []).map((a) => leer(typeof a === "string" ? a : (a as { name?: unknown })?.name)).filter(Boolean);
      ergebnis.autorIn ||= autoren.join(", ");
      const pub = o.publisher as { name?: unknown } | undefined;
      ergebnis.quelle ||= leer(pub?.name);
    }
  }
  return ergebnis;
}

function meta(document: Document, ...namen: string[]) {
  for (const n of namen) {
    const el = document.querySelector(`meta[property="${n}"], meta[name="${n}"]`);
    const wert = leer(el?.getAttribute("content"));
    if (wert) return wert;
  }
  return "";
}

/** Text in Absätze gliedern (Leerzeile zwischen Absätzen). */
function absatzText(html: string): string {
  const { document } = parseHTML(`<!doctype html><html><body><div id="w">${html}</div></body></html>`);
  const bloecke = Array.from(document.querySelectorAll("#w p, #w h2, #w h3, #w li, #w blockquote"))
    .filter((el) => !el.querySelector("p"))
    .map((el) => leer(el.textContent))
    .filter((t) => t.length > 1);
  if (bloecke.length > 0) return bloecke.join("\n\n");
  return leer(document.querySelector("#w")?.textContent);
}

export async function artikelLaden(eingabe: string): Promise<GeladenerArtikel> {
  const start = linkPruefen(eingabe);
  if (!start) throw new KiFehler("Das ist kein gültiger Link. Er sollte mit https:// beginnen.", 400);
  const { html, url } = await seiteHolen(start);
  return artikelAusHtml(html, url);
}

/** Zieht die Angaben aus dem HTML einer Artikelseite. */
export function artikelAusHtml(html: string, url: URL): GeladenerArtikel {
  const { document } = parseHTML(html);
  const struktur = strukturierteDaten(document as unknown as Document);
  const titelMeta = meta(document as unknown as Document, "og:title", "twitter:title");
  const autorMeta = meta(document as unknown as Document, "author", "article:author", "parsely-author");
  const datumMeta = meta(document as unknown as Document, "article:published_time", "date", "pubdate", "publish-date", "dc.date");
  const seiteName = meta(document as unknown as Document, "og:site_name");

  const gelesen = new Readability(document as unknown as Document, { charThreshold: 300 }).parse();
  const inhalt = gelesen?.content ? absatzText(gelesen.content) : "";
  const woerter = inhalt.split(/\s+/).filter(Boolean).length;
  if (woerter < 80) {
    throw new KiFehler(
      "Auf dieser Seite wurde kein vollständiger Artikeltext gefunden – vielleicht ist er nur mit Abo lesbar. Bitte öffne den Artikel und kopiere den Text selbst.",
      422,
    );
  }

  const bekannteQuelle = quelleAusLink(url.href);
  return {
    link: url.href,
    titel: struktur.titel || titelMeta || leer(gelesen?.title),
    quelle: bekannteQuelle.includes(".") && (struktur.quelle || seiteName) ? struktur.quelle || seiteName : bekannteQuelle,
    autorIn: struktur.autorIn || autorMeta || leer(gelesen?.byline),
    datum: datumLesbar(struktur.datum || datumMeta || leer(gelesen?.publishedTime)),
    inhalt: inhalt.slice(0, 25_000),
  };
}
