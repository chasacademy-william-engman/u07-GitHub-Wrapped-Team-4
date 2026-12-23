import type { Writer } from "../domain/ports";

export const writerLive: Writer = {
  async write(facts: string[]): Promise<string> {
    // Skickar faktameningarna till API:et
    const response = await fetch("/api/summary", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ facts }),
    });

    // Läser JSON-svaret (unknown)
    const data: unknown = await response.json();

    // Hanterar misslyckade API-anrop
    if (!response.ok) {
      if (
        typeof data === "object" &&
        data !== null &&
        "error" in data &&
        typeof data.error === "string"
      ) {
        throw new Error(data.error);
      }

      throw new Error(`HTTP ${response.status}`);
    }

    // Validerar text från lyckade API-anrop
    if (
      typeof data === "object" &&
      data !== null &&
      "text" in data &&
      typeof data.text === "string"
    ) {
      return data.text;
    }

    // Fallback om svaret har fel format
    throw new Error("Ogiltigt svar från skribenten.");
  },
};
