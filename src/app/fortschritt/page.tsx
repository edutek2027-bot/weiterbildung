import type { Metadata } from "next";
import { Fortschritt } from "@/components/Fortschritt";
import { NurImBrowser } from "@/components/NurImBrowser";

export const metadata: Metadata = { title: "Fortschritt" };

export default function FortschrittSeite() {
  return (
    <div className="space-y-6">
      <h1 className="font-serif text-3xl font-semibold tracking-tight">Fortschritt</h1>
      <NurImBrowser>
        <Fortschritt />
      </NurImBrowser>
    </div>
  );
}
