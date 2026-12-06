/**
 * Einstieg der Claude-Seiten-Fassung: dieselben Bausteine wie die Web-App,
 * Navigation über die #-Adresse.
 */
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { Einstellungen } from "@/components/Einstellungen";
import { Fortschritt } from "@/components/Fortschritt";
import { Lernliste } from "@/components/Lernliste";
import { Lernstation } from "@/components/lernstation/Lernstation";
import { Navigation } from "@/components/Navigation";
import { NeuerText } from "@/components/NeuerText";
import { NurImBrowser } from "@/components/NurImBrowser";
import { TextListe } from "@/components/TextListe";
import { Hinweis } from "@/components/ui";
import { useSpeicherOrt } from "@/lib/speicher";
import { ausHash, useHash } from "./shims/route";

function Titel({ children }: { children: string }) {
  return <h1 className="font-serif text-3xl font-semibold tracking-tight">{children}</h1>;
}

function Seite() {
  const { pfad } = ausHash(useHash());
  switch (pfad) {
    case "/neu":
      return (
        <div className="space-y-6">
          <Titel>Neuer Text</Titel>
          <NeuerText />
        </div>
      );
    case "/text":
      return <Lernstation />;
    case "/wortschatz":
      return (
        <div className="space-y-6">
          <Titel>Meine Lernliste</Titel>
          <Lernliste />
        </div>
      );
    case "/fortschritt":
      return (
        <div className="space-y-6">
          <Titel>Fortschritt</Titel>
          <Fortschritt />
        </div>
      );
    case "/einstellungen":
      return (
        <div className="space-y-6">
          <Titel>Einstellungen</Titel>
          <Einstellungen />
        </div>
      );
    default:
      return (
        <div className="space-y-8">
          <TextListe />
        </div>
      );
  }
}

function SpeicherHinweis() {
  const ort = useSpeicherOrt();
  if (ort === "konto") return null;
  return (
    <Hinweis art="warn" className="mb-6">
      {ort === "browser"
        ? "Deine Arbeit wird nur in diesem Browser gespeichert. Sichere sie ab und zu unter „Einstellungen“."
        : "Deine Arbeit kann hier nicht dauerhaft gespeichert werden. Sichere sie unter „Einstellungen“, bevor du die Seite schließt."}
    </Hinweis>
  );
}

/** Bei jedem Seitenwechsel erscheint die neue Seite sanft. */
function SeiteMitAnimation() {
  const hash = useHash();
  return (
    <div key={hash} className="anim-seite">
      <Seite />
    </div>
  );
}

function App() {
  return (
    <>
      <Navigation />
      <main className="mx-auto w-full max-w-4xl flex-1 px-4 pt-6 pb-28 sm:px-6 sm:pb-12">
        <NurImBrowser>
          <SpeicherHinweis />
          <SeiteMitAnimation />
        </NurImBrowser>
      </main>
    </>
  );
}

// Startbild (steht im HTML): Antippen überspringt es, danach wird es entfernt
const startbild = document.getElementById("startbild");
startbild?.addEventListener("click", () => startbild.classList.add("sb-sofort-weg"));
setTimeout(() => startbild?.remove(), 3000);

createRoot(document.getElementById("app")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
