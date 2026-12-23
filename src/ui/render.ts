// Det som syns på sidan. UI:t vet inte varifrån datan kommer.
// Text utifrån sätts med textContent, aldrig med innerHTML.

// Hjälpfunktioner
import type { Day } from "../domain/year";

// Bilderna importeras, så att Vite tar med dem i bygget (dist/).
import bearAtWorkUrl from "../../icons/bear-at-work.svg";
import bearPortraitUrl from "../../icons/bear-portrait.svg";
import shuttleUrl from "../../icons/shuttle.svg";

function link(content: string, href: string): HTMLAnchorElement {
  const element = document.createElement("a");
  element.textContent = content;
  element.href = href;
  return element;
}

// Papperskorgen. En fast ikon, så den får läggas in som HTML.
const TRASH_ICON = `<svg viewBox="0 0 20 20" aria-hidden="true">
  <path d="M3.5 5.5h13M8 5.5V4a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v1.5M5 5.5l.8 10.6a1.5 1.5 0 0 0 1.5 1.4h5.4a1.5 1.5 0 0 0 1.5-1.4L15 5.5M8.5 8.5v6M11.5 8.5v6" />
</svg>`;

// Pilen. Också en fast ikon.
const ARROW_ICON = `<svg viewBox="0 0 20 20" aria-hidden="true">
  <path d="M3 10h13m-5-5 5 5-5 5" />
</svg>`;

//Här börjar rendering, det är detta som skapar sidan.
// Alltså ingen desgn i HTML utan vi gör allt i kod.
function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className: string,
  ...children: (Node | string)[]
) {
  const node = document.createElement(tag);
  node.className = className;
  node.append(...children);
  return node;
}

export function renderForm(
  root: HTMLElement,
  onSubmit: (login: string) => void,
): void {
  const input = el("input", "");
  input.id = "github-user";
  input.name = "login";
  input.required = true;
  input.autocomplete = "off";

  const label = el("label", "", "Användarnamn på GitHub");
  label.htmlFor = "github-user";

  const submit = el("button", "button button--primary", "Visa året");
  submit.insertAdjacentHTML("beforeend", ARROW_ICON);

  const form = el(
    "form",
    "username-form",
    label,
    el(
      "div",
      "form-actions",
      el("div", "input-group", el("span", "", "@"), input),
      submit,
    ),
    el("p", "note", "Visar statistik för ett användarnamn."),
  );

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    onSubmit(input.value.trim());
  });

  const bear = el("img", "");
  bear.src = bearAtWorkUrl;
  bear.alt = "Rymdbjörnen kodar på en bärbar dator";

  const intro = el(
    "div",
    "",
    el(
      "h1",
      "hero-title",
      "Året ",
      el("span", "", "i kod", el("span", "accent", ".")),
    ),
    el(
      "p",
      "intro",
      "Se dina GitHub-bidrag, sviter och din mest aktiva dag under 2026.",
    ),
    form,
  );

  const poster = el(
    "figure",
    "poster",
    bear,
    el(
      "figcaption",
      "",
      el("span", "", "Rymdbjörnen"),
      el("span", "accent", "2026"),
    ),
  );

  root.replaceChildren(el("section", "home", intro, poster));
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
  summary: string,
  isSaved: boolean,
  onRemove: () => void,
): void {
  // Rubrik och användarnamn
  const context = el(
    "p",
    "",
    el("bdi", "", `@${login}`),
    el("span", "", "1 jan – 31 dec"),
  );
  context.id = "recap-context";

  const header = el(
    "header",
    "recap-header",
    el("h1", "page-title", el("span", "accent", "2026"), " i kod"),
    el("div", "recap-meta", context),
  );

  // Totalen
  const bear = el("img", "");
  bear.src = bearPortraitUrl;
  bear.alt = "";

  const totalBox = el(
    "section",
    "total",
    el(
      "div",
      "",
      el("h2", "", "Totalt antal bidrag"),
      el("p", "total-value", total.toLocaleString("sv-SE")),
    ),
    bear,
  );

  // Höjdpunkter
  let bestDayValue = el("dd", "", "Ingen dag");

  if (bestDay !== null) {
    const date = new Date(bestDay.date).toLocaleDateString("sv-SE", {
      day: "numeric",
      month: "long",
      timeZone: "UTC",
    });
    bestDayValue = el(
      "dd",
      "",
      date,
      el("span", "", `${bestDay.count} bidrag den dagen`),
    );
  }

  const highlights = el(
    "section",
    "highlights",
    el("h2", "", "Höjdpunkter"),
    el(
      "dl",
      "",
      el(
        "div",
        "",
        el("dt", "", "Aktiva dagar"),
        el("dd", "", days(activeDays)),
      ),
      el(
        "div",
        "",
        el("dt", "", "Längsta svit"),
        el("dd", "", days(longestStreak)),
      ),
      el("div", "", el("dt", "", "Mest aktiva dag"), bestDayValue),
      el(
        "div",
        "",
        el("dt", "", "Mest använda språk"),
        el("dd", "", topLanguage ?? "Inget språk"),
      ),
    ),
  );

  // Sammanfattning
  const summaryBox = el(
    "section",
    "summary",
    el("h2", "", "Ditt år i ord"),
    el("p", "", summary),
  );

  // Knappar
  const status = el("p", "note");
  status.id = "save-status";
  status.setAttribute("role", "status");

  const saveButton = el("button", "button button--primary");
  saveButton.type = "button";

  let saved = isSaved;

  // Sparat år: knappen tar bort det. Inte sparat: knappen sparar det.
  function showSaveState(): void {
    if (saved) {
      saveButton.className = "button button--secondary";
      saveButton.replaceChildren();
      saveButton.insertAdjacentHTML("beforeend", TRASH_ICON);
      saveButton.append("Ta bort sparad");
    } else {
      saveButton.className = "button button--primary";
      saveButton.replaceChildren("Spara");
    }
  }

  showSaveState();

  saveButton.addEventListener("click", () => {
    try {
      if (saved) {
        onRemove();
        saved = false;
        status.textContent = "Året är borttaget från sparade år.";
      } else {
        onSave();
        saved = true;
        status.textContent = "Året är sparat.";
      }
      showSaveState();
    } catch {
      status.textContent = saved
        ? "Kunde inte ta bort året."
        : "Kunde inte spara året.";
    }
  });

  const again = el("a", "text-action");
  again.href = "#/";
  again.innerHTML = `
    <svg viewBox="0 0 20 20" aria-hidden="true">
      <path d="M3 9a7 7 0 1 1 2 6m-2-11v5h5" />
    </svg>
    Börja om`;

  root.replaceChildren(
    el(
      "article",
      "recap",
      header,
      totalBox,
      highlights,
      summaryBox,
      el("div", "recap-actions", saveButton, again),
      status,
    ),
  );
}

