"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cx } from "./ui";

const LINKS = [
  { href: "/", text: "Texte", symbol: "📰" },
  { href: "/neu", text: "Neu", symbol: "＋" },
  { href: "/wortschatz", text: "Wortschatz", symbol: "📚" },
  { href: "/fortschritt", text: "Fortschritt", symbol: "📈" },
  { href: "/einstellungen", text: "Einstellungen", symbol: "⚙︎" },
];

export function Navigation() {
  const pfad = usePathname();
  const aktiv = (href: string) =>
    href === "/" ? pfad === "/" || pfad.startsWith("/text") : pfad.startsWith(href);

  return (
    <>
      {/* Kopfzeile */}
      <header className="sticky top-0 z-20 border-b border-linie bg-papier/90 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-4xl items-center justify-between px-4 sm:px-6">
          <Link href="/" className="font-serif text-xl font-semibold tracking-tight">
            Zeitungs<span className="text-akzent">deutsch</span>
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
              <span aria-hidden className="text-lg leading-none">
                {l.symbol}
              </span>
              {l.text === "Einstellungen" ? "Mehr" : l.text}
            </Link>
          ))}
        </div>
      </nav>
    </>
  );
}
