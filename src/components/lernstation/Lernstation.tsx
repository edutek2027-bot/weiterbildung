"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useDaten } from "@/lib/speicher";
import { startSchritt, type Schritt } from "@/lib/status";
import { Abzeichen, cx, Hinweis, KnopfLink } from "../ui";
import { KorrekturSchritt } from "./KorrekturSchritt";
import { Lesen } from "./Lesen";
import { Schreiben } from "./Schreiben";
import { Verstehen } from "./Verstehen";
import { WortschatzSchritt } from "./WortschatzSchritt";

export function Lernstation() {
  const id = useSearchParams().get("id");
  const { artikel } = useDaten();
  const a = artikel.find((x) => x.id === id);

  if (!a) {
    return (
      <div className="space-y-4">
        <Hinweis art="warn" titel="Text nicht gefunden">
          Dieser Text ist in diesem Browser nicht gespeichert. Vielleicht wurde
          er gelöscht oder auf einem anderen Gerät angelegt.
        </Hinweis>
        <KnopfLink href="/" variante="sekundaer">
          Zur Übersicht
        </KnopfLink>
      </div>
    );
  }
  // key: Beim Wechsel zu einem anderen Text startet die Station neu
  return <Station key={a.id} artikelId={a.id} />;
}

function Station({ artikelId }: { artikelId: string }) {
  const { artikel } = useDaten();
  const a = artikel.find((x) => x.id === artikelId)!;
  const [schritt, setSchritt] = useState<Schritt>(() => startSchritt(a));
  const hatFassung = a.fassungen.length > 0;
  const leiste = useRef<HTMLElement>(null);

  // Am Handy: aktiven Schritt in der Leiste sichtbar machen (nur waagrecht scrollen)
  useEffect(() => {
    const nav = leiste.current;
    const aktiv = nav?.querySelector<HTMLElement>('[aria-current="step"]');
    if (nav && aktiv) {
      nav.scrollTo({
        left: aktiv.offsetLeft - nav.clientWidth / 2 + aktiv.clientWidth / 2,
        behavior: "smooth",
      });
    }
  }, [schritt]);

  const SCHRITTE: { id: Schritt; name: string; gesperrt?: boolean }[] = [
    { id: "lesen", name: "Lesen" },
    { id: "verstehen", name: "Verstehen" },
    { id: "wortschatz", name: "Wortschatz" },
    { id: "schreiben", name: hatFassung ? "Überarbeiten" : "Schreiben" },
    { id: "korrektur", name: "Korrektur", gesperrt: !hatFassung },
  ];

  const geheZu = (s: Schritt) => {
    setSchritt(s);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="space-y-6">
      <header>
        <div className="flex flex-wrap items-center gap-2 text-sm text-grau">
          {a.istUebungstext && (
            <Abzeichen art="warn">Übungstext · fiktiv</Abzeichen>
          )}
          <span>{[a.quelle, a.datum].filter(Boolean).join(" · ")}</span>
        </div>
        <h1 className="mt-2 font-serif text-2xl leading-tight font-semibold sm:text-3xl">
          {a.titel || "Ohne Titel"}
        </h1>
      </header>

      {/* Schritt-Leiste */}
      <nav
        ref={leiste}
        aria-label="Lernschritte"
        className="relative -mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0"
      >
        <ol className="flex min-w-max gap-1 rounded-xl border border-linie bg-karte p-1">
          {SCHRITTE.map((s, i) => (
            <li key={s.id} className="flex-1">
              <button
                disabled={s.gesperrt}
                onClick={() => geheZu(s.id)}
                aria-current={schritt === s.id ? "step" : undefined}
                className={cx(
                  "flex w-full items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm whitespace-nowrap transition-colors duration-300",
                  schritt === s.id
                    ? "bg-akzent text-white"
                    : "text-grau hover:bg-papier hover:text-tinte",
                  s.gesperrt &&
                    "cursor-not-allowed opacity-40 hover:bg-transparent",
                )}
              >
                <span
                  className={cx(
                    "grid size-5 place-items-center rounded-full text-[11px] font-semibold",
                    schritt === s.id ? "bg-white/20" : "bg-papier",
                  )}
                >
                  {i + 1}
                </span>
                {s.name}
              </button>
            </li>
          ))}
        </ol>
      </nav>

      <div key={schritt} className="anim-seite space-y-6">
        {schritt === "lesen" && (
          <Lesen a={a} weiter={() => geheZu("verstehen")} />
        )}
        {schritt === "verstehen" && (
          <Verstehen a={a} weiter={() => geheZu("wortschatz")} />
        )}
        {schritt === "wortschatz" && (
          <WortschatzSchritt a={a} weiter={() => geheZu("schreiben")} />
        )}
        {schritt === "schreiben" && (
          <Schreiben a={a} eingereicht={() => geheZu("korrektur")} />
        )}
        {schritt === "korrektur" && hatFassung && (
          <KorrekturSchritt a={a} ueberarbeiten={() => geheZu("schreiben")} />
        )}
      </div>
    </div>
  );
}
