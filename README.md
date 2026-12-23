# u07-starter – Året i kod

Startpunkten för projektet u07.

**Uppgiften står i [docs/uppgift.md](docs/uppgift.md). Läs den först. Börja sedan med [docs/kom-igang.md](docs/kom-igang.md), steg för steg.**

Startrepot är en skiva som går hela vägen, som den vi skrev tillsammans på onsdagens föreläsning: en typ och en ren funktion i domänen, en port, en falsk adapter, en vy och `main.ts` som kopplar ihop dem. Appen visar en enda siffra, antalet bidrag, från ett påhittat år.

Resten skriver ni. Det mesta är adaptrar.

## Kom igång

Tryck på **Use this template** här på GitHub, så får gruppen en egen kopia. Klona den och kör:

```
npm install
npm run dev
```

Öppna sidan och skriv ett namn. Appen använder falsk data och behöver inga nycklar.

`npm run check` kör TypeScript och ESLint. Kör det innan ni gör en pull request.

## Dokumentationen

I `docs/` finns korta dokument, skrivna som riktig dokumentation. Slå upp i dem när ni behöver dem.

| Dokument | Handlar om |
|---|---|
| [uppgift.md](docs/uppgift.md) | Uppgiften, kraven och bedömningen |
| [kom-igang.md](docs/kom-igang.md) | Första dagen, steg för steg |
| [funktionerna.md](docs/funktionerna.md) | Hur ni anropar `/api/github` och `/api/summary`, vad de svarar och vilka fel som kan komma |
| [routern.md](docs/routern.md) | Hur routern fungerar och hur ni lägger till en väg |
| [vyer.md](docs/vyer.md) | Hur ni bygger vyer och komponenter utan ramverk |

## Strukturen

```
src/
  domain/
    year.ts            typerna: Year, Day och Repo
    stats.ts           statistiken, med rena funktioner. Än så länge bara antalet bidrag
    ports.ts           portarna: GitHubSource och Writer. Porten för de sparade åren skriver ni
    login.ts           kontrollerar ett användarnamn
  data/
    github-fake.ts     en falsk adapter med ett påhittat år
  ui/
    router.ts          översätter adressen till en vy
    render.ts          ritar sidan
  main.ts              kopplar ihop delarna och väljer adapter
netlify/functions/
  github.ts            har GitHub-token och hämtar året
  summary.ts           har nyckeln till OpenRouter och ber modellen skriva en text
```

Filerna är korta med flit. Läs dem alla första dagen. [kom-igang.md](docs/kom-igang.md) har en fråga till varje fil.

## Vägen genom appen

1. Användaren skriver ett namn i formuläret (`ui/render.ts`).
2. Adressen blir `/#/u/anna`. Routern visar rätt vy (`ui/router.ts`).
3. `main.ts` kontrollerar namnet och ber GitHub-källan om året.
4. Källan är den falska adaptern. Den uppfyller porten `GitHubSource`.
5. Domänen räknar fram antalet bidrag (`domain/stats.ts`).
6. Vyn visar siffran.

## Det här bygger ni

Fyra delar. Varje del går genom flera mappar, så alla i gruppen skriver kod i både `domain/`, `data/` och `ui/`, och alla skriver minst en adapter. Är ni tre i gruppen delar ni på den fjärde delen.

**Första dagen:** följ [kom-igang.md](docs/kom-igang.md). Där lägger ni till en siffra hela vägen tillsammans innan ni delar upp er, och varje del har ett första litet steg.

### 1. GitHub på riktigt

- `data/github-live.ts`: en adapter som uppfyller `GitHubSource`. Den anropar `/api/github?login=anna`.
- Svaret är `unknown`. Kontrollera det och översätt det till domänens `Year`, till exempel i en egen fil `data/parse-github.ts`.
- Välj adapter i `main.ts`. Kommentaren där visar hur.

