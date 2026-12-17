# Vyer och komponenter

Allt som syns på sidan skrivs i `src/ui/`, utan ramverk. Här är mönstret som startrepot använder. Ni får ändra det, men då är det ett arkitekturbeslut som ni förklarar.

## Två ord

- **Vy:** en hel sida. Den får ett element att rita i, `root`, och ersätter allt som står där. Exempel: `renderForm`, `renderYear`.
- **Komponent:** en liten bit av en sida. Den skapar ett element och returnerar det. Den ritar ingenting själv. Vyn sätter ihop komponenter till en sida.

## En vy

En vy tar emot `root` och den data den ska visa. Sist byter den ut allt i `root` med `replaceChildren`:

```ts
export function renderNotFound(root: HTMLElement): void {
  root.replaceChildren(text("h1", "Sidan finns inte"), link("Till startsidan", "#/"));
}
```

`root` är `<main id="app">` i `index.html`. `main.ts` hittar elementet och skickar det till vyerna.

## En komponent

En komponent är en funktion som returnerar ett element. Det här är ett påhittat exempel, ett kort med en siffra:

```ts
function statCard(label: string, value: number): HTMLElement {
  const card = document.createElement("section");
  card.className = "card";
  card.append(text("p", String(value)), text("p", label));
  return card;
}
```

Och en vy som använder den:

```ts
export function renderNumbers(root: HTMLElement, total: number, activeDays: number): void {
  root.replaceChildren(
    text("h1", "Siffrorna"),
    statCard("bidrag", total),
    statCard("aktiva dagar", activeDays),
  );
}
```

`text` och `link` är små komponenter som redan finns i `render.ts`. Behöver ni dem i flera filer kan ni flytta dem till en egen fil och exportera dem.

## Vyn får data, inte hämtar den

En vy vet inte var datan kommer ifrån. Den får den som argument. Det är `main.ts` som hämtar, med en adapter, och sedan anropar vyn.

ESLint säger ifrån om en fil i `ui/` importerar från `data/`.

## Vyn säger till när något händer

När användaren gör något, till exempel skickar ett formulär eller trycker på Spara, ska något hända som vyn inte vet hur man gör. Då tar vyn emot en funktion, en callback, och anropar den. `main.ts` bestämmer vad funktionen gör.

Formuläret i startrepot gör så:

```ts
// ui/render.ts: vyn anropar onSubmit med namnet
export function renderForm(root: HTMLElement, onSubmit: (login: string) => void): void {
  // ...
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    onSubmit(input.value.trim());
  });
}

// main.ts: här bestäms vad som händer
function showForm(): void {
  renderForm(app, goToYear);
}

function goToYear(login: string): void {
  navigate(`/u/${encodeURIComponent(login)}`);
}
```

Steg för steg:

1. `showForm` ritar formuläret och skickar med `goToYear`. Utan parenteser: funktionen skickas, den anropas inte än.
2. Användaren skriver "anna" och trycker på knappen.
3. Formuläret anropar `onSubmit("anna")`. `onSubmit` är `goToYear`, så det är `goToYear("anna")` som körs.
4. `goToYear` byter adress till `/u/anna`, och routern visar året.

Vyn vet inte att det blir ett adressbyte. Den säger bara "nu har användaren skrivit ett namn".

En knapp som sparar ett år fungerar på samma sätt. Vyn tar emot till exempel `onSave`, och `main.ts` skickar med en funktion som använder adaptern för de sparade åren.

## Text från omvärlden

Sätt text med `textContent`, aldrig med `innerHTML`.

```ts
element.textContent = summary; // texten visas som text
element.innerHTML = summary; // texten tolkas som HTML
```

Med `innerHTML` blir en text som `<img src=x onerror="alert('hej')">` ett riktigt element, och koden i den körs. Texten från modellen, namnet i adressen och det som ligger i `localStorage` kommer alla utifrån.

## Laddar och fel

Hämtning tar tid och kan gå fel. Startrepot har två vyer för det, `renderLoading` och `renderError`. `showYear` i `main.ts` visar hur de används:

1. Visa `renderLoading` innan anropet.
2. Visa resultatet när svaret har kommit.
3. Visa `renderError` om något kastade ett fel.

## Läs mer

- [Document: createElement()](https://developer.mozilla.org/en-US/docs/Web/API/Document/createElement) (MDN)
- [Element: replaceChildren()](https://developer.mozilla.org/en-US/docs/Web/API/Element/replaceChildren) (MDN)
- [Node: textContent](https://developer.mozilla.org/en-US/docs/Web/API/Node/textContent) (MDN), med ett avsnitt om skillnaden mot `innerHTML`
