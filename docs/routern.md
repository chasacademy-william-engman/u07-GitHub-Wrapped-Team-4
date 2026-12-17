# Routern

Routern översätter adressen i webbläsaren till en vy. Det är en av de saker ett ramverk annars gör åt er. Routern finns i `src/ui/router.ts` och är skriven för hand.

## Adresserna

Routern använder hash. Allt efter `#` är adressen inne i appen:

| Adress i webbläsaren | Adress för routern | Vy |
|---|---|---|
| `http://localhost:5173/` | `/` | formuläret |
| `http://localhost:5173/#/` | `/` | formuläret |
| `http://localhost:5173/#/u/anna` | `/u/anna` | annas år |
| `http://localhost:5173/#/nagot-annat` | `/nagot-annat` | sidan finns inte |

Det som står efter `#` skickas aldrig till servern. Därför behöver servern inga särskilda regler, och sidan laddas inte om när det ändras.

## Vägarna

En väg är ett objekt med en `path` och en `view`:

```ts
type Route = {
  path: string; // till exempel "/u/:login"
  view: (params: Params) => void;
};
```

En del av `path` som börjar med `:` är en parameter. Den matchar vad som helst, och värdet hamnar i `params`:

| `path` | Adress | `params` |
|---|---|---|
| `/` | `/` | `{}` |
| `/u/:login` | `/u/anna` | `{ login: "anna" }` |
| `/u/:login` | `/u/anna/extra` | matchar inte |
| `/jamfor/:a/:b` | `/jamfor/anna/kim` | `{ a: "anna", b: "kim" }` |

Vägarna och vyerna kopplas ihop i `main.ts`, med `startRouter`:

```ts
startRouter(
  [
    { path: "/", view: showForm },
    { path: "/u/:login", view: showYear },
  ],
  showNotFound,
);
```

Läs det som en tabell: adressen `/` visar `showForm`, adressen `/u/:login` visar `showYear`, och allt annat visar `showNotFound`.

Lägg märke till att det står `showForm` utan parenteser. Routern får funktionen och anropar den själv, när adressen matchar.

## show och render

Det finns två sorters funktioner, och de bor på olika ställen:

| | Bor i | Gör | Exempel |
|---|---|---|---|
| `show...` | `main.ts` | Det routern anropar. Kontrollerar parametrarna, hämtar data med en adapter och anropar sedan en `render...` | `showYear` |
| `render...` | `ui/` | Ritar sidan med den data den får. Hämtar ingenting | `renderYear` |

`showYear` får `{ login: "anna" }` av routern, kontrollerar namnet, hämtar året med GitHub-adaptern och skickar resultatet till `renderYear`. Så får `ui/` aldrig veta något om adaptrarna.

## Så fungerar den

1. `startRouter` får listan med vägar och en vy för när inget matchar.
2. Den läser adressen efter `#` och provar vägarna i ordning. Den första som matchar vinner.
3. Den kör vägens `view` med parametrarna. Matchar ingen väg körs `notFound`.
4. Den lyssnar på händelsen `hashchange`. Varje gång adressen efter `#` ändras börjar den om från steg 2.

`hashchange` körs när användaren klickar på en länk som `<a href="#/u/anna">`, klickar bakåt eller framåt, eller när koden anropar `navigate`.

## Byta vy

Med en länk, i vyn:

```ts
const back = document.createElement("a");
back.href = "#/";
back.textContent = "Till startsidan";
```

Med kod, till exempel efter att ett formulär har skickats:

```ts
navigate("/u/anna");
```

## Lägga till en väg

1. Skriv en `render...` i `src/ui/` som ritar sidan, till exempel `renderSaved`. Se [vyer.md](vyer.md).
2. Skriv en `show...` i `main.ts` som hämtar datan och anropar den:

```ts
function showSaved(): void {
  // hämta de sparade åren med adaptern, och anropa renderSaved med dem
}
```

3. Lägg till vägen i listan i `main.ts`:

```ts
{ path: "/sparade", view: showSaved },
```

4. Lägg till en länk dit, till exempel i `<nav>` i `index.html`: `<a href="#/sparade">Sparade</a>`.

## Parametrar är data utifrån

Användaren kan skriva vad som helst i adressen. En parameter är bara en sträng, och den som tar emot den kontrollerar den. Därför kör `showYear` i `main.ts` `isValidLogin` innan något hämtas:

```ts
async function showYear(params: Params): Promise<void> {
  const login = params.login;
  if (!isValidLogin(login)) return showNotFound();
  // ... först här hämtas året
}
```

## Prova med en brytpunkt

1. Öppna DevTools och fliken Sources. Hitta `router.ts`.
2. Sätt en brytpunkt på första raden i `match`.
3. Skriv `#/u/anna` i adressfältet.
4. Stega igenom med F10. Titta på `pathParts`, `addressParts` och `params` under Scope.

## Bra att veta

Om användaren byter sida medan ett år laddas kan det gamla svaret komma fram sent och rita över den nya sidan. Routern hindrar inte det. Prova själva: lägg en fördröjning i den falska adaptern och klicka bakåt medan den laddar.

## Läs mer

- [Window: hashchange event](https://developer.mozilla.org/en-US/docs/Web/API/Window/hashchange_event) (MDN)
- [Location: hash](https://developer.mozilla.org/en-US/docs/Web/API/Location/hash) (MDN)
- [History API](https://developer.mozilla.org/en-US/docs/Web/API/History_API) (MDN), om ni vill byta till adresser utan `#`
