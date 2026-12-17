// Serverless-funktion. Den körs på servern och har nyckeln till OpenRouter.
// Webbläsaren skickar POST /api/summary med { "facts": ["...", "..."] }
// och får tillbaka { "text": "..." }, aldrig nyckeln.
//
// Modellen får bara de fakta som appen har räknat fram.

// "openrouter/free" väljer en gratismodell åt oss. Ingen behöver betala något.
const MODEL = "openrouter/free";

const PROMPT = `Skriv en kort och peppig text på svenska om någons år i kod.
Utgå bara från fakta nedan. Högst fyra meningar. Hitta inte på några siffror.`;

function error(status: number, message: string): Response {
  return Response.json({ error: message }, { status });
}

export default async function (request: Request): Promise<Response> {
  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) return error(500, "OPENROUTER_API_KEY saknas på servern.");

  // Även det som kommer från vår egen frontend är data utifrån.
  const body: unknown = await request.json().catch(() => null);
  const facts = typeof body === "object" && body !== null && "facts" in body ? body.facts : undefined;
  if (!Array.isArray(facts) || !facts.every((fact) => typeof fact === "string")) {
    return error(400, "Skicka { facts: string[] }.");
  }

  const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model: MODEL,
      messages: [
        { role: "system", content: PROMPT },
        { role: "user", content: facts.join("\n") },
      ],
    }),
  });
  if (response.status === 429) return error(429, "Dagens gratisanrop är slut. Använd den falska skribenten.");
  if (!response.ok) return error(502, `OpenRouter svarade ${response.status}.`);

  const json = await response.json();
  const text = json.choices?.[0]?.message?.content;
  if (typeof text !== "string") return error(502, "Modellen svarade inte med text.");

  return Response.json({ text: text.trim() });
}
