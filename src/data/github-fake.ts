import type { GitHubSource } from "../domain/ports";

// Den falska adaptern: ett påhittat år. Inga anrop och ingen nyckel.
// Den uppfyller samma port som den riktiga, så resten av appen märker ingen skillnad.
//
// Det är samma år varje gång, så ni kan räkna ut svaren i huvudet:
// 34 bidrag, bästa dagen är 9 december (7 bidrag), längsta sviten är 5 dagar
// (8–12 december) och det mest använda språket är TypeScript (50 commits).
// Lägg gärna till fler dagar och repon när ni behöver dem.
const slow = new URLSearchParams(location.search).has("slow");

export const githubFake: GitHubSource = {
  async getYear(login) {
    if (slow) await new Promise((resolve) => setTimeout(resolve, 3000));
    return {
      login,
      days: [
        { date: "2026-12-01", count: 3 },
        { date: "2026-12-02", count: 0 },
        { date: "2026-12-03", count: 5 },
        { date: "2026-12-04", count: 2 },
        { date: "2026-12-05", count: 0 },
        { date: "2026-12-06", count: 1 },
        { date: "2026-12-07", count: 0 },
        { date: "2026-12-08", count: 1 },
        { date: "2026-12-09", count: 7 },
        { date: "2026-12-10", count: 2 },
        { date: "2026-12-11", count: 6 },
        { date: "2026-12-12", count: 3 },
        { date: "2026-12-13", count: 0 },
        { date: "2026-12-14", count: 1 },
      ],
      repos: [
        { name: "u06", language: "TypeScript", commits: 40 },
        { name: "vaderappen", language: "JavaScript", commits: 25 },
        { name: "portfolio", language: "CSS", commits: 12 },
        { name: "u07", language: "TypeScript", commits: 10 },
        { name: "dotfiles", language: null, commits: 4 },
      ],
    };
  },
};
