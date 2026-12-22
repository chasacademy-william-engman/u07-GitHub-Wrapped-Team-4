import { githubFake } from "./data/github-fake";
import { isValidLogin } from "./domain/login";
import type { GitHubSource } from "./domain/ports";
import { total, activeDays } from "./domain/stats";

// ===== MOSTAFA START - Importera port och adapter =====

import { savedLocal } from "./data/saved-local"; // Mostafa
import type { SavedYears } from "./domain/ports"; // Mostafa

// ===== MOSTAFA END =====

import {
  renderError,
  renderForm,
  renderLoading,
  renderNotFound,
  renderYear,

  // ===== MOSTAFA START - Importera den nya vyn =====
  renderSaved, // Mostafa
  // ===== MOSTAFA END =====
} from "./ui/render";

import { navigate, startRouter, type Params } from "./ui/router";

// main.ts är den enda filen som känner till alla delar.
// Här väljs adaptrarna, och här kopplas vägarna till vyerna.

// Än så länge finns bara den falska adaptern. När ni har skrivit den riktiga
// väljer ni mellan dem här, till exempel med ?live i adressen:
//
//   const live = new URLSearchParams(location.search).has("live");
//   const github: GitHubSource = live ? githubLive : githubFake;
//
// Samma sak gäller skribenten och de sparade åren.
const github: GitHubSource = githubFake;

// ===== MOSTAFA START - Välj adapter för sparade år =====

const savedYears: SavedYears = savedLocal; // Mostafa

// ===== MOSTAFA END =====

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

async function showYear(params: Params): Promise<void> {
  // Adressen är data utifrån. Ett ogiltigt namn ger "Sidan finns inte".
  const login = params.login;
  if (!isValidLogin(login)) return showNotFound();

  renderLoading(app, "Hämtar året .");

  try {
    const year = await github.getYear(login);

    // Totalen räknas ut från funktionen total som är
    // importerad från stats.ts

    renderYear(
      app,
      year.login,
      total(year.days),
      activeDays(year.days),

      // ===== MOSTAFA START - Callback för att spara året =====

      () => {
        savedYears.save(year.login);
      },

      // ===== MOSTAFA END =====
    );
  } catch (error) {
    renderError(
      app,
      error instanceof Error ? error.message : "Något gick fel.",
    );
  }
}

// ===== MOSTAFA START - Vägen "/sparade" =====

// Mostafa - Hämtar sparade användarnamn och visar dem i vyn.

function showSaved(): void {
  const logins = savedYears.list(); // Mostafa
  renderSaved(app, logins); // Mostafa
}

// ===== MOSTAFA END =====

// --- Allt annat ---

function showNotFound(): void {
  renderNotFound(app);
}

// Vägarna. Routern kör vyn för den väg som matchar adressen.
// Två vägar finns. Den tredje, sidan med de sparade åren, lägger ni till.

startRouter(
  [
    { path: "/", view: showForm },
    { path: "/u/:login", view: showYear },

    // ===== MOSTAFA START - Lägg till vägen för sparade år

    { path: "/sparade", view: showSaved },

    // ===== MOSTAFA END =====
  ],
  showNotFound,
);
