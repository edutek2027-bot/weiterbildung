import { NurImBrowser } from "@/components/NurImBrowser";
import { TextListe } from "@/components/TextListe";

export default function Startseite() {
  return (
    <div className="space-y-8">
      <NurImBrowser>
        <TextListe />
      </NurImBrowser>
    </div>
  );
}
