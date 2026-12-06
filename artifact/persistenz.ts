/**
 * Claude-Seite: Daten im privaten Bereich des Claude-Kontos speichern
 * (data/users/<id>/ – nur die Person selbst sieht ihn, auch nicht die
 * Besitzerin der Seite). Geht das nicht (z. B. Gäste ohne Schreibrecht),
 * wird im Browser gespeichert.
 *
 * Aufteilung: ein Dokument "meta" (Einstellungen + Vokabeln) und je ein
 * Dokument "a-<id>" pro Text – jedes Dokument bleibt so unter 256 KiB.
 */
import type { Persistenz, SpeicherOrt } from "@/lib/persistenz";
import type { Artikel, Daten } from "@/lib/typen";

// Alter Name bleibt, damit bereits gespeicherte Daten erhalten bleiben.
const LS = "zeitungsdeutsch:v1";
type Doc = {
  set(d: Record<string, unknown>): Promise<void>;
  delete(): Promise<void>;
};
type Snap = { docs: { id: string; data(): Record<string, unknown> | undefined }[]; empty: boolean };
type Sammlung = { doc(id: string): Doc; get(): Promise<Snap> };
type Claude = { use(name: string): Promise<unknown> };

let ort: SpeicherOrt = "browser";
let sammlung: Sammlung | null = null;
let schonGeschrieben = false;
let statusMelden: () => void = () => {};

/* ---------- Browser ---------- */

function lokalLesen(): unknown {
  try {
    const roh = window.localStorage.getItem(LS);
    return roh ? JSON.parse(roh) : null;
  } catch {
    return null;
  }
}

function lokalSchreiben(d: Daten): boolean {
  try {
    window.localStorage.setItem(LS, JSON.stringify(d));
    return true;
  } catch {
    return false;
  }
}

function ortSetzen(neu: SpeicherOrt) {
  if (neu !== ort) {
    ort = neu;
    statusMelden();
  }
}

/* ---------- Konto: eine Schreibwarteschlange pro Dokument ---------- */

const offen = new Map<string, { wert: Record<string, unknown> | null; timer: number }>();
const laufend = new Map<string, Promise<void>>();

function vormerken(id: string, wert: Record<string, unknown> | null, sofort = false) {
  const alt = offen.get(id);
  if (alt) clearTimeout(alt.timer);
  // Tippen wird zusammengefasst: höchstens ein Schreibvorgang pro Pause
  const timer = window.setTimeout(() => schreiben(id), sofort ? 0 : 1200);
  offen.set(id, { wert, timer });
}

function schreiben(id: string) {
  const vorher = laufend.get(id) ?? Promise.resolve();
  const p = vorher.then(async () => {
    const eintrag = offen.get(id);
    if (!eintrag || !sammlung) return;
    offen.delete(id);
    const ref = sammlung.doc(id);
    const ausfuehren = () => (eintrag.wert ? ref.set(eintrag.wert) : ref.delete());
    try {
      await ausfuehren().catch(async (e: { code?: string }) => {
        if (e?.code === "unavailable") {
          await new Promise((r) => setTimeout(r, 800 + Math.random() * 1200));
          return ausfuehren();
        }
        throw e;
      });
      schonGeschrieben = true;
    } catch (e) {
      const code = (e as { code?: string })?.code;
      console.warn("Speichern im Konto fehlgeschlagen:", code, e);
      if (!schonGeschrieben || code === "revoked" || code === "not_granted") {
        // Kein Schreibrecht im Konto → ab jetzt nur im Browser
        sammlung = null;
        ortSetzen(lokalLesen() !== null ? "browser" : "fluechtig");
      }
    }
  });
  laufend.set(id, p);
}

function alles(d: Daten) {
  vormerken("meta", { einstellungen: d.einstellungen, vokabeln: d.vokabeln }, true);
  for (const a of d.artikel) vormerken(`a-${a.id}`, { artikel: a }, true);
}

/* ---------- Schnittstelle ---------- */

export const persistenz: Persistenz = {
  sofort: lokalLesen,

  spaeter(fertig) {
    let erledigt = false;
    const ende = (roh: unknown) => {
      if (erledigt) return;
      erledigt = true;
      clearTimeout(zeit);
      fertig(roh);
    };
    // Höchstens 10 Sekunden warten, dann mit den Browser-Daten weiter
    const zeit = window.setTimeout(() => ende(null), 10000);

    (async () => {
      const claude = (window as unknown as { claude?: Claude }).claude;
      if (!claude?.use) return ende(null);
      const [db, user] = (await Promise.all([
        claude.use("db").catch(() => null),
        claude.use("user").catch(() => null),
      ])) as [
        { collection(p: string): Sammlung } | null,
        { id(): Promise<string | null> } | null,
      ];
      const id = await user?.id().catch(() => null);
      if (!db || !id) return ende(null);
      const s = db.collection(`data/users/${id}`);
      const snap = await s.get();
      if (erledigt) return;
      sammlung = s;
      ort = "konto";
      if (snap.empty) {
        // Erster Besuch mit Konto: vorhandene Browser-Daten übernehmen
        const lokal = lokalLesen() as Daten | null;
        if (lokal && Array.isArray(lokal.artikel)) alles(lokal);
        return ende(null);
      }
      const artikel: Artikel[] = [];
      let meta: Record<string, unknown> = {};
      for (const d of snap.docs) {
        const inhalt = d.data() ?? {};
        if (d.id === "meta") meta = inhalt;
        else if (d.id.startsWith("a-") && inhalt.artikel) artikel.push(inhalt.artikel as Artikel);
      }
      artikel.sort((x, y) => y.aktualisiertAm.localeCompare(x.aktualisiertAm));
      ende({ version: 1, artikel, vokabeln: meta.vokabeln ?? [], einstellungen: meta.einstellungen });
    })().catch((e) => {
      console.warn("Konto-Speicher nicht verfügbar:", e);
      sammlung = null;
      ende(null);
    });
  },

  speichern(alt, neu) {
    const lokalOk = lokalSchreiben(neu);
    if (!sammlung) {
      ortSetzen(lokalOk ? "browser" : "fluechtig");
      return;
    }
    if (alt.einstellungen !== neu.einstellungen || alt.vokabeln !== neu.vokabeln) {
      vormerken("meta", { einstellungen: neu.einstellungen, vokabeln: neu.vokabeln });
    }
    const vorher = new Map(alt.artikel.map((a) => [a.id, a]));
    for (const a of neu.artikel) {
      if (vorher.get(a.id) !== a) vormerken(`a-${a.id}`, { artikel: a });
      vorher.delete(a.id);
    }
    for (const id of vorher.keys()) vormerken(`a-${id}`, null, true);
  },

  ort: () => ort,

  beobachten(_neuLaden, statusGeaendert) {
    statusMelden = statusGeaendert;
  },
};
