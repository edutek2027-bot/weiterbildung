import { NurImBrowser } from "@/components/NurImBrowser";
import { TextListe } from "@/components/TextListe";

export default function Startseite() {
  return (
    <div className="space-y-8">
      <section>
        <p className="text-sm font-semibold tracking-wide text-akzent uppercase">KlarText</p>
        <h1 className="mt-1 font-serif text-3xl font-semibold tracking-tight sm:text-4xl">
          Besser schreiben, klarer ausdrücken
        </h1>
        <p className="mt-3 max-w-2xl text-grau">
          Lies einen Artikel aus der Zeitung, einem Magazin, einer Fachzeitschrift oder dem
          Internet. Prüfe dein Verständnis, lerne neue Wörter und schreib eine Zusammenfassung. Du
          bekommst eine ausführliche Korrektur, überarbeitest deinen Text – und siehst, wie du dich
          verbesserst.
        </p>
      </section>
      <NurImBrowser>
        <TextListe />
      </NurImBrowser>
    </div>
  );
}
