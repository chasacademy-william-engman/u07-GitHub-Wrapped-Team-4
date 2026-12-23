# Året i kod

En app som visar någons år på GitHub under 2026: antal bidrag, aktiva dagar och mer statistik.
Skriven i strikt TypeScript utan ramverk, med en egen router.

**Publicerad version:** https://6b2bca1addd839be1fdc18a8--u07-github-wrapped-team-4.netlify.app/?live

## Kör appen

1. Installera paketen:
   ```
   npm install
   ```
2. Kopiera `.env.example` till `.env` och fyll i nycklarna (se [Nycklarna](#nycklarna)).
3. Starta appen:
   ```
   npm run dev
   ```
4. Öppna http://localhost:5173 och skriv ett GitHub-namn.

Utan något i adressen använder appen falsk data och behöver inga nycklar.
Lägg till `?live` **före** `#` för att hämta riktig data från GitHub:

```
http://localhost:5173/?live#/u/ditt-github-namn
```

## Testa koden

| Kommando        | Gör                                                |
| --------------- | -------------------------------------------------- |
| `npm run check` | Kör TypeScript och ESLint. Ska inte visa några fel |
| `npm run build` | Bygger appen till `dist/`                          |

Testa i webbläsaren:

| Adress                        | Förväntat                                                           |
| ----------------------------- | ------------------------------------------------------------------- |
| `/#/u/vem-som-helst`          | Det falska året: 34 bidrag, 10 aktiva dagar                         |
| `/?live#/u/ditt-namn`         | Ditt riktiga år. Samma antal som på din GitHub-profil sett utloggad |
| `/?live#/u/finns-inte-123456` | "Användaren finns inte på GitHub."                                  |

## Strukturen

```
src/
  domain/        typerna, statistiken och portarna. Importerar inget från data/ eller ui/
    year.ts        Year, Day och Repo
    stats.ts       statistiken, med rena funktioner
    ports.ts       portarna: GitHubSource och Writer
    login.ts       kontrollerar ett användarnamn
  data/          adaptrarna: hämtar, sparar och kontrollerar data
    github-fake.ts   falsk adapter med ett påhittat år
    github-live.ts   riktig adapter som anropar /api/github
    parse-github.ts  kontrollerar svaret och översätter GitHubs namn till domänens
  ui/            vyerna och routern. Importerar inget från data/
    router.ts
    render.ts
  main.ts        kopplar ihop delarna och väljer adapter
netlify/functions/
  github.ts      har GitHub-token och hämtar året
  summary.ts     har nyckeln till OpenRouter och ber modellen skriva en text
```

[Lägg till era övriga filer här, till exempel writer-live.ts och saved-local.ts]

ESLint kontrollerar att `domain/` inte importerar från `data/` eller `ui/`, och att `ui/` inte importerar från `data/`.

## Nycklarna

Nycklarna ligger i `.env`, utan `VITE_` först. Då når de bara servern och hamnar aldrig i webbläsaren.
Webbläsaren anropar bara våra egna funktioner, `/api/github` och `/api/summary`.

1. Skapa en fine-grained token på GitHub under Settings > Developer settings > Personal access tokens.
   Välj "Public repositories". Inga extra rättigheter behövs. Sätt ett kort utgångsdatum.
2. Skapa ett gratiskonto på OpenRouter och en API-nyckel. Lägg inte in några krediter.
3. Fyll i `GITHUB_TOKEN` och `OPENROUTER_API_KEY` i `.env` och starta om `npm run dev`.

`.env` checkas aldrig in. På Netlify ligger nycklarna under Environment variables.

## Arkitekturbeslut

### Statistik – Samuel Goitom Gezai

**Val:** Jag placerade statistikfunktionerna i `domain/stats.ts` som rena funktioner.

**Alternativ:** Att göra beräkningarna direkt i vyn.

**Varför:** Genom att separera beräkningarna från vyn blir funktionerna enklare att testa och återanvända. Samma data ger alltid samma resultat, oavsett vilken adapter vi använder.

**Ansvarig:** Samuel Goitom Gezai.

---

### GitHub på riktigt – William Engman

**Val:** Svaret från `/api/github` tas emot som `unknown` och går genom `parseYear` i
`src/data/parse-github.ts`. Typeguards (`isRecord`, `isGitHubDay`, `isGitHubRepo`)
kontrollerar varje fält, och `every` gör att hela svaret stoppas med ett tydligt fel om
någon dag eller något repo är trasigt. Sedan översätts GitHubs namn till domänens:
`contributionCount` blir `count`, `primaryLanguage` blir `language` och `totalCount`
blir `commits`.

**Alternativ:** Att skriva `response.json() as Year` och använda svaret direkt, eller att
låta domänen använda GitHubs fältnamn.

**Varför:** `as` kontrollerar ingenting. Om GitHub skickar `"3"` i stället för `3` hade felet
dykt upp långt senare, till exempel som `"3" + 2 = "32"` i statistiken. Nu stoppas trasig
data direkt med ett felmeddelande som visas på sidan. Och eftersom bara `src/data/` känner
till GitHubs namn behöver vi bara ändra i en fil om GitHub byter namn på ett fält. Domänen,
statistiken och vyerna märker ingenting.

**Ansvarig:** William Engman

---

**Skribenten: Separat felhantering - Marcus Wiman**

**Val:** Nästlat `try/catch` för skribenten.

**Alternativ:** Gemensam felhantering för hela årsvyn.

**Varför:** Statistiken ska fortfarande kunna visas även om språkmodellen inte svarar. Sammanfattningen ska inte vara ett krav för att resten av sidan ska fungera.

**Ansvarig:** Marcus Wiman

---

**localStorage - Mostafa Yasin**

**Val:** Vi sparar bara användarnamnet i `localStorage`. Vi använder `save()` för att spara och `list()` för att hämta sparade användarnamn. Vi kontrollerar också att samma namn inte sparas två gånger.

**Alternativ:** Att spara hela årets statistik.

**Varför:** Det är enklare att spara bara användarnamnet eftersom vi ändå hämtar statistiken igen. Det tar också mindre plats. Vi använder `try/catch` så att appen inte kraschar om datan är trasig.

**Ansvarig:** Mostafa

---
