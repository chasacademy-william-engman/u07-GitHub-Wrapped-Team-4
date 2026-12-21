import type { GitHubSource } from "../domain/ports";
import { parseYear } from "./parse-github";

export const githubLive: GitHubSource = {
  async getYear(login) {
    const response = await fetch(
      `/api/github?login=${encodeURIComponent(login)}`,
    );
    const data: unknown = await response.json();
    return parseYear(data);
  },
};
