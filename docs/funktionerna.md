# Funktionerna

Appen har två serverless-funktioner. De är redan skrivna. Era adaptrar anropar dem.

| Adress | Metod | Gör |
|---|---|---|
| `/api/github` | `GET` | Hämtar någons år från GitHub |
| `/api/summary` | `POST` | Ber en språkmodell skriva en kort text utifrån fakta |

Funktionerna har nycklarna. Webbläsaren skickar aldrig någon nyckel och får aldrig se någon.

Lokalt kör `npm run dev` funktionerna åt er. Nycklarna läses från `.env`, se README:n. På Netlify ligger nycklarna under Environment variables.

## Alla svar

Båda funktionerna svarar med JSON.

Gick det bra är statusen `200`, och svaret ser ut som det står under varje funktion nedan.

Gick det inte bra är statusen något annat, och svaret ser ut så här:

```json
{ "error": "Ogiltigt användarnamn." }
```

Texten i `error` är skriven för att kunna visas för användaren.

Lita inte på att svaret alltid är JSON. Om servern kraschar, eller om ni har stavat fel på adressen, kan svaret vara något helt annat. Då kastar `response.json()` ett fel.

## GET /api/github

Hämtar bidragen under 2026 för ett användarnamn.

### Parametrar

| Namn | Var | Typ | Beskrivning |
|---|---|---|---|
| `login` | i adressen | sträng | Användarnamnet på GitHub, till exempel `anna`. Kom ihåg `encodeURIComponent`. |

### Exempel

```
GET /api/github?login=anna
```

```json
{
  "login": "anna",
  "contributionDays": [
    { "date": "2026-01-01", "contributionCount": 3 },
    { "date": "2026-01-02", "contributionCount": 0 }
  ],
  "repositories": [
    { "name": "u06", "primaryLanguage": "TypeScript", "totalCount": 40 },
    { "name": "dotfiles", "primaryLanguage": null, "totalCount": 4 }
  ]
}
```

### Fälten

| Fält | Typ | Beskrivning |
|---|---|---|
| `login` | sträng | Användarnamnet, som GitHub skriver det |
| `contributionDays` | lista | En post för varje dag under året, i ordning |
| `contributionDays[].date` | sträng | Dagen, som `"2026-03-12"` |
| `contributionDays[].contributionCount` | tal | Antal bidrag den dagen. Kan vara `0` |
| `repositories` | lista | Repon som personen har gjort commits i, högst 25 |
| `repositories[].name` | sträng | Repots namn |
| `repositories[].primaryLanguage` | sträng eller `null` | Repots huvudspråk. `null` om GitHub inte vet |
| `repositories[].totalCount` | tal | Antal commits i repot under året |

Det här är GitHubs namn. Domänen har sina egna i `src/domain/year.ts`. Adaptern översätter.

### Fel

| Status | När |
|---|---|
| `400` | Användarnamnet är ogiltigt |
| `404` | Användaren finns inte på GitHub |
| `500` | `GITHUB_TOKEN` saknas på servern |
| `502` | GitHub svarade med ett fel, till exempel för att token har gått ut |

### Prova

Starta `npm run dev` och öppna adressen i webbläsaren, med ert eget användarnamn:

```
http://localhost:5173/api/github?login=ditt-namn
```

Det är ett bra sätt att se hur svaret ser ut innan ni skriver adaptern.

## POST /api/summary

Skickar fakta till en gratis språkmodell och får tillbaka en kort text på svenska.

Varje anrop kostar ett av dagens 50 gratisanrop. Använd den falska skribenten när ni utvecklar.

### Det ni skickar

En kropp i JSON, med rubriken `Content-Type: application/json`:

```json
{
  "facts": [
    "anna gjorde 412 bidrag under 2026.",
    "Den längsta sviten var 12 dagar."
  ]
}
```

| Fält | Typ | Beskrivning |
|---|---|---|
| `facts` | lista med strängar | Meningar med fakta som appen har räknat fram. Modellen får bara de här |

### Svaret

```json
{ "text": "Vilket år, anna! 412 bidrag och en svit på 12 dagar ..." }
```

| Fält | Typ | Beskrivning |
|---|---|---|
| `text` | sträng | Modellens text. Den är data utifrån, som allt annat |

### Fel

| Status | När |
|---|---|
| `400` | Kroppen saknar `facts`, eller `facts` är inte en lista med strängar |
| `429` | Dagens gratisanrop är slut |
| `500` | `OPENROUTER_API_KEY` saknas på servern |
| `502` | OpenRouter svarade med ett fel, eller modellen svarade utan text |

### Prova

Starta `npm run dev`, öppna appen och klistra in det här i konsolen i DevTools:

```js
fetch("/api/summary", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ facts: ["anna gjorde 412 bidrag under 2026."] }),
})
  .then((response) => response.json())
  .then(console.log);
```

Titta också i fliken Network. Där syns vad som skickades och vad som kom tillbaka, men ingen nyckel.
