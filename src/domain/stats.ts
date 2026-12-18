import type { Day } from "./year";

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

export function buildFacts(
  username: string,
  contributions: number,
  year: number
): string[] {
  return [`${username} did ${contributions} contributions during ${year}`];
}
