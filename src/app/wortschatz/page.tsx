import type { Metadata } from "next";
import { Lernliste } from "@/components/Lernliste";
import { NurImBrowser } from "@/components/NurImBrowser";

export const metadata: Metadata = { title: "Wortschatz" };

export default function WortschatzSeite() {
  return (
    <div className="space-y-6">
      <h1 className="font-serif text-3xl font-semibold tracking-tight">Meine Lernliste</h1>
      <NurImBrowser>
        <Lernliste />
      </NurImBrowser>
    </div>
  );
}
