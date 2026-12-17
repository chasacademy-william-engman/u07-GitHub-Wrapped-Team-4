import { isValidLogin } from "../../src/domain/login";

// Serverless-funktion. Den körs på servern och har GitHub-token.
// Webbläsaren anropar /api/github?login=anna och får svaret, aldrig nyckeln.
//
// Bidragen dag för dag finns bara i GitHubs GraphQL-API, som kräver en token.
// GitHubs REST-API svarar utan token, men har ingen sådan kalender.
// Ni behöver inte kunna GraphQL. Frågan står här nedanför, färdig.
//
// GitHubs svar är djupt nästlat. Funktionen plockar ut det appen behöver
// men behåller GitHubs namn, till exempel contributionCount.
// För webbläsaren är svaret fortfarande data utifrån. Er adapter kontrollerar det.

const YEAR = 2026;

const QUERY = `
query ($login: String!, $from: DateTime!, $to: DateTime!) {
  user(login: $login) {
    login
    contributionsCollection(from: $from, to: $to) {
      contributionCalendar {
        weeks { contributionDays { date contributionCount } }
      }
      commitContributionsByRepository(maxRepositories: 25) {
        repository { name primaryLanguage { name } }
        contributions { totalCount }
      }
    }
  }
}`;

// Så ser GitHubs svar ut. Funktionen litar på det för att hålla koden kort.
type GitHubResponse = {
  data?: {
    user: null | {
      login: string;
      contributionsCollection: {
        contributionCalendar: { weeks: { contributionDays: { date: string; contributionCount: number }[] }[] };
        commitContributionsByRepository: {
          repository: { name: string; primaryLanguage: { name: string } | null };
          contributions: { totalCount: number };
        }[];
      };
    };
  };
};

function error(status: number, message: string): Response {
  return Response.json({ error: message }, { status });
}

export default async function (request: Request): Promise<Response> {
  const token = process.env.GITHUB_TOKEN;
  if (!token) return error(500, "GITHUB_TOKEN saknas på servern.");

  const login = new URL(request.url).searchParams.get("login") ?? "";
  if (!isValidLogin(login)) return error(400, "Ogiltigt användarnamn.");

  const response = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
      "User-Agent": "aret-i-kod",
    },
    body: JSON.stringify({
      query: QUERY,
      variables: { login, from: `${YEAR}-01-01T00:00:00Z`, to: `${YEAR}-12-31T23:59:59Z` },
    }),
  });
  if (!response.ok) return error(502, `GitHub svarade ${response.status}.`);

  const json: GitHubResponse = await response.json();
  const user = json.data?.user;
  if (!user) return error(404, "Användaren finns inte på GitHub.");

  const collection = user.contributionsCollection;
  return Response.json({
    login: user.login,
    contributionDays: collection.contributionCalendar.weeks.flatMap((week) => week.contributionDays),
    repositories: collection.commitContributionsByRepository.map((item) => ({
      name: item.repository.name,
      primaryLanguage: item.repository.primaryLanguage?.name ?? null,
      totalCount: item.contributions.totalCount,
    })),
  });
}
