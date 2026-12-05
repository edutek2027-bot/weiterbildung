"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { FEHLERTYP_NAMEN, FEHLERTYPEN, NIVEAUS, type Niveau } from "@/lib/schemas";
import { useDaten } from "@/lib/speicher";
import { datumKurz, datumLang } from "@/lib/text";
import { cx, Karte, KnopfLink } from "./ui";

interface Punkt {
  datum: string;
  niveau: Niveau;
  titel: string;
  artikelId: string;
  fassung: number;
  fehler: Record<string, number>;
  woerter: number;
}

export function Fortschritt() {
  const { artikel, vokabeln } = useDaten();

  const punkte: Punkt[] = artikel
    .flatMap((a) =>
      a.fassungen
        .filter((f) => f.korrektur)
        .map((f) => ({
          datum: f.eingereichtAm,
          niveau: f.korrektur!.niveau,
          titel: a.titel,
          artikelId: a.id,
          fassung: f.nr,
          woerter: f.woerter,
          fehler: f.korrektur!.sprache.reduce<Record<string, number>>(
            (acc, x) => ({ ...acc, [x.typ]: (acc[x.typ] ?? 0) + 1 }),
            {},
          ),
        })),
    )
    .sort((x, y) => x.datum.localeCompare(y.datum));

  if (punkte.length === 0) {
    return (
      <Karte className="text-center">
        <p className="font-serif text-xl">Noch keine Korrekturen</p>
        <p className="mx-auto mt-2 max-w-md text-sm text-grau">
          Sobald du deine erste Zusammenfassung eingereicht hast, siehst du hier deinen Verlauf:
          Niveau-Einschätzungen, häufigste Fehlertypen und alle Fassungen.
        </p>
        <KnopfLink href="/neu" className="mt-5">
          Text beginnen
        </KnopfLink>
      </Karte>
    );
  }

  const fassungenGesamt = artikel.reduce((n, a) => n + a.fassungen.length, 0);
  const letztes = punkte.at(-1)!.niveau;

  return (
    <div className="space-y-6">
      {/* Kennzahlen */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {(
          [
            ["Aktuelles Niveau", letztes],
            ["Texte", artikel.length],
            ["Fassungen", fassungenGesamt],
            ["Vokabeln", vokabeln.length],
          ] as const
        ).map(([k, v]) => (
          <Karte key={k} className="!p-4">
            <p className="text-xs text-grau">{k}</p>
            <p className="mt-1 font-serif text-3xl font-semibold">{v}</p>
          </Karte>
        ))}
      </div>

      <NiveauVerlauf punkte={punkte} />
      <FehlerVerlauf punkte={punkte} />
      <Verlauf />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Niveau-Verlauf: Linie mit Punkten, eine Serie                       */
/* ------------------------------------------------------------------ */

function NiveauVerlauf({ punkte }: { punkte: Punkt[] }) {
  const [aktiv, setAktiv] = useState<number | null>(null);
  const [tabelle, setTabelle] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const [B, setB] = useState(640);

  // In echter Breite zeichnen, damit die Schrift am Handy lesbar bleibt
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const beobachter = new ResizeObserver(() => setB(Math.max(260, el.clientWidth)));
    beobachter.observe(el);
    return () => beobachter.disconnect();
  }, [tabelle]);

  const H = 220;
  const rand = { l: 36, r: 16, t: 16, b: 28 };
  const innenB = B - rand.l - rand.r;
  const innenH = H - rand.t - rand.b;
  const x = (i: number) =>
    rand.l + (punkte.length === 1 ? innenB / 2 : (i / (punkte.length - 1)) * innenB);
  const y = (n: Niveau) =>
    rand.t + innenH - (NIVEAUS.indexOf(n) / (NIVEAUS.length - 1)) * innenH;
  const linie = punkte.map((p, i) => `${i ? "L" : "M"}${x(i)},${y(p.niveau)}`).join(" ");
  const p = aktiv !== null ? punkte[aktiv] : null;

  return (
    <Karte>
      <div className="mb-3 flex items-baseline justify-between gap-2">
        <h2 className="text-lg font-semibold">Niveau-Einschätzungen</h2>
        <button className="text-sm text-akzent hover:underline" onClick={() => setTabelle(!tabelle)}>
          {tabelle ? "Diagramm" : "Als Tabelle"}
        </button>
      </div>

      {tabelle ? (
        <table className="w-full text-left text-sm">
          <thead className="text-xs text-grau">
            <tr>
              <th className="py-1 font-medium">Datum</th>
              <th className="py-1 font-medium">Text</th>
              <th className="py-1 font-medium">Fassung</th>
              <th className="py-1 font-medium">Niveau</th>
            </tr>
          </thead>
          <tbody>
            {punkte.map((p, i) => (
              <tr key={i} className="border-t border-linie">
                <td className="py-1.5">{datumKurz(p.datum)}</td>
                <td className="py-1.5">{p.titel}</td>
                <td className="py-1.5">{p.fassung}</td>
                <td className="py-1.5 font-medium">{p.niveau}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <div className="relative" ref={box}>
          <svg
            viewBox={`0 0 ${B} ${H}`}
            width={B}
            height={H}
            className="block"
            role="img"
            aria-label={`Verlauf der Niveau-Einschätzungen, zuletzt ${punkte.at(-1)!.niveau}`}
            onMouseLeave={() => setAktiv(null)}
          >
            {NIVEAUS.map((n) => (
              <g key={n}>
                <line
                  x1={rand.l}
                  x2={B - rand.r}
                  y1={y(n)}
                  y2={y(n)}
                  stroke="var(--color-linie)"
                  strokeDasharray={n === "C1" ? undefined : "2 4"}
                />
                <text x={rand.l - 8} y={y(n) + 4} textAnchor="end" fontSize="11" fill="var(--color-grau)">
                  {n}
                </text>
              </g>
            ))}
            <text x={B - rand.r} y={y("C1") - 6} textAnchor="end" fontSize="10" fill="var(--color-grau)">
              Ziel C1
            </text>
            <path d={linie} fill="none" stroke="var(--color-akzent)" strokeWidth={2} strokeLinejoin="round" />
            {aktiv !== null && (
              <line x1={x(aktiv)} x2={x(aktiv)} y1={rand.t} y2={H - rand.b} stroke="var(--color-grau)" strokeOpacity={0.4} />
            )}
            {punkte.map((pt, i) => (
              <g key={i}>
                <circle
                  cx={x(i)}
                  cy={y(pt.niveau)}
                  r={aktiv === i ? 6 : 4.5}
                  fill="var(--color-akzent)"
                  stroke="var(--color-karte)"
                  strokeWidth={2}
                />
                {/* große, unsichtbare Trefferfläche */}
                <rect
                  x={x(i) - Math.max(12, innenB / punkte.length / 2)}
                  y={rand.t}
                  width={Math.max(24, innenB / punkte.length)}
                  height={innenH}
                  fill="transparent"
                  onMouseEnter={() => setAktiv(i)}
                  onClick={() => setAktiv(i)}
                />
              </g>
            ))}
            <text x={rand.l} y={H - 8} fontSize="11" fill="var(--color-grau)">
              {datumKurz(punkte[0].datum)}
            </text>
            {punkte.length > 1 && (
              <text x={B - rand.r} y={H - 8} textAnchor="end" fontSize="11" fill="var(--color-grau)">
                {datumKurz(punkte.at(-1)!.datum)}
              </text>
            )}
          </svg>
          {p && (
            <div
              className="pointer-events-none absolute top-0 z-10 w-56 -translate-x-1/2 rounded-lg border border-linie bg-karte p-3 text-xs shadow-md"
              style={{ left: `clamp(7rem, ${(x(aktiv!) / B) * 100}%, calc(100% - 7rem))` }}
            >
              <p className="font-semibold">{p.titel}</p>
              <p className="text-grau">
                Fassung {p.fassung} · {datumLang(p.datum)}
              </p>
              <p className="mt-1">
                Niveau <span className="font-semibold">{p.niveau}</span> · {p.woerter} Wörter
              </p>
            </div>
          )}
        </div>
      )}
    </Karte>
  );
}

/* ------------------------------------------------------------------ */
/* Fehlertypen über die Zeit: Heatmap (eine Farbe, hell → dunkel)      */
/* ------------------------------------------------------------------ */

function zellenFarbe(n: number, max: number) {
  if (n === 0) return "transparent";
  // 5 Stufen der Akzentfarbe, gemischt mit Weiß
  const stufe = Math.ceil((n / max) * 5);
  const anteil = [0, 18, 34, 52, 72, 92][stufe];
  return `color-mix(in oklab, var(--color-akzent) ${anteil}%, white)`;
}

function FehlerVerlauf({ punkte }: { punkte: Punkt[] }) {
  const letzte = punkte.slice(-10);
  const summen = FEHLERTYPEN.map((t) => ({
    typ: t,
    summe: punkte.reduce((n, p) => n + (p.fehler[t] ?? 0), 0),
  }))
    .filter((s) => s.summe > 0)
    .sort((a, b) => b.summe - a.summe);
  const max = Math.max(1, ...letzte.flatMap((p) => Object.values(p.fehler)));
  const maxSumme = Math.max(1, ...summen.map((s) => s.summe));

  if (summen.length === 0) {
    return (
      <Karte>
        <h2 className="text-lg font-semibold">Häufigste Fehlertypen</h2>
        <p className="mt-2 text-sm text-gut">Bisher keine Sprachfehler – ausgezeichnet!</p>
      </Karte>
    );
  }

  return (
    <Karte className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold">Häufigste Fehlertypen</h2>
        <p className="text-sm text-grau">Alle Fassungen zusammen</p>
        <ul className="mt-3 space-y-2">
          {summen.map((s) => (
            <li key={s.typ} className="grid grid-cols-[9.5rem_1fr_2rem] items-center gap-2 text-sm">
              <span className="truncate">{FEHLERTYP_NAMEN[s.typ]}</span>
              <span className="h-3 rounded-r bg-papier">
                <span
                  className="block h-full rounded-r bg-akzent"
                  style={{ width: `${(s.summe / maxSumme) * 100}%` }}
                />
              </span>
              <span className="text-right font-medium tabular-nums">{s.summe}</span>
            </li>
          ))}
        </ul>
      </div>

      <div>
        <h3 className="font-semibold">Fehlertypen über die Zeit</h3>
        <p className="text-sm text-grau">
          Anzahl pro Fassung{punkte.length > 10 && " (letzte 10)"} – je dunkler, desto mehr
        </p>
        <div className="mt-3 overflow-x-auto">
          <table className="border-separate border-spacing-0.5 text-xs">
            <thead>
              <tr>
                <th />
                {letzte.map((p, i) => (
                  <th
                    key={i}
                    className="min-w-10 px-1 pb-1 text-center font-normal text-grau"
                    title={`${p.titel} – Fassung ${p.fassung}`}
                  >
                    {new Date(p.datum).toLocaleDateString("de-AT", { day: "numeric", month: "numeric" })}
                    <br />F{p.fassung}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {summen.map((s) => (
                <tr key={s.typ}>
                  <th className="pr-3 text-left font-normal whitespace-nowrap">
                    {FEHLERTYP_NAMEN[s.typ]}
                  </th>
                  {letzte.map((p, i) => {
                    const n = p.fehler[s.typ] ?? 0;
                    return (
                      <td
                        key={i}
                        title={`${FEHLERTYP_NAMEN[s.typ]}: ${n} in „${p.titel}“, Fassung ${p.fassung}`}
                        className={cx(
                          "h-8 rounded text-center tabular-nums",
                          n === 0 ? "bg-papier text-grau/50" : n / max > 0.6 ? "text-white" : "text-tinte",
                        )}
                        style={n ? { background: zellenFarbe(n, max) } : undefined}
                      >
                        {n || "·"}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </Karte>
  );
}

/* ------------------------------------------------------------------ */
/* Verlauf aller Texte und Fassungen                                   */
/* ------------------------------------------------------------------ */

function Verlauf() {
  const { artikel } = useDaten();
  return (
    <Karte>
      <h2 className="mb-3 text-lg font-semibold">Alle Texte und Fassungen</h2>
      <ul className="divide-y divide-linie">
        {artikel.map((a) => (
          <li key={a.id} className="py-3">
            <Link href={`/text?id=${a.id}`} className="font-medium hover:text-akzent">
              {a.titel || "Ohne Titel"}
            </Link>
            <p className="text-xs text-grau">
              {a.istUebungstext ? "Übungstext" : a.quelle} · angelegt {datumKurz(a.erstelltAm)}
            </p>
            {a.fassungen.length > 0 ? (
              <div className="mt-2 flex flex-wrap gap-2">
                {a.fassungen.map((f) => (
                  <span key={f.nr} className="rounded-md bg-papier px-2 py-1 text-xs">
                    Fassung {f.nr}: {f.korrektur?.niveau ?? "–"} · {f.korrektur?.sprache.length ?? 0}{" "}
                    Sprachfehler · {datumKurz(f.eingereichtAm)}
                  </span>
                ))}
              </div>
            ) : (
              <p className="mt-1 text-xs text-grau">Noch keine Fassung eingereicht</p>
            )}
          </li>
        ))}
      </ul>
    </Karte>
  );
}
