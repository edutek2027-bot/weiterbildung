/**
 * Navigation über den #-Teil der Adresse (Claude-Seiten erlauben nur #name):
 *   /            → #texte
 *   /neu         → #neu
 *   /text?id=X   → #text-X
 */
import { useSyncExternalStore } from "react";

const SEITEN = ["neu", "wortschatz", "fortschritt", "einstellungen"];

export function zuHash(pfad: string): string {
  const [p, q = ""] = pfad.split("?");
  if (p === "/text") {
    const id = new URLSearchParams(q).get("id");
    return id ? `#text-${id}` : "#texte";
  }
  const name = p.replace(/^\//, "");
  return SEITEN.includes(name) ? `#${name}` : "#texte";
}

export function ausHash(hash: string): { pfad: string; id: string | null } {
  const h = hash.replace(/^#/, "");
  if (h.startsWith("text-")) return { pfad: "/text", id: h.slice(5) };
  if (SEITEN.includes(h)) return { pfad: `/${h}`, id: null };
  return { pfad: "/", id: null };
}

function abonnieren(f: () => void) {
  window.addEventListener("hashchange", f);
  return () => window.removeEventListener("hashchange", f);
}

export function useHash(): string {
  return useSyncExternalStore(abonnieren, () => window.location.hash, () => "");
}

export function gehe(pfad: string) {
  window.location.hash = zuHash(pfad);
  window.scrollTo({ top: 0 });
}
