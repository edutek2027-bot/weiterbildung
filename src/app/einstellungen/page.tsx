import type { Metadata } from "next";
import { Einstellungen } from "@/components/Einstellungen";
import { NurImBrowser } from "@/components/NurImBrowser";

export const metadata: Metadata = { title: "Einstellungen" };

export default function EinstellungenSeite() {
  return (
    <div className="space-y-6">
      <h1 className="font-serif text-3xl font-semibold tracking-tight">Einstellungen</h1>
      <NurImBrowser>
        <Einstellungen />
      </NurImBrowser>
    </div>
  );
}
