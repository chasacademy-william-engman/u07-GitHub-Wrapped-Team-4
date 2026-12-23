import type { Day, Repo } from "./year";

// Statistiken räknas fram här, med rena funktioner:
// samma data in ger alltid samma svar ut.
//
// Startrepot räknar fram en enda sak: antalet bidrag. Resten skriver ni,
// till exempel den bästa dagen, den längsta sviten och det mest använda språket.

// Räknar ut totala bidrag på ett år
export function total(days: Day[]): number {
  return days.reduce((sum, day) => sum + day.count, 0);
}

// #1 Filtrerar bort dagar där count är 0 (icke aktiva)
// och adderar ihop de aktiva dagarnas count och returnerar.
export function activeDays(days: Day[]): number {
  return days.filter((day) => day.count !== 0).length;
}

export function bestDay(days: Day[]): Day | null {
  let best: Day | null = null;

  for (const day of days) {
    if (day.count === 0) continue;

    if (best === null || day.count > best.count) {
      best = day;
    }
  }

  return best;
}

export function longestStreak(days: Day[]): number {
  let current = 0;
  let longest = 0;

  for (const day of days) {
    if (day.count > 0) {
      current++;
    } else {
      current = 0;
    }

    if (current > longest) {
      longest = current;
    }
  }

  return longest;
}

export function topLanguage(repos: Repo[]): string | null {
  let best: string | null = null;
  let mostCommits = 0;

  for (const repo of repos) {
    if (repo.language === null) {
      continue;
    }

    const commits = repos
      .filter((r) => r.language === repo.language)
      .reduce((sum, r) => sum + r.commits, 0);

    if (best === null || commits > mostCommits) {
      best = repo.language;
      mostCommits = commits;
    }
  }

  return best;
}

export function buildFacts(
  username: string,
  contributions: number,
  year: number,
): string[] {
  return [`${username} gjorde ${contributions} bidrag under ${year}`];
}
