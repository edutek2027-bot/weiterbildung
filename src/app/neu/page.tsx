import type { Metadata } from "next";
import { NurImBrowser } from "@/components/NurImBrowser";
import { NeuerText } from "@/components/NeuerText";

export const metadata: Metadata = { title: "Neuer Text" };

export default function NeuSeite() {
  return (
    <div className="space-y-6">
      <h1 className="font-serif text-3xl font-semibold tracking-tight">Neuer Text</h1>
      <NurImBrowser>
        <NeuerText />
      </NurImBrowser>
    </div>
  );
}
