import type { GitHubSource } from "../domain/ports";
import { isRecord, parseYear } from "./parse-github";

export const githubLive: GitHubSource = {
  async getYear(login) {
    const response = await fetch(
      `/api/github?login=${encodeURIComponent(login)}`,
    );

    let data: unknown;
    try {
      data = await response.json();
    } catch {
      throw new Error(
        `Servern svarade inte (status ${response.status}). Försök igen om en stund.`,
      );
    }

    if (!response.ok) {
      const message =
        isRecord(data) && typeof data.error === "string"
          ? data.error
          : `Något gick fel (status ${response.status}).`;
      throw new Error(message);
    }

    return parseYear(data);
  },
};
