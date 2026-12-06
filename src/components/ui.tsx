"use client";

import Link from "next/link";
import { useState, type ComponentProps, type ReactNode } from "react";

export function cx(...klassen: (string | false | null | undefined)[]) {
  return klassen.filter(Boolean).join(" ");
}

type Variante = "primaer" | "sekundaer" | "leise" | "gefahr";

const KNOPF: Record<Variante, string> = {
  primaer:
    "bg-akzent text-white hover:bg-akzent/90 disabled:bg-grau/40 shadow-sm",
  sekundaer:
    "bg-karte text-tinte border border-linie hover:border-akzent hover:text-akzent disabled:opacity-50",
  leise: "text-akzent hover:bg-akzent-hell disabled:opacity-50",
  gefahr: "text-fehler border border-fehler/30 hover:bg-fehler-hell disabled:opacity-50",
};

const KNOPF_BASIS =
  "inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium transition duration-150 active:scale-[0.97] hover:-translate-y-px active:translate-y-0 disabled:translate-y-0 disabled:scale-100 disabled:cursor-not-allowed min-h-11";

export function Knopf({
  variante = "primaer",
  className,
  ...rest
}: ComponentProps<"button"> & { variante?: Variante }) {
  return (
    <button
      type="button"
      className={cx(KNOPF_BASIS, KNOPF[variante], className)}
      {...rest}
    />
  );
}

export function KnopfLink({
  variante = "primaer",
  className,
  ...rest
}: ComponentProps<typeof Link> & { variante?: Variante }) {
  return <Link className={cx(KNOPF_BASIS, KNOPF[variante], className)} {...rest} />;
}

export function Karte({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      className={cx(
        "anim-karte rounded-xl border border-linie bg-karte p-4 sm:p-6 shadow-[0_1px_2px_rgba(0,0,0,0.03)]",
        className,
      )}
    >
      {children}
    </div>
  );
}

type HinweisArt = "info" | "gut" | "warn" | "fehler";
const HINWEIS: Record<HinweisArt, string> = {
  info: "bg-info-hell text-info border-info/20",
  gut: "bg-gut-hell text-gut border-gut/20",
  warn: "bg-warn-hell text-warn border-warn/20",
  fehler: "bg-fehler-hell text-fehler border-fehler/20",
};

export function Hinweis({
  art = "info",
  titel,
  children,
  className,
}: {
  art?: HinweisArt;
  titel?: string;
  children?: ReactNode;
  className?: string;
}) {
  return (
    <div
      role={art === "fehler" ? "alert" : undefined}
      className={cx("anim-hinweis rounded-lg border px-4 py-3 text-sm", HINWEIS[art], className)}
    >
      {titel && <p className="font-semibold">{titel}</p>}
      {children && <div className={cx(titel && "mt-1", "text-tinte/85")}>{children}</div>}
    </div>
  );
}

export function Laden({ text = "Einen Moment …" }: { text?: string }) {
  return (
    <div className="anim-hinweis w-full max-w-md space-y-3 py-6 text-grau" role="status">
      <div className="flex items-center gap-3">
        <span className="flex gap-1" aria-hidden>
          {[0, 1, 2].map((i) => (
            <span
              key={i}
              className="lade-punkt size-2.5 rounded-full bg-akzent"
              style={{ animationDelay: `${i * 0.16}s` }}
            />
          ))}
        </span>
        <span className="text-sm">{text}</span>
      </div>
      <div className="h-1 overflow-hidden rounded-full bg-akzent-hell" aria-hidden>
        <div className="lade-balken h-full w-2/5 rounded-full bg-akzent/70" />
      </div>
    </div>
  );
}

export function Abzeichen({
  children,
  art = "neutral",
}: {
  children: ReactNode;
  art?: "neutral" | HinweisArt | "akzent";
}) {
  const farben = {
    neutral: "bg-papier text-grau border-linie",
    akzent: "bg-akzent-hell text-akzent border-akzent/20",
    info: "bg-info-hell text-info border-info/20",
    gut: "bg-gut-hell text-gut border-gut/20",
    warn: "bg-warn-hell text-warn border-warn/20",
    fehler: "bg-fehler-hell text-fehler border-fehler/20",
  }[art];
  return (
    <span
      className={cx(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap",
        farben,
      )}
    >
      {children}
    </span>
  );
}

export function Feld({
  label,
  hilfe,
  children,
}: {
  label: string;
  hilfe?: string;
  children: ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-medium">{label}</span>
      {children}
      {hilfe && <span className="mt-1 block text-xs text-grau">{hilfe}</span>}
    </label>
  );
}

export const EINGABE =
  "w-full rounded-lg border border-linie bg-karte px-3 py-2.5 text-base focus:border-akzent focus:outline-none focus:ring-2 focus:ring-akzent/20";

/**
 * Knopf mit Rückfrage direkt auf der Seite (statt eines Browser-Dialogs,
 * der in eingebetteten Seiten nicht funktioniert).
 */
export function BestaetigenKnopf({
  children,
  frage,
  jaText = "Ja, löschen",
  onJa,
  variante = "gefahr",
  className,
}: {
  children: ReactNode;
  frage: string;
  jaText?: string;
  onJa: () => void;
  variante?: Variante;
  className?: string;
}) {
  const [offen, setOffen] = useState(false);
  if (!offen) {
    return (
      <Knopf variante={variante} className={className} onClick={() => setOffen(true)}>
        {children}
      </Knopf>
    );
  }
  return (
    <div role="alertdialog" className="flex flex-wrap items-center gap-2 text-sm">
      <span className="font-medium">{frage}</span>
      <Knopf
        variante="gefahr"
        onClick={() => {
          setOffen(false);
          onJa();
        }}
      >
        {jaText}
      </Knopf>
      <Knopf variante="leise" onClick={() => setOffen(false)}>
        Abbrechen
      </Knopf>
    </div>
  );
}
