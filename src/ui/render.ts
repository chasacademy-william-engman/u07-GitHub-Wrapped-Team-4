// Det som syns på sidan. UI:t vet inte varifrån datan kommer.
// Text utifrån sätts med textContent, aldrig med innerHTML.

// Hjälpfunktioner
import type { Day } from "../domain/year";
function text(tag: string, content: string): HTMLElement {
  const element = document.createElement(tag);
  element.textContent = content;
  return element;
}

function link(content: string, href: string): HTMLAnchorElement {
  const element = document.createElement("a");
  element.textContent = content;
  element.href = href;
  return element;
}

//Här börjar rendering, det är detta som skapar sidan.
// Alltså ingen desgn i HTML utan vi gör allt i kod.
export function renderForm(
  root: HTMLElement,
  onSubmit: (login: string) => void
): void {
  const input = document.createElement("input");
  input.name = "login";
  input.required = true;
  input.autocomplete = "off";

  const label = text("label", "Användarnamn på GitHub ");
  label.append(input);

  const form = document.createElement("form");
  form.append(label, text("button", "Visa året"));

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    onSubmit(input.value.trim());
  });

  const savedLink = link("Sparade år", "#/sparade");

  root.replaceChildren(text("h1", "Året i kod"), form, savedLink);

  input.focus();
}

export function renderYear(
  root: HTMLElement,
  login: string,
  total: number,
  activeDays: number,
  onSave: () => void,
  bestDay: Day | null,
  longestStreak: number,
  topLanguage: string | null,
  summary: string
): void {
  const number = text("p", `${total} bidrag`);
  number.className = "number";

  const activeDaysEl = text("p", `${activeDays} aktiva dagar`);
  activeDaysEl.className = "number";
  
  const saveButton = document.createElement("button");
  saveButton.type = "button";
  saveButton.textContent = "Spara året";

  const message = text("p", "");
  message.setAttribute("role", "status");

  saveButton.addEventListener("click", () => {
    try {
      onSave();
      saveButton.textContent = "Sparat!";
      saveButton.disabled = true;
      message.textContent = "Året är sparat.";
    } catch {
      message.textContent = "Kunde inte spara året.";
    }
  });

  let bestDayText = "Ingen dag";

  if (bestDay !== null) {
    const date = new Date(bestDay.date).toLocaleDateString("sv-SE", {
      day: "numeric",
      month: "long",
      timeZone: "UTC",
    });

    bestDayText = `${date} (${bestDay.count} bidrag)`;
  }
  const summaryEl = text("p", summary);
  summaryEl.className = "summary";

  root.replaceChildren(
    text("h1", `${login}, året i kod`),
    number,
    activeDaysEl,
    saveButton,
    message,
    link("Sparade år", "#/sparade"),
    text("p", `Bästa dagen: ${bestDayText}`),
    text("p", `Längsta sviten: ${longestStreak} dagar`),
    text("p", `Mest använda språket: ${topLanguage ?? "Inget språk"}`),
    summaryEl,
    link("Ett år till", "#/"),
  );
}

// ===== MOSTAFA START - Sida för sparade år =====

export function renderSaved(root: HTMLElement, logins: string[]): void {
  const title = text("h1", "Sparade år"); // Mostafa

  // Mostafa - Visa ett meddelande om listan är tom

  if (logins.length === 0) {
    root.replaceChildren(
      title,
      text("p", "Du har inga sparade år ännu."), // Mostafa
      link("Till startsidan", "#/"),
    );

    return;
  }

  // Mostafa - Skapa en lista med sparade användarnamn

  const list = document.createElement("ul"); // Mostafa

  for (const login of logins) {
    const item = document.createElement("li"); // Mostafa

    const userLink = link(
      login,
      `#/u/${encodeURIComponent(login)}`, // Mostafa
    );

    item.append(userLink);
    list.append(item);
  }

  root.replaceChildren(title, list, link("Till startsidan", "#/"));
}

// ===== MOSTAFA END =====

export function renderLoading(root: HTMLElement, message: string): void {
  root.replaceChildren(text("p", message));
}

export function renderError(root: HTMLElement, message: string): void {
  const error = text("p", message);
  error.className = "error";
  root.replaceChildren(
    text("h1", "Något gick snett"),
    error,
    link("Tillbaka", "#/")
  );
}

export function renderNotFound(root: HTMLElement): void {
  root.replaceChildren(
    text("h1", "Sidan finns inte"),
    link("Till startsidan", "#/")
  );
}
