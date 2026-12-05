import { NurImBrowser } from "@/components/NurImBrowser";
import { TextListe } from "@/components/TextListe";

export default function Startseite() {
  return (
    <div className="space-y-8">
      <section>
        <h1 className="font-serif text-3xl font-semibold tracking-tight sm:text-4xl">
          Zusammenfassen lernen mit Zeitungsartikeln
        </h1>
        <p className="mt-3 max-w-2xl text-grau">
          Lies einen Artikel, prüfe dein Verständnis, lerne neue Wörter und schreib eine
          Zusammenfassung. Du bekommst eine ausführliche Korrektur, überarbeitest deinen Text – und
          siehst, wie du dich verbesserst.
        </p>
      </section>
      <NurImBrowser>
        <TextListe />
      </NurImBrowser>
    </div>
  );
}
