"use client";

import { useEffect, useState } from "react";

/**
 * Kurzes Startbild beim Öffnen der App: Das App-Symbol baut sich auf,
 * dann erscheinen Name und Slogan. Verschwindet nach ca. 2 Sekunden von
 * selbst (reines CSS); Antippen überspringt es.
 * (Die Claude-Seite hat dasselbe Bild direkt im HTML: artifact/vorlage.html.)
 */
export function Startbild() {
  const [weg, setWeg] = useState(false);
  const [entfernt, setEntfernt] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setEntfernt(true), 3000);
    return () => clearTimeout(t);
  }, []);

  if (entfernt) return null;
  return (
    <div
      className={weg ? "startbild sb-sofort-weg" : "startbild"}
      onClick={() => setWeg(true)}
      aria-hidden
    >
      <div className="startbild-inhalt">
        <StartbildSymbol />
        <p className="sb-wort">
          Klar<span>Text</span>
        </p>
        <p className="sb-slogan">Besser schreiben, klarer ausdrücken</p>
      </div>
    </div>
  );
}

const ZEILEN = [222, 246, 270, 294, 318];

function StartbildSymbol() {
  return (
    <svg viewBox="0 0 512 512">
      <rect className="sb-kachel" width="512" height="512" rx="112" fill="#1f6f6b" />
      <rect className="sb-blatt" x="112" y="128" width="288" height="256" rx="24" fill="#faf8f4" />
      <rect
        className="sb-zeile"
        style={{ animationDelay: "0.5s" }}
        x="144"
        y="164"
        width="224"
        height="34"
        rx="8"
        fill="#1f2328"
      />
      {ZEILEN.map((y, i) => (
        <rect
          key={y}
          className="sb-zeile"
          style={{ animationDelay: `${0.62 + i * 0.08}s` }}
          x="144"
          y={y}
          width={i === 4 ? 80 : 104}
          height="10"
          rx="5"
          fill="#9aa3ad"
        />
      ))}
      <rect className="sb-feld" x="268" y="222" width="100" height="106" rx="8" fill="#e3f0ee" />
      <path
        className="sb-haken"
        d="M290 290 l18 18 l38 -46"
        fill="none"
        stroke="#1f6f6b"
        strokeWidth="16"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
