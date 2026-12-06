import type { Metadata, Viewport } from "next";
import { Geist, Source_Serif_4 } from "next/font/google";
import { Startbild } from "@/components/Startbild";
import { Navigation } from "@/components/Navigation";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const serif = Source_Serif_4({
  variable: "--font-serif-artikel",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "KlarText – Besser schreiben, klarer ausdrücken",
    template: "%s · KlarText",
  },
  description:
    "Besser schreiben, klarer ausdrücken: Mit Artikeln Deutsch von B2 Richtung C1 verbessern: lesen, verstehen, Wortschatz, zusammenfassen und ausführliche KI-Korrektur.",
  applicationName: "KlarText",
  icons: { icon: "/icons/icon.svg", apple: "/icons/apple-touch-icon.png" },
  appleWebApp: { capable: true, title: "KlarText", statusBarStyle: "default" },
};

export const viewport: Viewport = {
  themeColor: "#faf8f4",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="de-AT" className={`${geistSans.variable} ${serif.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <Startbild />
        <Navigation />
        <main className="mx-auto w-full max-w-4xl flex-1 px-4 pt-6 pb-28 sm:px-6 sm:pb-12">
          {children}
        </main>
        <footer className="mx-auto hidden w-full max-w-4xl px-6 pb-8 text-xs text-grau sm:block">
          KlarText · Deine Daten bleiben in diesem Browser. Sichere sie regelmäßig unter
          „Einstellungen → Exportieren“.
        </footer>
      </body>
    </html>
  );
}
