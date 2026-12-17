// Det som syns på sidan. UI:t vet inte varifrån datan kommer.
// Text utifrån sätts med textContent, aldrig med innerHTML.

// Hjälpfunktioner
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

// Endast statisk HTML i mallarna. Dynamiska värden sätts med textContent.
export function renderForm(
  root: HTMLElement,
  onSubmit: (login: string) => void,
): void {
  const input = document.createElement("input");
  input.name = "login";
  input.required = true;
  input.autocomplete = "off";

  const label = text("label", "GitHub username");
  const field = document.createElement("span");
  field.className = "field";
  field.innerHTML = '<span aria-hidden="true">@</span>';
  field.append(input);
  label.append(field);

  const form = document.createElement("form");
  const button = text("button", "View recap");
  form.append(label, button, text("p", "Shows sample stats for any username."));
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    onSubmit(input.value.trim());
  });

  const home = document.createElement("section");
  home.className = "home";
  home.innerHTML = `
    <div>
      <h1>Your year<br />in code<span>.</span></h1>
      <p>See your 2026 GitHub contributions and active days.</p>
    </div>
    <figure>
      <img src="/bear.svg" alt="Space Bear typing on a laptop with code on the screen" />
      <figcaption>Space Bear <span>2026</span></figcaption>
    </figure>
  `;
  home.append(form);
  root.replaceChildren(home);
  input.focus();
}

export function renderYear(
  root: HTMLElement,
  login: string,
  total: number,
  activeDays: number,
): void {
  const recap = document.createElement("article");
  recap.innerHTML = `
    <header>
      <h1><span>2026</span> in code</h1>
      <div class="meta">
        <p><bdi></bdi> Jan 1 – Dec 31</p>
        <p>This recap uses sample data.</p>
      </div>
    </header>
    <section class="total">
      <div>
        <h2>Total contributions</h2>
        <p class="number"></p>
      </div>
      <img src="/recap.svg" alt="" />
    </section>
    <section class="highlights">
      <h2>Highlights</h2>
      <dl>
        <dt>Active days</dt>
        <dd class="number"></dd>
      </dl>
    </section>
  `;
  recap.querySelector("bdi")!.textContent = `@${login}`;
  recap.querySelector("p.number")!.textContent = String(total);
  recap.querySelector("dd")!.textContent = `${activeDays} days`;
  recap.append(link("Start over", "#/"));
  root.replaceChildren(recap);
}

export function renderLoading(root: HTMLElement, message: string): void {
  root.replaceChildren(text("p", message));
}

export function renderError(root: HTMLElement, message: string): void {
  const error = text("p", message);
  error.className = "error";
  root.replaceChildren(
    text("h1", "Something went wrong"),
    error,
    link("Back", "#/"),
  );
}

export function renderNotFound(root: HTMLElement): void {
  root.replaceChildren(
    text("h1", "Page not found"),
    link("Back to home", "#/"),
  );
}