function days(count: number): string {
  return count === 1 ? "1 dag" : `${count} dagar`;
}

export function renderSaved(
  root: HTMLElement,
  logins: string[],
  onRemove: (login: string) => void,
): void {
  const title = el("h1", "page-title", "Sparade år");

  if (logins.length === 0) {
    const start = link("Visa ett år", "#/");
    start.className = "button button--primary";

    const empty = el(
      "div",
      "archive-empty",
      el("h2", "", "Inga sparade år ännu"),
      el(
        "p",
        "",
        "Tryck på Spara i en årsöversikt så hittar du den här sedan.",
      ),
      start,
    );

    root.replaceChildren(el("section", "archive", title, empty));
    return;
  }

  const list = el("ul", "saved-list");

  for (const login of logins) {
    const userLink = link("", `#/u/${encodeURIComponent(login)}`);
    userLink.append(
      el("span", "", el("bdi", "", `@${login}`), el("span", "note", "2026")),
    );
    // Bara den fasta pilen läggs in som HTML, aldrig användarnamnet
    userLink.insertAdjacentHTML("beforeend", ARROW_ICON);

    const removeButton = el("button", "icon-button");
    removeButton.type = "button";
    removeButton.setAttribute("aria-label", `Ta bort @${login}`);
    removeButton.title = "Ta bort";
    removeButton.insertAdjacentHTML("beforeend", TRASH_ICON);
    removeButton.addEventListener("click", () => onRemove(login));

    list.append(el("li", "", userLink, removeButton));
  }

  root.replaceChildren(el("section", "archive", title, list));
}

export function renderNotFound(root: HTMLElement): void {
  const start = link("Till startsidan", "#/");
  start.className = "button button--primary";

  root.replaceChildren(
    el(
      "section",
      "archive",
      el("h1", "page-title", "Sidan finns inte"),
      el("p", "intro", "Kontrollera adressen eller börja om från startsidan."),
      start,
    ),
  );
}

export function renderLoading(
  root: HTMLElement,
  message: string,
): () => Promise<void> {
  const status = el("p", "intro", message);
  status.setAttribute("role", "status");

  const steps = ["Redo", "På väg", "Framme"].map((name, index) =>
    el("li", "", el("span", "", `0${index + 1}`), name),
  );

  function showStep(active: number): void {
    steps.forEach((step, index) => {
      if (index === active) step.setAttribute("aria-current", "step");
      else step.removeAttribute("aria-current");
    });
  }

  const shuttle = el("img", "");
  shuttle.src = shuttleUrl;
  shuttle.alt = "";
  shuttle.width = 360;
  shuttle.height = 280;

  root.replaceChildren(
    el(
      "section",
      "launch",
      el(
        "div",
        "",
        el("h1", "page-title", "Vi har ", el("span", "accent", "lyft.")),
        status,
        el("ol", "steps", ...steps),
      ),
      el("div", "shuttle", shuttle),
    ),
  );

  showStep(0); // Redo
  const timer = setTimeout(() => showStep(1), 800); // På väg

  // Anropas när datan har kommit: visar "Framme" en kort stund
  return async () => {
    clearTimeout(timer);
    showStep(2);
    await new Promise((resolve) => setTimeout(resolve, 700));
  };
}

export function renderError(root: HTMLElement, message: string): void {
  const retry = el("button", "button button--primary", "Försök igen");
  retry.type = "button";
  retry.addEventListener("click", () => location.reload());

  const back = link("Börja om", "#/");
  back.className = "text-action";

  root.replaceChildren(
    el(
      "section",
      "archive",
      el("h1", "page-title", "Något gick snett"),
      el("p", "intro", message),
      retry,
      back,
    ),
  );
}