Vad funktionen svarar, och vilka fel som kan komma, står i [funktionerna.md](docs/funktionerna.md#get-apigithub). Öppna `/api/github?login=ditt-namn` i webbläsaren och titta på svaret innan ni börjar.

Svaret använder GitHubs namn. Appens namn står i `domain/year.ts`: `contributionDays` blir `days`, `contributionCount` blir `count`, och så vidare. Översättningen sker på ett ställe, i adaptern, så att resten av appen aldrig ser GitHubs namn.

Går något fel svarar funktionen med en felstatus och `{ "error": "..." }`. Visa felet för användaren.

Ni behöver en GitHub-token för att prova, se [Nycklarna](#nycklarna).

Varför en funktion, när GitHub har ett API som svarar utan token? Det API:et har inga bidrag dag för dag. De finns bara i GitHubs GraphQL-API, och det kräver en token. Funktionen har token och frågar GraphQL åt er. Ni behöver inte kunna GraphQL: för er adapter är `/api/github` en vanlig adress som svarar med JSON.

### 2. Skribenten

- I domänen: en funktion som gör statistiken till meningar med fakta, till exempel `"anna gjorde 412 bidrag under 2026."`
- `data/writer-fake.ts`: en adapter som uppfyller `Writer` och svarar med en färdig text. Använd den nästan hela tiden. Gratismodellen tillåter bara 50 anrop per dag.
- `data/writer-live.ts`: en adapter som skickar `POST /api/summary` med `{ "facts": ["...", "..."] }`. Den får tillbaka `{ "text": "..." }`, eller `{ "error": "..." }` om något gick fel. Kontrollera att `text` verkligen är en sträng. Mer i [funktionerna.md](docs/funktionerna.md#post-apisummary).
- I vyn: visa texten. Om modellen inte svarar ska statistiken ändå synas.

### 3. Statistiken

- I `domain/stats.ts`: minst den bästa dagen, den längsta sviten och det mest använda språket. Rena funktioner, som `total`.
- Det falska året är så litet att ni kan räkna ut svaren i huvudet. Svaren står i en kommentar i `data/github-fake.ts`.
- I vyn: visa siffrorna. Hur det ska se ut bestämmer ni. [vyer.md](docs/vyer.md) visar hur en komponent kan se ut.

### 4. De sparade åren

- I `domain/ports.ts`: en port för sparade år. Ni bestämmer själva hur den ser ut. Vad behöver appen kunna göra med listan? Ska ni spara bara namnet, eller hela året?
- `data/saved-local.ts`: en adapter som sparar i `localStorage`. Det som läses därifrån är data utifrån. `JSON.parse` kan kasta ett fel, och användaren kan ändra värdet i DevTools.
- I vyn: en knapp som sparar året, och en sida som listar de sparade åren. Hur en knapp säger till `main.ts` står i [vyer.md](docs/vyer.md#vyn-säger-till-när-något-händer).
- I `main.ts`: en tredje väg, till exempel `/sparade`, och en länk dit. Se [routern.md](docs/routern.md#lägga-till-en-väg).

## Reglerna

- `domain/` importerar ingenting från `data/` eller `ui/`.
- `ui/` importerar ingenting från `data/`.
- Bara `main.ts` känner till alla delar.

ESLint kontrollerar reglerna. Prova att importera något från `data/` i `domain/stats.ts` och kör `npm run check`.

## Nycklarna

Nycklarna ligger i `.env`, utan `VITE_` först. Då når de bara servern och hamnar aldrig i webbläsaren.

1. Skapa en token på GitHub under Settings > Developer settings > Personal access tokens > Fine-grained. Inga extra rättigheter behövs. Sätt ett kort utgångsdatum.
2. Skapa ett gratiskonto på OpenRouter och en API-nyckel. Lägg inte in några krediter.
3. Kopiera `.env.example` till `.env` och fyll i båda.
4. Starta om `npm run dev`.

Varje person skapar sina egna nycklar. Ingen delar sina, och `.env` checkas aldrig in.

Webbläsaren anropar bara våra egna funktioner, `/api/github` och `/api/summary`. Lokalt kör Vite funktionerna åt oss, se `vite.config.ts`. Den filen behöver ni inte ändra. På Netlify körs samma filer som serverless-funktioner.

Kontrollera själv: kör `npm run build` och sök efter nycklarna i `dist/`. De ska inte finnas där.

## Publicera på Netlify

1. Koppla gruppens repo till Netlify.
2. Lägg in `GITHUB_TOKEN` och `OPENROUTER_API_KEY` under Environment variables i Netlify.
3. Netlify bygger med `npm run build`. Regeln i `netlify.toml` skickar `/api/...` till funktionerna.
## Arkitekturbeslut

### Statistik – Samuel Goitom Gezai

**Val:** Jag placerade statistikfunktionerna i `domain/stats.ts` som rena funktioner.

**Alternativ:** Att göra beräkningarna direkt i vyn.

**Varför:** Genom att separera beräkningarna från vyn blir funktionerna enklare att testa och återanvända. Samma data ger alltid samma resultat, oavsett vilken adapter vi använder.

**Ansvarig:** Samuel Goitom Gezai.