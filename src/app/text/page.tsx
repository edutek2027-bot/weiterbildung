import type { Metadata } from "next";
import { NurImBrowser } from "@/components/NurImBrowser";
import { Lernstation } from "@/components/lernstation/Lernstation";

export const metadata: Metadata = { title: "Lernstation" };

export default function TextSeite() {
  return (
    <NurImBrowser>
      <Lernstation />
    </NurImBrowser>
  );
}
