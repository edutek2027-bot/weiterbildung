/**
 * Verbindung zur Anthropic-API (nur auf dem Server!).
 *
 * Der API-Schlüssel kommt aus der Umgebungsvariable ANTHROPIC_API_KEY und
 * gelangt nie in den Browser. Das Modell lässt sich über CLAUDE_MODELL ändern.
 */
import Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import type { z } from "zod";

/** Standard: Claude Sonnet 5.5 – gutes Verhältnis von Qualität und Preis. */
export const MODELL = process.env.CLAUDE_MODELL?.trim() || "claude-sonnet-5-5";

/**
 * Serverseitige Ausweichlösung: Lehnt das Modell eine Anfrage aus
 * Sicherheitsgründen ab (sehr selten), übernimmt automatisch ein anderes
 * Modell. Nur für Modelle, die das unterstützen.
 */
const MIT_FALLBACK = /^claude-(sonnet-5-5|opus-5-5|opus-5|fable-5)/.test(MODELL);

export class KiFehler extends Error {
  constructor(
    message: string,
    public status = 500,
  ) {
    super(message);
  }
}

let client: Anthropic | null = null;
function getClient() {
  if (!process.env.ANTHROPIC_API_KEY) {
    throw new KiFehler(
      "Der API-Schlüssel fehlt. Bitte ANTHROPIC_API_KEY als Umgebungsvariable eintragen (siehe README).",
      500,
    );
  }
  client ??= new Anthropic();
  return client;
}

export type Aufwand = "low" | "medium" | "high";

export async function frageClaude<S extends z.ZodType>(opts: {
  schema: S;
  system: string;
  nachricht: string;
  aufwand: Aufwand;
  maxTokens?: number;
}): Promise<z.infer<S>> {
  const anthropic = getClient();

  try {
    const antwort = await anthropic.beta.messages.parse({
      model: MODELL,
      max_tokens: opts.maxTokens ?? 16000,
      system: opts.system,
      messages: [{ role: "user", content: opts.nachricht }],
      output_config: {
        format: betaZodOutputFormat(opts.schema),
        effort: opts.aufwand,
      },
      ...(MIT_FALLBACK
        ? { betas: ["server-side-fallback-2026-07-01"], fallbacks: "default" as const }
        : {}),
    });

    if (antwort.stop_reason === "refusal") {
      throw new KiFehler(
        "Die KI konnte diese Anfrage leider nicht bearbeiten. Bitte versuche es mit einem anderen Text.",
        422,
      );
    }
    if (antwort.stop_reason === "max_tokens") {
      throw new KiFehler(
        "Die Antwort der KI war zu lang und wurde abgeschnitten. Bitte versuche es mit einem kürzeren Text.",
        422,
      );
    }
    if (!antwort.parsed_output) {
      throw new KiFehler(
        "Die Antwort der KI war unvollständig. Bitte noch einmal versuchen.",
        502,
      );
    }
    return antwort.parsed_output as z.infer<S>;
  } catch (fehler) {
    if (fehler instanceof KiFehler) throw fehler;
    if (fehler instanceof Anthropic.AuthenticationError) {
      throw new KiFehler("Der API-Schlüssel ist ungültig. Bitte in Vercel prüfen.", 500);
    }
    if (fehler instanceof Anthropic.PermissionDeniedError) {
      throw new KiFehler(
        "Kein Zugriff auf das KI-Modell. Bitte Guthaben und Einstellungen in der Anthropic Console prüfen.",
        500,
      );
    }
    if (fehler instanceof Anthropic.RateLimitError) {
      throw new KiFehler(
        "Gerade sind zu viele Anfragen unterwegs (oder das Ausgabenlimit ist erreicht). Bitte in einer Minute noch einmal versuchen.",
        429,
      );
    }
    if (fehler instanceof Anthropic.BadRequestError) {
      console.error("Anthropic BadRequest:", fehler.message);
      throw new KiFehler(
        "Die Anfrage wurde abgelehnt. Ist vielleicht das Guthaben aufgebraucht? (Details im Server-Log)",
        400,
      );
    }
    if (fehler instanceof Anthropic.APIConnectionError) {
      throw new KiFehler("Keine Verbindung zur KI. Bitte später erneut versuchen.", 503);
    }
    if (fehler instanceof Anthropic.APIError) {
      console.error("Anthropic API-Fehler:", fehler.status, fehler.message);
      throw new KiFehler("Die KI ist gerade nicht erreichbar. Bitte später erneut versuchen.", 503);
    }
    console.error(fehler);
    throw new KiFehler("Unerwarteter Fehler. Bitte noch einmal versuchen.", 500);
  }
}
