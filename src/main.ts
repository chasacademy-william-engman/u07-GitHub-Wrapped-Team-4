import { githubFake } from "./data/github-fake";
import { writerFake } from "./data/writer-fake";
import { writerLive } from "./data/writer-live";
import { githubLive } from "./data/github-live";
import { isValidLogin } from "./domain/login";
import {
  total,
  activeDays,
  buildFacts,
  bestDay,
  longestStreak,
  topLanguage,
} from "./domain/stats";
import type { GitHubSource, Writer, SavedYears } from "./domain/ports";
import { savedLocal } from "./data/saved-local";
import {
  renderError,
  renderForm,
  renderLoading,
  renderNotFound,
  renderYear,
  renderSaved,
} from "./ui/render";

import { navigate, startRouter, type Params } from "./ui/router";

// main.ts är den enda filen som känner till alla delar.
// Här väljs adaptrarna, och här kopplas vägarna till vyerna.

// Än så länge finns bara den falska adaptern. När ni har skrivit den riktiga
// väljer ni mellan dem här, till exempel med ?live i adressen:

const live = new URLSearchParams(location.search).has("live");
const github: GitHubSource = live ? githubLive : githubFake;
// Väljer skribent beroende på live (Writer)
const writer: Writer = live ? writerLive : writerFake;

const savedYears: SavedYears = savedLocal;

function findApp(): HTMLElement {
  const element = document.querySelector<HTMLElement>("#app");
  if (!element) throw new Error("Hittar inte #app i index.html.");
  return element;
}

const app = findApp();

// --- Vägen "/": formuläret ---

function showForm(): void {
  renderForm(app, goToYear);
}

// Formuläret anropar den här när användaren har skrivit ett namn.
function goToYear(login: string): void {
  navigate(`/u/${encodeURIComponent(login)}`);
}

// --- Vägen "/u/:login": någons år ---

//Funktionen ansvarar för allt som ska hända när användaren vill se sitt år i kod.
async function showYear(params: Params): Promise<void> {
  // Adressen är data utifrån. Ett ogiltigt namn ger "Sidan finns inte".
  const login = params.login;
  if (!isValidLogin(login)) return showNotFound();

  renderLoading(app, "Hämtar året .");

  const arrive = renderLoading(app, "Hämtar året.");
  const startHash = location.hash;

  try {
    //github = githubFake
    const year = await github.getYear(login);

    // Hämtar login från year-objektet (string), från year.ts
    const username = year.login;
    // Hämtar days från year-objektet, summerar via stats.ts (number)
    const contributions = total(year.days);
    // Årtalet som uppgiften avser (number)
    const yearNumber = 2026;

    // Bygger faktameningar via stats.ts (string[])
    const facts = buildFacts(username, contributions, yearNumber);

    let summary: string;

    try {
      summary = await writer.write(facts);
    } catch (error) {
      console.error("Sammanfattningen misslyckades:", error);
      summary = "Sammanfattningen kunde inte hämtas.";
    }

    await arrive(); // Visar "Framme" en kort stund
    if (location.hash !== startHash) return; // Användaren har gått vidare

    // Totalen räknas ut från funktionen total som är
    // importerad från stats.ts

    renderYear(
      app,
      year.login,
      total(year.days),
      activeDays(year.days),
      () => {
        savedYears.save(year.login);
      },
      bestDay(year.days),
      longestStreak(year.days),
      topLanguage(year.repos),
      summary,
      savedYears
        .list()
        .some((name) => name.toLowerCase() === year.login.toLowerCase()),
      () => {
        savedYears.remove(year.login);
      },
    );
  } catch (error) {
    renderError(
      app,
      error instanceof Error ? error.message : "Något gick fel.",
    );
  }
}

function showSaved(): void {
  const logins = savedYears.list();
  renderSaved(app, logins, removeSaved);
}

function removeSaved(login: string): void {
  savedYears.remove(login);
  showSaved();
}

function showNotFound(): void {
  renderNotFound(app);
}

// Vägarna. Routern kör vyn för den väg som matchar adressen.
// Två vägar finns. Den tredje, sidan med de sparade åren, lägger ni till.

startRouter(
  [
    { path: "/", view: showForm },
    { path: "/u/:login", view: showYear },
    { path: "/sparade", view: showSaved },
  ],
  showNotFound,
);
