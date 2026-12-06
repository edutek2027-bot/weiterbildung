"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cx } from "./ui";

// Schlichte Linien-Symbole (24×24)
const PFADE: Record<string, string> = {
  "/": "M4 5h13a3 3 0 0 1 3 3v11H7a3 3 0 0 1-3-3V5Zm4 4h8M8 12h8M8 15h5",
  "/neu": "M12 5v14M5 12h14",
  "/wortschatz": "M5 4h10a4 4 0 0 1 4 4v12H9a4 4 0 0 1-4-4V4Zm4 5h6M9 13h4",
  "/fortschritt": "M4 19h16M6 15l4-4 3 3 5-6",
  "/einstellungen": "M5 7h14M5 12h14M5 17h14M9 5v4M15 10v4M8 15v4",
};

const LINKS = [
  { href: "/", text: "Texte" },
  { href: "/neu", text: "Neu" },
  { href: "/wortschatz", text: "Wortschatz" },
  { href: "/fortschritt", text: "Fortschritt" },
  { href: "/einstellungen", text: "Einstellungen" },
];

export function Navigation() {
  const pfad = usePathname();
  const aktiv = (href: string) =>
    href === "/"
      ? pfad === "/" || pfad.startsWith("/text")
      : pfad.startsWith(href);

  return (
    <>
      {/* Kopfzeile */}
      <header className="sticky top-0 z-20 border-b border-linie bg-papier/90 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-4xl items-center justify-between px-4 sm:px-6">
          <Link
            href="/"
            className="flex flex-col gap-1 leading-tight md:flex-row md:items-baseline md:gap-3"
          >
            <span className="font-serif text-xl font-semibold tracking-tight">
              Klar
              <span className="relative text-akzent">
                Text
                <span
                  aria-hidden
                  className="logo-strich absolute inset-x-0 -bottom-0.5 h-0.5 rounded-full bg-akzent/40"
                />
              </span>
            </span>
            <span className="text-[11px] text-grau sm:hidden md:inline md:text-xs">
              Besser schreiben, klarer ausdrücken
            </span>
          </Link>
          <nav className="hidden gap-1 sm:flex" aria-label="Hauptmenü">
            {LINKS.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className={cx(
                  "rounded-lg px-3 py-2 text-sm transition-colors",
                  aktiv(l.href)
                    ? "bg-akzent-hell font-medium text-akzent"
                    : "text-grau hover:text-tinte",
                )}
              >
                {l.text}
              </Link>
            ))}
          </nav>
        </div>
      </header>

      {/* Untere Leiste am Handy */}
      <nav
        aria-label="Hauptmenü"
        className="fixed inset-x-0 bottom-0 z-20 border-t border-linie bg-karte/95 pb-[env(safe-area-inset-bottom)] backdrop-blur sm:hidden"
      >
        <div className="grid grid-cols-5">
          {LINKS.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={cx(
                "flex flex-col items-center gap-0.5 py-2 text-[11px]",
                aktiv(l.href) ? "font-medium text-akzent" : "text-grau",
              )}
            >
              <svg
                aria-hidden
                viewBox="0 0 24 24"
                key={aktiv(l.href) ? "an" : "aus"}
                className={cx("size-6", aktiv(l.href) && "anim-pop")}
                fill="none"
                stroke="currentColor"
                strokeWidth={1.75}
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d={PFADE[l.href]} />
              </svg>
              {l.text === "Einstellungen" ? "Mehr" : l.text}
            </Link>
          ))}
        </div>
      </nav>
    </>
  );
}
