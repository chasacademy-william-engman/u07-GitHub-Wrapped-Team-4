# U07 – Året i kod

Projektarbete i grupp med muntlig presentation. Projektet startar torsdag 17 december. Koden fryses lördag 2 januari kl. 23.59, och gruppen redovisar måndag 4 januari.

Uppgiften prövar tre kursmål: projektarkitektur och hantering av API-nycklar (mål 5), frontend i TypeScript utan ramverk (mål 7) och felsökning (mål 8). Uppgiften ger bara betyget G. Betyget sätts per person.

## Kort sagt

- Ni bygger en egen "Wrapped" för GitHub, i en grupp, i TypeScript utan ramverk.
- Startrepot är en liten skiva som går hela vägen. Resten skriver ni.
- Det viktiga är arkitekturen: domänen, portarna och adaptrarna.
- Ni är klara när allt i listan under [När är ni klara?](#när-är-ni-klara) stämmer.

## Idén

Man skriver ett användarnamn och får se sitt år i kod: hur mycket man har kodat, den längsta sviten, den bästa dagen och de mest använda språken. En språkmodell skriver en kort text om året.

Varje år har en egen adress som går att dela. Den som vill kan spara år i en egen lista. Listan ligger i `localStorage`, så den syns bara i den egna webbläsaren.

Ni har kodat hela året. Nu bygger ni något som visar det.

## Domänen äger sanningen

Appen räknar fram all statistik själv. Modellen får bara fakta som appen har räknat fram, och skriver en text utifrån dem. Statistiken visas oavsett vad modellen skriver, och även om modellen inte svarar alls.

Allt som kommer utifrån kontrolleras vid gränsen innan appen använder det: svaret från GitHub, svaret från modellen, adressen i webbläsaren och det som ligger i `localStorage`. Innanför gränsen kan appen lita på sina typer.

## Arkitekturen

Koden delas i tre delar som `main.ts` kopplar ihop:

```
src/
  domain/   typer, statistik och portar
  data/     adaptrarna: hämtar, sparar och kontrollerar data
  ui/       allt som syns på sidan, inklusive routern
  main.ts   kopplar ihop delarna och väljer adaptrar
netlify/functions/
  github.ts   har GitHub-token
  summary.ts  har nyckeln till modellen
```

Kraven:

- Domänen importerar inte från `data/` eller `ui/`. En ESLint-regel kontrollerar det.
- Statistiken räknas fram i domänen, med rena funktioner: minst den längsta sviten, den bästa dagen och det mest använda språket.
- Appen har tre portar: GitHub, modellen och de sparade åren. Portarna för GitHub och modellen har var sin riktig och falsk adapter.
- De sparade åren ligger i `localStorage`, bakom porten.
- Allt som kommer utifrån behandlas som `unknown` och kontrolleras innan det används.
- Appen har minst tre vägar: startsidan, någons år (`/u/:login`) och en sida med de sparade åren.
- Nycklarna finns bara i serverless-funktionerna, aldrig i webbläsaren.
- Inga bibliotek eller ramverk i webbläsaren. Verktyg som Vite, TypeScript och ESLint går bra.
- Gruppen använder bara gratismodeller via OpenRouter. Ingen behöver betala något.

Utöver detta väljer gruppen själv hur koden skrivs, och försvarar sina val.

## Varför arkitekturen behövs

Varje krav har ett skäl i appen:

- Ni är flera i samma repo. Med en tydlig plats för varje sak kan ni jobba samtidigt utan att krocka.
- Bidragen dag för dag finns bara i GitHubs GraphQL-API, och det svarar inte utan token. Därför går anropet via en serverless-funktion, se nedan.
- Gratismodellen tillåter 50 anrop per dag. Därför behövs falska adaptrar att utveckla mot.
- Modellen kan hitta på saker. Därför räknar domänen fram sanningen, och modellen får bara formulera den.
- Ett år ska gå att dela. Därför behövs adresser och en router.
- Användaren kan ändra `localStorage` i DevTools. Därför kontrolleras det som läses därifrån.

## Startrepot

Gruppen börjar från [startrepot](https://github.com/andreasjosef/u07-starter). Tryck på **Use this template**, så får gruppen en egen kopia.

Startrepot är en skiva som går hela vägen, som den vi skrev på onsdagens föreläsning. Det här finns redan:

- Domänens typer, porten för GitHub och porten för modellen.
- En falsk GitHub-adapter med ett litet påhittat år.
- En funktion i domänen som räknar fram antalet bidrag, och en vy som visar siffran.
- En liten router med två vägar: startsidan och någons år.
- De två serverless-funktionerna som har nycklarna.
- ESLint-regeln som håller isär delarna.

Det här bygger gruppen:

- Den riktiga GitHub-adaptern, som kontrollerar svaret och översätter det till domänens typ.
- Skribenten: fakta från statistiken, en falsk adapter och en riktig.
- Resten av statistiken, och hur den visas.
- Porten och adaptern för de sparade åren, och sidan som visar dem.
- Det som gör appen till er egen.

README:n i startrepot beskriver varje del närmare. I mappen `docs/` finns också korta dokument om funktionerna, routern och hur man bygger vyer. Att slå upp i dokumentation är en del av jobbet.

### Varför GitHub går via en funktion

GitHub har två API:er. Det vanliga, REST, svarar utan token, och webbläsaren kan anropa det direkt. Men det har inga bidrag dag för dag, och utan dem går det inte att räkna fram den längsta sviten eller den bästa dagen. Utan token får man också bara 60 anrop i timmen, och i ett klassrum delar alla på dem.

Bidragen dag för dag finns i GitHubs andra API, GraphQL. Det kräver en token, och en token är en nyckel som inte får hamna i webbläsaren. Därför finns funktionen `netlify/functions/github.ts`. Den har token, frågar GraphQL-API:et och svarar med en enkel lista som er adapter hämtar från `/api/github`.

Funktionen är redan skriven. Ni behöver inte kunna GraphQL. För er adapter är `/api/github` en vanlig adress som svarar med JSON, och svaret är data utifrån som ska kontrolleras som allt annat.

## Fördela arbetet

Första dagen: gör en liten sak tillsammans innan ni delar upp er. Lägg till en ny siffra hela vägen, från en funktion i domänen till sidan. [kom-igang.md](kom-igang.md) visar hur, steg för steg.

## När är ni klara?

Ni är klara när allt i listan stämmer. Då är kraven för G uppfyllda, och ni kan sluta.

**Appen**

- [ ] `/#/u/namn` visar ett riktigt år från GitHub: antal bidrag, längsta svit, bästa dag och mest använda språk.
- [ ] En text från modellen visas. Svarar modellen inte syns siffrorna ändå.
- [ ] Ett år går att spara. `/#/sparade` listar de sparade åren, och de finns kvar efter omladdning.
- [ ] Ett ogiltigt namn, ett namn som inte finns och en okänd adress ger en begriplig sida, inte en tom.
- [ ] Appen är publicerad på Netlify och fungerar där.

**Koden**

- [ ] `npm run check` visar inga fel.
- [ ] Statistiken räknas fram i domänen, med rena funktioner.
- [ ] Inga bibliotek eller ramverk körs i webbläsaren.
- [ ] GitHub och skribenten har var sin falsk och riktig adapter, och appen går att köra med båda.
- [ ] De sparade åren ligger bakom en egen port.
- [ ] Svaret från GitHub, svaret från modellen, det som läses från `localStorage` och namnet i adressen kontrolleras innan de används.
- [ ] Inga nycklar finns i `dist/` efter `npm run build`.

**Inlämningen**

- [ ] README:n förklarar hur appen körs och har minst ett arkitekturbeslut per person.
- [ ] Repot är taggat senast lördag 2 januari kl. 23.59.

Allt i nästa avsnitt är frivilligt.

## Gör den till er egen

Startrepot visar grunden. Några idéer:

- Kontrollera modellens text: om den skriver en siffra som inte finns i fakta visas inte texten.
- Låt användaren välja ton, till exempel hyllning eller roast.
- Fler insikter, till exempel vilken månad som var bäst.
- Jämför två år på `/jamfor/:a/:b`.
- Använd sparade år som cache, så att appen gör färre anrop till GitHub.
- Byt routern från hash (`/#/u/anna`) till History API (`/u/anna`). Vad behöver då ändras i `netlify.toml`?
- En egen design, till exempel som en berättelse i flera steg.

## Arbetssätt

Gruppen arbetar i ett gemensamt repo med pull requests. Någon annan i gruppen granskar varje pull request innan den slås ihop.

AI-verktyg får användas som stöd. Varje person i gruppen ska kunna förklara all kod i repot, och på redovisningen kan frågor ställas till vem som helst.

Ett användarnamn på GitHub är offentligt, men allt man gör med det är inte självklart okej. Spara och visa bara år för personer som har sagt ja.

## Leverans

Gruppen lämnar in tre saker:

- Ett repo med en README som förklarar hur appen körs och beskriver gruppens arkitekturbeslut, minst ett per person. Varje beslut säger vad gruppen valde, vad alternativet var och varför, och vem som försvarar det på redovisningen.
- En publicerad version av appen.
- En muntlig presentation.

**Kodfrysning.** Gruppen taggar repot senast lördag 2 januari kl. 23.59. Det som är taggat är det som bedöms. Läraren läser repona på söndagen, så ändringar efter taggen räknas inte.

I presentationen visar gruppen appen och förklarar arkitekturen. Varje person försvarar ett eget arkitekturbeslut. Gruppen visar också hur de hittade en bugg med DevTools.

## Bedömning

Betyget sätts per person. Gruppen lämnar in tillsammans, men var och en visar själv att målen är nådda.

För G på mål 5 försvarar du ett eget arkitekturbeslut på redovisningen. Du kan förklara hur koden är uppdelad och åt vilket håll beroendena går, varför portarna och de falska adaptrarna finns, och varför nycklarna inte får ligga i webbläsaren. Du kan också förklara vilka paket projektet beror på och varför.

För G på mål 7 är appen skriven i strikt TypeScript utan ramverk och bibliotek, med en router skriven för hand. Appen har de tre vägarna. Allt som kommer utifrån kontrolleras innan det används. Historiken visar att du själv har skrivit kod i appen, och du kan förklara den.

För G på mål 8 visar gruppen hur de felsökte med DevTools och brytpunkter, och hur de läste ett typfel. Du kan svara på frågor om hur felsökningen gick till.

## Upplägg

**Tisdag 15 december, föreläsning: Vad är arkitektur?** Lager och beroenden, vem får importera vad, och hur ESLint kan säga ifrån.

**Onsdag 16 december, föreläsning: I praktiken.** Vi skriver en skiva tillsammans: domänen, en port, en falsk adapter, en vy, och nyckeln i en serverless-funktion. Startrepot är byggt på samma sätt.

**Torsdag 17 december, workshop: projektstart.** Grupperna bildas, skapar sitt repo från startrepot, får en egen siffra hela vägen och delar upp arbetet.

**Vecka 52 och 53, handledning.** Gruppen arbetar själv och tar med sina frågor till handledningen.

Den individuella uppgiften u06 lämnas in söndag 3 januari, dagen efter kodfrysningen.

## Instudering

- [Env Variables and Modes](https://vite.dev/guide/env-and-mode) (Vite)
- [Window: hashchange event](https://developer.mozilla.org/en-US/docs/Web/API/Window/hashchange_event) (MDN)
- [Window: localStorage](https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage) (MDN)
- [OpenRouter, dokumentationen](https://openrouter.ai/docs)
- Netlifys dokumentation om Functions
