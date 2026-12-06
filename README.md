# KlarText – Besser schreiben, klarer ausdrücken

Eine Web-App für Studierende (Deutsch als Zweitsprache, Niveau B1–C1), die mit
Artikeln (aus Zeitungen, Magazinen, Fachzeitschriften oder dem Internet) ihr Deutsch Richtung C1 verbessern wollen.

**Ablauf für Lernende:**

1. **Text eingeben** – einen Artikel einfügen (Titel, Quelle, Autor:in, Datum, Text)
   oder einen fiktiven **Übungstext** zu einem Thema erzeugen lassen (B1/B2/C1).
2. **Verstehen** – 5 Fragen (richtig/falsch und offen) mit Auflösung.
3. **Wortschatz** – 8–10 wichtige Wörter und Wendungen mit Erklärung, Beispiel und
   Synonym; speicherbar in der eigenen Lernliste.
4. **Schreiben** – Zusammenfassung mit Wortzähler, Ziellänge (¼–⅓ des Originals)
   und Checkliste (Einleitungssatz, Präsens, Konjunktiv I, keine eigene Meinung).
5. **Korrektur** – ausführliche KI-Korrektur in 7 Teilen: Gesamteindruck und Niveau,
   Inhalt Satz für Satz, Aufbau, Sprache (Tabelle nach Fehlertyp), Stil, Lob und
   drei Lernziele. Danach **überarbeiten** und erneut einreichen. Erst nach der
   ersten Überarbeitung lässt sich eine **Musterfassung** anzeigen.
6. **Fortschritt** – Niveau-Verlauf, häufigste Fehlertypen über die Zeit, alle
   Texte und Fassungen.

Die App funktioniert am Handy (Android und iOS) und lässt sich dort wie eine App
auf den Startbildschirm legen (siehe unten).

---

## Inhalt

