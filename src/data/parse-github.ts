import type { Year } from "../domain/year";

// Så ser GitHubs poster ut i svaret från /api/github.
type GitHubDay = { date: string; contributionCount: number };
type GitHubRepo = {
  name: string;
  primaryLanguage: string | null;
  totalCount: number;
};

export const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

const isGitHubDay = (value: unknown): value is GitHubDay =>
  isRecord(value) &&
  typeof value.date === "string" &&
  typeof value.contributionCount === "number";

const isGitHubRepo = (value: unknown): value is GitHubRepo =>
  isRecord(value) &&
  typeof value.name === "string" &&
  (typeof value.primaryLanguage === "string" ||
    value.primaryLanguage === null) &&
  typeof value.totalCount === "number";

// Gränsen: här blir unknown till Year. Resten av appen litar på typerna.
export function parseYear(data: unknown): Year {
  if (!isRecord(data) || typeof data.login !== "string") {
    throw new Error("Svaret från GitHub saknar login eller har fel typ.");
  }
  const { contributionDays, repositories } = data;
  if (
    !Array.isArray(contributionDays) ||
    !contributionDays.every(isGitHubDay)
  ) {
    throw new Error("Svaret från GitHub har trasiga dagar.");
  }
  if (!Array.isArray(repositories) || !repositories.every(isGitHubRepo)) {
    throw new Error("Svaret från GitHub har trasiga repon.");
  }

  // Översätt GitHubs namn till domänens
  return {
    login: data.login,
    days: contributionDays.map((day) => ({
      date: day.date,
      count: day.contributionCount,
    })),
    repos: repositories.map((repo) => ({
      name: repo.name,
      language: repo.primaryLanguage,
      commits: repo.totalCount,
    })),
  };
}