- [Was kostet das?](#was-kostet-das)
- [Online stellen mit Vercel (empfohlen)](#online-stellen-mit-vercel-empfohlen)
- [Den API-Schlüssel besorgen](#den-api-schlüssel-besorgen)
- [Ausgabenlimit setzen (wichtig!)](#ausgabenlimit-setzen-wichtig)
- [Auf dem Handy installieren](#auf-dem-handy-installieren)
- [Wo werden die Daten gespeichert?](#wo-werden-die-daten-gespeichert)
- [Änderungen und Updates](#änderungen-und-updates)
- [Auf dem eigenen Computer starten (optional)](#auf-dem-eigenen-computer-starten-optional)
- [Häufige Probleme](#häufige-probleme)
- [Für Entwickler:innen: Aufbau des Projekts](#für-entwicklerinnen-aufbau-des-projekts)

---

## Was kostet das?

- **Vercel** (Hosting): Der kostenlose „Hobby“-Plan reicht für den Anfang.
- **Anthropic** (die KI Claude): Du zahlst nach Nutzung. Die App verwendet
  **Claude Sonnet 5.5**, ein günstiges und gutes Modell.
  Grobe Schätzung (ohne Gewähr):
  - Fragen oder Wortschatz zu einem Text: ca. 1–2 Cent
  - eine Korrektur: ca. 3–6 Cent
  - ein vollständig bearbeiteter Text mit Überarbeitung: **ca. 10–20 Cent**

  Mit einem [Ausgabenlimit](#ausgabenlimit-setzen-wichtig) stellst du sicher, dass
  nie mehr verbraucht wird, als du festlegst.

---

## Online stellen mit Vercel (empfohlen)

Du brauchst dafür **nichts zu installieren** – alles passiert im Browser.

1. **Vercel-Konto anlegen:** Öffne <https://vercel.com/signup> und melde dich mit
   deinem **GitHub-Konto** an („Continue with GitHub“).
2. **Projekt importieren:** Klicke auf **„Add New…“ → „Project“**. Wähle das
   Repository **`weiterbildung`** und klicke auf **„Import“**.
   (Falls es nicht angezeigt wird: „Adjust GitHub App Permissions“ anklicken und
   Vercel Zugriff auf das Repository geben.)
3. **Einstellungen:** Vercel erkennt automatisch „Next.js“. Du musst nichts ändern.
4. **API-Schlüssel eintragen:** Klappe **„Environment Variables“** auf und trage ein:
   - **Name:** `ANTHROPIC_API_KEY`
   - **Value:** dein Schlüssel (beginnt mit `sk-ant-…`, siehe nächster Abschnitt)

   Klicke auf **„Add“**.
5. Klicke auf **„Deploy“**. Nach 1–2 Minuten bekommst du eine Adresse wie
   `https://weiterbildung-xyz.vercel.app`. **Fertig!** Diese Adresse kannst du
   deinen Studierenden geben und in deinem Bildungsportal verlinken.

> **Branch:** Vercel veröffentlicht automatisch den Hauptzweig (`main`). Solange
> die App nur auf einem anderen Zweig liegt, erstellt Vercel dafür eine
> „Preview“-Adresse. Für die dauerhafte Adresse den Zweig in `main` übernehmen
> (auf GitHub: „Pull Request“ → „Merge“).

**Eigene Adresse (optional):** In Vercel unter *Settings → Domains* kannst du eine
eigene Domain verbinden oder den Namen ändern, z. B. `klartext.vercel.app`.

---

## Den API-Schlüssel besorgen

1. Öffne <https://console.anthropic.com> und lege ein Konto an.
2. Unter **„Billing“** (Abrechnung) ein Zahlungsmittel hinterlegen und etwas
   Guthaben kaufen (z. B. 5–10 USD reichen für viele Korrekturen).
3. Unter **„API Keys“** auf **„Create Key“** klicken, einen Namen vergeben
   (z. B. „KlarText“) und den Schlüssel **kopieren**. Er wird nur einmal
   angezeigt!
4. Den Schlüssel bei Vercel als `ANTHROPIC_API_KEY` eintragen (siehe oben).

**Sicherheit:**
- Der Schlüssel wird **nur auf dem Server** verwendet. Er ist im Browser der
  Studierenden nicht sichtbar.
- Schreib den Schlüssel **niemals** in eine Datei im Repository, in eine E-Mail
  oder in einen Chat.
- Falls er doch einmal öffentlich wird: In der Anthropic Console löschen und einen
  neuen erstellen; dann bei Vercel ersetzen (*Settings → Environment Variables*)
  und neu veröffentlichen (*Deployments → … → Redeploy*).

---

## Ausgabenlimit setzen (wichtig!)

Die App ist **offen zugänglich** – wer die Adresse kennt, kann sie nutzen und
verbraucht damit dein Guthaben. Darum:

1. In der Anthropic Console unter **„Limits“** bzw. **„Spend limits“** ein
   **monatliches Limit** setzen (z. B. 20 USD).
2. Am besten **kein automatisches Aufladen** aktivieren – dann wird nie mehr
   als das vorhandene Guthaben verbraucht.

Ist das Limit erreicht, zeigt die App eine verständliche Meldung an, bis wieder
Guthaben vorhanden ist. Zusätzlich begrenzt die App die Länge der Texte
(Artikel max. ca. 3.500 Wörter, Zusammenfassung max. ca. 1.200 Wörter).

---

## Auf dem Handy installieren

- **iPhone/iPad (Safari):** Adresse öffnen → Teilen-Symbol → **„Zum
  Home-Bildschirm“**.
- **Android (Chrome):** Adresse öffnen → Menü (⋮) → **„App installieren“** bzw.
  **„Zum Startbildschirm hinzufügen“**.

---

## Wo werden die Daten gespeichert?

- Alle Texte, Fassungen, Korrekturen und Vokabeln liegen **nur im Browser** des
  jeweiligen Geräts (localStorage). Es gibt keine Datenbank und keine Logins.
- Für Korrekturen werden Artikel und Zusammenfassung an die Anthropic-API
  geschickt, aber nicht veröffentlicht.
- **Wichtig für Studierende:** Daten gehen verloren, wenn der Browserverlauf
  gelöscht wird. Darum regelmäßig unter **Einstellungen → Sicherung
  herunterladen** eine JSON-Datei speichern. Mit **Sicherung importieren** lassen
  sich die Daten wiederherstellen oder auf ein anderes Gerät übertragen.

---

## Änderungen und Updates

Jede Änderung, die auf GitHub im Zweig `main` landet, veröffentlicht Vercel
automatisch neu. Du musst nichts weiter tun.

**Anderes KI-Modell verwenden (optional):** Bei Vercel eine weitere
Umgebungsvariable `CLAUDE_MODELL` anlegen, z. B. mit dem Wert `claude-opus-5-5`
(genauer, aber etwa doppelt so teuer) oder `claude-haiku-5-5` (sehr günstig,
aber weniger gründlich). Danach neu veröffentlichen (*Redeploy*).

**Korrekturregeln anpassen:** Alle Anweisungen an die KI stehen in
[`src/server/prompts.ts`](src/server/prompts.ts) – in normaler Sprache. Dort
lassen sich Ton und Regeln ändern.

---

## Auf dem eigenen Computer starten (optional)

Nur nötig, wenn du selbst etwas ausprobieren oder entwickeln möchtest.

1. [Node.js](https://nodejs.org) (Version 20 oder neuer) installieren.
2. Im Projektordner ein Terminal öffnen und die Pakete installieren:

   ```bash
   npm install
   ```

3. Die Datei `.env.example` kopieren und die Kopie `.env.local` nennen. Darin
   deinen API-Schlüssel eintragen. (`.env.local` wird nie hochgeladen.)
4. Die App starten:

   ```bash
   npm run dev
   ```

5. Im Browser <http://localhost:3000> öffnen.

---

## Häufige Probleme

| Meldung in der App | Lösung |
|---|---|
| „Der API-Schlüssel fehlt“ | Bei Vercel `ANTHROPIC_API_KEY` eintragen, dann *Redeploy*. |
| „Der API-Schlüssel ist ungültig“ | Schlüssel in der Anthropic Console prüfen bzw. neu erstellen. |
| „… zu viele Anfragen … Ausgabenlimit“ | Kurz warten. Wenn es bleibt: Guthaben/Limit in der Anthropic Console prüfen. |
| „Die KI hat zu lange gebraucht“ | Noch einmal versuchen; bei sehr langen Artikeln den Text kürzen. |
| Daten sind weg | Wurde der Browserverlauf gelöscht oder ein anderes Gerät/ein anderer Browser verwendet? Sicherung importieren. |

Fehlerdetails findest du bei Vercel unter *Project → Logs*.

---

## Für Entwickler:innen: Aufbau des Projekts

- **Next.js 16** (App Router, TypeScript, Tailwind CSS 4), Deployment auf Vercel
- **KI:** `@anthropic-ai/sdk`, Structured Outputs (Zod-Schemas) – jede KI-Antwort
  wird gegen ein Schema geprüft. Standardmodell `claude-sonnet-5-5` mit
  serverseitigem Fallback bei Ablehnungen.

```
src/
├─ app/                    Seiten und API
│  ├─ page.tsx             Start: meine Texte
│  ├─ neu/                 Artikel einfügen / Übungstext erzeugen
│  ├─ text/                Lernstation (?id=…): Lesen → Verstehen → Wortschatz → Schreiben → Korrektur
│  ├─ wortschatz/          Lernliste mit Abfragemodus
│  ├─ fortschritt/         Niveau-Verlauf, Fehlertypen, alle Fassungen
│  ├─ einstellungen/       Niveau, Export/Import, Daten löschen
│  ├─ api/                 Server-Routen: uebungstext, fragen, wortschatz, korrektur, musterfassung
│  └─ manifest.ts          Installierbar am Handy
├─ components/             Oberfläche (lernstation/ = die einzelnen Schritte)
├─ lib/
│  ├─ schemas.ts           Form aller KI-Antworten (Zod)
│  ├─ typen.ts             Datenstruktur, Übungstypen (Phase 2 vorbereitet)
│  ├─ speicher.ts          localStorage – später durch Datenbank ersetzbar
│  └─ checkliste.ts        automatische Schreib-Hinweise
└─ server/
   ├─ claude.ts            Anthropic-Client, Fehlerbehandlung
   ├─ prompts.ts           Anweisungen und Korrekturregeln für die KI
   └─ anfragen.ts          Prüfung und Längenbegrenzung der Anfragen
```

**Phase 2 (vorbereitet):** Weitere Übungstypen (Stellungnahme, Leserbrief,
formelle E-Mail, Grafikbeschreibung, Paraphrasieren, Grammatik, Vorlesen,
mündliche Zusammenfassung) werden in `UEBUNGSTYPEN` (`src/lib/typen.ts`)
freigeschaltet und bekommen je einen Prompt und eine Checkliste. Für die
Lehrkraft-Ansicht wird `src/lib/speicher.ts` durch eine Datenbank mit Login
ersetzt.
